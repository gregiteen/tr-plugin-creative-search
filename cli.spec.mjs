import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { run } from './cli.mjs';
import { loadConfig } from './config.mjs';
import { generateContext } from './generator.mjs';

const REPO_ROOT = path.dirname(new URL(import.meta.url).pathname);
const PACKAGE_ROOT = path.resolve(
  createRequire(import.meta.url).resolve('total-recall-brain/src/core/plugin-store.mjs'),
  '../../..',
);

const temporary = [];
const originalExitCode = process.exitCode;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  process.exitCode = originalExitCode;
  for (const dir of temporary.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

/** Create an isolated temp brain with creative-search and a stub auth plugin so tests never touch ~/.agent. */
function isolatedWorkspace(env = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'creative-search-cli-'));
  temporary.push(root);
  const pluginsRoot = path.join(root, '.agent', 'skills', 'total-recall', 'plugins');
  const pluginDir = path.join(pluginsRoot, 'creative-search');
  fs.mkdirSync(path.join(pluginDir, 'ui'), { recursive: true });
  fs.mkdirSync(path.join(pluginDir, 'skills', 'creative-search'), { recursive: true });
  for (const rel of [
    'plugin.json',
    'cli.mjs',
    'config.mjs',
    'generator.mjs',
    'DESIGN.md',
    'ui/home.js',
    'skills/creative-search/SKILL.md',
  ]) {
    fs.copyFileSync(path.join(REPO_ROOT, rel), path.join(pluginDir, rel));
  }
  const authDir = path.join(pluginsRoot, 'auth');
  fs.mkdirSync(authDir, { recursive: true });
  fs.writeFileSync(
    path.join(authDir, 'plugin.json'),
    JSON.stringify({
      id: 'auth',
      name: 'Auth Stub',
      version: '1.0.0',
      description: 'Isolated auth stub for CLI tests',
      runtime: {
        modules: {
          'host-secrets-store': './host-secrets-store.mjs',
          'secrets-store': './secrets-store.mjs',
        },
      },
      ui: {
        home: 'home',
        design_tokens: 'DESIGN.md',
        elements: [{ id: 'home', kind: 'panel', tag: 'tr-auth-stub-home', module: 'home.js', description: 'Stub' }],
      },
    }),
    'utf8',
  );
  fs.writeFileSync(path.join(authDir, 'DESIGN.md'), '# Stub\n', 'utf8');
  fs.writeFileSync(path.join(authDir, 'home.js'), 'export {};\n', 'utf8');
  fs.writeFileSync(path.join(authDir, 'host-secrets-store.mjs'), 'export function hostSecretsBrainDir() { return ""; }\n', 'utf8');
  fs.writeFileSync(
    path.join(authDir, 'secrets-store.mjs'),
    'export async function getSecret(_dir, name) {\n  const val = process.env.TEST_AUTH_SEARXNG_URL || "";\n  if (name === "SEARXNG_URL" && val) return { found: true, value: val };\n  return { found: false };\n}\n',
    'utf8',
  );
  vi.spyOn(process, 'cwd').mockReturnValue(root);
  vi.stubEnv('HOME', root);
  vi.stubEnv('AGENT_DIR', path.join(root, '.agent'));
  vi.stubEnv('TR_PACKAGE_ROOT', PACKAGE_ROOT);
  vi.stubEnv('SEARXNG_URL', env.SEARXNG_URL ?? 'https://search.example.test');
  vi.stubEnv('TR_CLI', env.TR_CLI ?? '');
  vi.stubEnv('TEST_AUTH_SEARXNG_URL', env.TEST_AUTH_SEARXNG_URL ?? '');
  return { root, pluginDir };
}

function captureConsole() {
  const stdout = [];
  const stderr = [];
  vi.spyOn(console, 'log').mockImplementation((...args) => stdout.push(args.join(' ')));
  vi.spyOn(console, 'error').mockImplementation((...args) => stderr.push(args.join(' ')));
  return { stdout, stderr };
}

function argv(...args) {
  return ['node', 'total-recall', 'csearch', ...args];
}

function makeStubCli(scriptBody) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'creative-search-trcli-'));
  temporary.push(dir);
  const scriptPath = path.join(dir, 'fake-tr.mjs');
  fs.writeFileSync(scriptPath, scriptBody, 'utf8');
  return scriptPath;
}

describe('Creative Search CLI (run)', () => {
  it('renders help side-effect-free without reading settings or fetching', async () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    vi.stubEnv('TR_PACKAGE_ROOT', '');
    vi.stubEnv('SEARXNG_URL', '');
    const { stdout } = captureConsole();

    const textRes = await run(argv('--help'));
    expect(textRes.exitCode).toBe(0);
    expect(process.exitCode).toBe(0);
    expect(textRes.data.ok).toBe(true);
    expect(stdout.join('\n')).toContain('Usage: total-recall csearch');

    stdout.length = 0;
    const jsonRes = await run(argv('query', '--help', '--json'));
    expect(jsonRes.exitCode).toBe(0);
    expect(stdout).toHaveLength(1);
    expect(JSON.parse(stdout[0])).toEqual(jsonRes.data);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('parses flags separately from query terms and rejects malformed options before fetch', async () => {
    isolatedWorkspace();
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [{ title: 'Flag result', url: 'https://example.org/a', content: 'Snippet', engine: 'duckduckgo' }],
      }),
    });
    vi.stubGlobal('fetch', fetcher);
    const { stdout } = captureConsole();

    const res = await run(argv('query', '--json', '--categories', 'science, it', '--', '--literal-term', 'docs'));
    expect(res.exitCode).toBe(0);
    expect(stdout).toHaveLength(1);
    const parsed = JSON.parse(stdout[0]);
    expect(parsed).toEqual(res.data);
    expect(parsed.query).toBe('--literal-term docs');
    expect(parsed.categories).toBe('science,it');
    expect(parsed.count).toBe(1);
    expect(parsed.engines).toEqual(['duckduckgo']);

    stdout.length = 0;
    const badOpt = await run(argv('query', '--unknown', 'terms', '--json'));
    expect(badOpt.exitCode).toBe(1);
    expect(process.exitCode).toBe(1);
    expect(JSON.parse(stdout[0])).toMatchObject({ ok: false, status: 'error' });

    stdout.length = 0;
    const missingCat = await run(argv('query', '--categories', '--json'));
    expect(missingCat.exitCode).toBe(1);
    expect(JSON.parse(stdout[0])).toMatchObject({ ok: false, status: 'error' });

    stdout.length = 0;
    const emptyQuery = await run(argv('query', '--json'));
    expect(emptyQuery.exitCode).toBe(1);
    expect(JSON.parse(stdout[0])).toMatchObject({ ok: false, status: 'error' });

    stdout.length = 0;
    const extraHealth = await run(argv('health', 'unexpected', '--json'));
    expect(extraHealth.exitCode).toBe(1);
    expect(JSON.parse(stdout[0])).toMatchObject({ ok: false, status: 'error' });

    // Only the first valid query should have called fetch.
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('distinguishes clean empty, degraded, HTTP 403, invalid JSON, and empty-with-failures in query/health', async () => {
    isolatedWorkspace();
    const fetcher = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ results: [] }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ results: [], unresponsive_engines: [['bing', 'timeout']] }) })
      .mockResolvedValueOnce({ ok: false, status: 403 })
      .mockResolvedValueOnce({ ok: true, json: async () => { throw new Error('bad json'); } })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [{ title: 'Hit', url: 'https://example.org', engine: 'duckduckgo' }],
          unresponsive_engines: [['brave', 'suspended']],
        }),
      });
    vi.stubGlobal('fetch', fetcher);
    const { stdout } = captureConsole();

    const empty = await run(argv('query', 'nothing here', '--json'));
    expect(empty.exitCode).toBe(0);
    expect(JSON.parse(stdout.pop())).toMatchObject({ ok: true, status: 'empty', count: 0 });

    const failedEmpty = await run(argv('query', 'broken', '--json'));
    expect(failedEmpty.exitCode).toBe(1);
    expect(JSON.parse(stdout.pop())).toMatchObject({ ok: false, status: 'error', reachable: true, unresponsive: [['bing', 'timeout']] });

    const forbidden = await run(argv('health', '--json'));
    expect(forbidden.exitCode).toBe(1);
    expect(JSON.parse(stdout.pop())).toMatchObject({ ok: false, status: 'error', httpStatus: 403 });

    const badJson = await run(argv('health', '--json'));
    expect(badJson.exitCode).toBe(1);
    expect(JSON.parse(stdout.pop())).toMatchObject({ ok: false, status: 'error', reachable: true });

    const degraded = await run(argv('health', '--json'));
    expect(degraded.exitCode).toBe(0);
    expect(JSON.parse(stdout.pop())).toMatchObject({
      ok: true,
      status: 'degraded',
      engines: ['duckduckgo'],
      unresponsive: [['brave', 'suspended']],
    });
  });

  it('supports categories list and category-scoped searches', async () => {
    isolatedWorkspace();
    const fetcher = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ engines: [{ name: 'arxiv', categories: ['science'], enabled: true }], categories: ['general', 'science'] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ results: [{ title: 'Paper', url: 'https://arxiv.org/abs/1', engine: 'arxiv' }] }),
      });
    vi.stubGlobal('fetch', fetcher);
    const { stdout } = captureConsole();

    const listRes = await run(argv('categories', 'list', '--json'));
    expect(listRes.exitCode).toBe(0);
    expect(JSON.parse(stdout.pop())).toMatchObject({ ok: true, status: 'ok', categories: ['general', 'science'] });

    const catSearch = await run(argv('categories', 'science', 'quantum', 'optics', '--json'));
    expect(catSearch.exitCode).toBe(0);
    expect(JSON.parse(stdout.pop())).toMatchObject({ ok: true, status: 'ok', categories: 'science', query: 'quantum optics', count: 1 });
  });

  it('handles stats/engines partial failures, all-failed runs, and prototype-colliding engine names', async () => {
    isolatedWorkspace();
    const { stdout } = captureConsole();

    // All 5 probes fail -> nonzero exit and error status
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')));
    const allFailed = await run(argv('stats', '--json'));
    expect(allFailed.exitCode).toBe(1);
    expect(JSON.parse(stdout.pop())).toMatchObject({ ok: false, status: 'error', error: 'All 5 search probes failed' });

    // Partial failure + prototype-colliding engine names
    let call = 0;
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => {
      call++;
      if (call === 1) throw new Error('timeout');
      return {
        ok: true,
        json: async () => ({
          results: [{ title: `Res ${call}`, url: `https://example.org/${call}`, engine: '__proto__' }],
          unresponsive_engines: [['constructor', 'rate-limited']],
        }),
      };
    }));
    const partial = await run(argv('stats', '--json'));
    expect(partial.exitCode).toBe(0);
    const parsed = JSON.parse(stdout.pop());
    expect(parsed).toMatchObject({ ok: true, status: 'degraded' });
    expect(Object.prototype.hasOwnProperty.call(parsed.stats, '__proto__')).toBe(true);
    expect(parsed.stats['__proto__'].hits).toBe(4);
    expect(parsed.stats.constructor.errors).toBe(4);
    expect(({}).hits).toBeUndefined();
  });

  it('returns deduplicated deep research report including follow-up sources and honors deepResearchSteps', async () => {
    isolatedWorkspace();
    const { stdout } = captureConsole();
    // Set deepResearchSteps = 1 in isolated SSSS record
    await run(argv('config', 'set', 'deepResearchSteps', '1'));
    stdout.length = 0;

    const fetcher = vi.fn()
      // Initial 3 category probes (general, science, news)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [
            { title: 'Distributed consensus algorithms', url: 'https://example.org/consensus', content: 'Raft consensus replication protocol', engine: 'duckduckgo' },
            { title: 'Duplicate entry', url: 'https://example.org/consensus', content: 'Duplicate url', engine: 'bing' },
          ],
        }),
      })
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [
            { title: 'Consensus benchmarks', url: 'https://example.org/bench', content: 'Consensus throughput study', engine: 'arxiv' },
          ],
        }),
      })
      // 1 follow-up probe (capped by deepResearchSteps = 1)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [
            { title: 'Follow-up source', url: 'https://example.org/followup', content: 'Deep follow-up insight', engine: 'semanticscholar' },
          ],
        }),
      });
    vi.stubGlobal('fetch', fetcher);

    const res = await run(argv('deep', 'raft', '--json'));
    expect(res.exitCode).toBe(0);
    expect(fetcher).toHaveBeenCalledTimes(4); // 3 initial + 1 follow-up
    const parsed = JSON.parse(stdout.pop());
    expect(parsed.ok).toBe(true);
    expect(parsed.status).toBe('degraded');
    expect(parsed.results.map(r => r.url)).toEqual([
      'https://example.org/consensus',
      'https://example.org/bench',
      'https://example.org/followup',
    ]);
    expect(parsed.report).toContain('# Deep Research: raft');
    expect(parsed.report).toContain('https://example.org/followup');
    expect(parsed.report).toContain('HTTP 503');
  });

  it('propagates remember subprocess exit status and skips writer on clean empty search', async () => {
    const okCli = makeStubCli('process.stdout.write("saved ok\\n"); process.exit(0);');
    const failCli = makeStubCli('process.stderr.write("vault locked\\n"); process.exit(7);');
    isolatedWorkspace({ TR_CLI: okCli });
    const { stdout } = captureConsole();

    // 1. Clean empty search -> saved:false, exit 0, writer not called
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ results: [] }) }));
    const emptyMem = await run(argv('remember', 'nothing', '--json'));
    expect(emptyMem.exitCode).toBe(0);
    expect(JSON.parse(stdout.pop())).toMatchObject({ ok: true, status: 'empty', saved: false });

    // 2. Non-empty search + writer exit 0 -> saved:true, exit 0
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ results: [{ title: 'Fact', url: 'https://example.org/fact', content: 'Verified content', engine: 'duckduckgo' }] }),
    }));
    const saved = await run(argv('remember', 'verified fact', '--json'));
    expect(saved.exitCode).toBe(0);
    expect(JSON.parse(stdout.pop())).toMatchObject({ ok: true, saved: true, receipt: { ok: true, exitCode: 0 } });

    // 3. Non-empty search + writer exits 7 -> saved:false, ok:false, exit 7
    vi.stubEnv('TR_CLI', failCli);
    const failed = await run(argv('remember', 'verified fact', '--json'));
    expect(failed.exitCode).toBe(7);
    expect(process.exitCode).toBe(7);
    expect(JSON.parse(stdout.pop())).toMatchObject({
      ok: false,
      status: 'error',
      saved: false,
      receipt: { ok: false, exitCode: 7 },
    });

    // 4. Missing TR_CLI and TR_PACKAGE_ROOT unavailable -> fail closed
    vi.stubEnv('TR_CLI', '/nonexistent/path/to/total-recall.mjs');
    const missing = await run(argv('remember', 'verified fact', '--json'));
    expect(missing.exitCode).toBe(1);
    expect(JSON.parse(stdout.pop())).toMatchObject({ ok: false, status: 'error', saved: false });
  });

  it('persists SSSS config round-trip, allows clearing searxngUrl, and feeds generateContext', async () => {
    isolatedWorkspace({ SEARXNG_URL: '' });
    const { stdout } = captureConsole();

    await run(argv('config', 'set', 'searxngUrl', 'https://persisted.example.org/'));
    await run(argv('config', 'set', 'maxResults', '25'));
    stdout.length = 0;

    const shown = await run(argv('config', 'show', '--json'));
    expect(shown.data).toMatchObject({
      searxngUrl: 'https://persisted.example.org',
      maxResults: 25,
      endpointSource: 'settings',
      endpointConfigured: true,
    });
    expect(JSON.parse(stdout.pop())).toEqual(shown.data);
    expect(await generateContext()).toContain('configured SearXNG');

    // CS-D2: clearing searxngUrl with empty string must not coerce "" to 0
    await run(argv('config', 'set', 'searxngUrl', ''));
    const reloaded = await loadConfig();
    expect(reloaded).toMatchObject({ searxngUrl: '', maxResults: 25 });
    expect(await generateContext()).toContain('instance URL unset');

    // Auth fallback redacts endpoint value in `config show --json`
    vi.stubEnv('TEST_AUTH_SEARXNG_URL', 'https://auth-secret.example.org');
    stdout.length = 0;
    const authShown = await run(argv('config', 'show', '--json'));
    expect(authShown.data).toMatchObject({
      searxngUrl: '',
      endpointSource: 'auth',
      endpointConfigured: true,
    });
    expect(JSON.parse(stdout.pop())).toEqual(authShown.data);
    vi.stubEnv('TEST_AUTH_SEARXNG_URL', '');

    const applied = await run(argv('config', 'apply', '{"defaultLang":"fr","searxngUrl":"https://applied.example.org"}'));
    expect(applied.data).toMatchObject({ defaultLang: 'fr', searxngUrl: 'https://applied.example.org' });
    expect((await loadConfig()).defaultLang).toBe('fr');

    // CS-D1: usage message references `total-recall csearch config`
    stdout.length = 0;
    await run(argv('config', 'unknown-sub'));
    expect(stdout.join('\n')).toContain('Usage: total-recall csearch config');
    expect(stdout.join('\n')).not.toContain('csearch-config');

    // Cleanup via reset
    const reset = await run(argv('config', 'reset', '--json'));
    expect(reset.data).toMatchObject({ searxngUrl: '', defaultLang: 'en', maxResults: 15 });
  });
});
