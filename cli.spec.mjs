import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { run } from './cli.mjs';
import { saveConfig } from './config.mjs';

const temporary = [];
const originalExitCode = process.exitCode;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  process.exitCode = originalExitCode;
  for (const dir of temporary.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

function emptyBrainHost() {
  const brain = fs.mkdtempSync(path.join(os.tmpdir(), 'creative-search-cli-'));
  temporary.push(brain);
  const packageRoot = path.resolve(createRequire(import.meta.url).resolve('total-recall-brain/src/core/plugin-store.mjs'), '../../..');
  const pluginsDir = path.join(brain, 'plugins');
  return {
    packageRoot,
    projectRoot: brain,
    plugin: { id: 'creative-search', valid: true, scope: 'project', pluginsDir, dir: path.join(pluginsDir, 'creative-search') },
  };
}

function captureLogs() {
  const stdout = [];
  const stderr = [];
  vi.spyOn(console, 'log').mockImplementation((...args) => stdout.push(args.join(' ')));
  vi.spyOn(console, 'error').mockImplementation((...args) => stderr.push(args.join(' ')));
  return { stdout, stderr };
}

function argv(...args) {
  return ['node', 'total-recall', 'csearch', ...args];
}

function jsonResponse(body, { ok = true, status = 200 } = {}) {
  return { ok, status, json: async () => body };
}

describe('Creative Search CLI (cli.mjs & config.mjs)', () => {
  it('handles help/--help/-h/--json without loading config or making network requests', async () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    vi.stubEnv('TR_PACKAGE_ROOT', '');
    vi.stubEnv('SEARXNG_URL', '');

    for (const args of [['--help', '--json'], ['-h', '--json'], ['help', '--json'], ['--json'], ['query', '--help', '--json']]) {
      const logs = captureLogs();
      const result = await run(argv(...args));
      expect(result.exitCode).toBe(0);
      expect(process.exitCode).toBe(0);
      expect(logs.stdout).toHaveLength(1);
      const parsed = JSON.parse(logs.stdout[0]);
      expect(parsed).toEqual(result.data);
      expect(parsed.ok).toBe(true);
      expect(parsed.commands).toContain('query');
      vi.restoreAllMocks();
    }
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('parses query options, emits one JSON object, and rejects invalid flags before fetching', async () => {
    const host = emptyBrainHost();
    await saveConfig({ searxngUrl: 'https://search.example.test' }, host);
    const fetcher = vi.fn().mockResolvedValue(jsonResponse({
      results: [{ title: 'Node Exit', url: 'https://nodejs.org/api/process.html', content: 'Exit codes', engine: 'duckduckgo' }],
      unresponsive_engines: [],
    }));
    vi.stubGlobal('fetch', fetcher);

    const logs = captureLogs();
    const res = await run(argv('query', '--json', '--categories', 'it,science', '--', '-literal', 'term'), host);
    expect(res.exitCode).toBe(0);
    expect(logs.stdout).toHaveLength(1);
    const parsed = JSON.parse(logs.stdout[0]);
    expect(parsed).toEqual(res.data);
    expect(parsed).toMatchObject({ ok: true, status: 'ok', query: '-literal term', categories: 'it,science', count: 1, engines: ['duckduckgo'] });
    const reqUrl = new URL(fetcher.mock.calls[0][0]);
    expect(reqUrl.searchParams.get('q')).toBe('-literal term');
    expect(reqUrl.searchParams.get('categories')).toBe('it,science');

    fetcher.mockClear();
    for (const badArgs of [['query', '--unknown', 'test', '--json'], ['query', '--categories', '--json'], ['query', '--json']]) {
      const errLogs = captureLogs();
      const bad = await run(argv(...badArgs), host);
      expect(bad.exitCode).toBe(1);
      expect(process.exitCode).toBe(1);
      expect(JSON.parse(errLogs.stdout[0])).toMatchObject({ ok: false, status: 'error' });
    }
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('distinguishes clean empty, degraded, empty-with-unresponsive, and HTTP 403 in query --json', async () => {
    const host = emptyBrainHost();
    await saveConfig({ searxngUrl: 'https://search.example.test' }, host);
    const fetcher = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ results: [], unresponsive_engines: [] }))
      .mockResolvedValueOnce(jsonResponse({ results: [{ title: 'Hit', url: 'https://example.org', engine: 'bing' }], unresponsive_engines: [['ddg', 'CAPTCHA']] }))
      .mockResolvedValueOnce(jsonResponse({ results: [], unresponsive_engines: [['ddg', 'timeout']] }))
      .mockResolvedValueOnce(jsonResponse({}, { ok: false, status: 403 }));
    vi.stubGlobal('fetch', fetcher);

    captureLogs();
    const empty = await run(argv('query', 'nothing', '--json'), host);
    expect(empty.exitCode).toBe(0);
    expect(empty.data).toMatchObject({ ok: true, status: 'empty', count: 0 });

    const degraded = await run(argv('query', 'partial', '--json'), host);
    expect(degraded.exitCode).toBe(0);
    expect(degraded.data).toMatchObject({ ok: true, status: 'degraded', count: 1, unresponsive: [['ddg', 'CAPTCHA']] });

    const failedEmpty = await run(argv('query', 'broken', '--json'), host);
    expect(failedEmpty.exitCode).toBe(1);
    expect(failedEmpty.data).toMatchObject({ ok: false, status: 'error', count: 0, unresponsive: [['ddg', 'timeout']] });

    const forbidden = await run(argv('query', 'denied', '--json'), host);
    expect(forbidden.exitCode).toBe(1);
    expect(forbidden.data).toMatchObject({ ok: false, status: 'error', httpStatus: 403 });
  });

  it('supports categories list and category-scoped searches', async () => {
    const host = emptyBrainHost();
    await saveConfig({ searxngUrl: 'https://search.example.test' }, host);
    const fetcher = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ engines: [{ name: 'arxiv', categories: ['science'], enabled: true }], categories: ['general', 'science'] }))
      .mockResolvedValueOnce(jsonResponse({ results: [{ title: 'Paper', url: 'https://arxiv.org/abs/1', engine: 'arxiv' }] }));
    vi.stubGlobal('fetch', fetcher);

    const logs = captureLogs();
    const listRes = await run(argv('categories', 'list', '--json'), host);
    expect(listRes.exitCode).toBe(0);
    expect(JSON.parse(logs.stdout[0])).toMatchObject({ ok: true, status: 'ok', categories: ['general', 'science'] });

    const searchRes = await run(argv('categories', 'science', 'quantum', '--json'), host);
    expect(searchRes.exitCode).toBe(0);
    expect(searchRes.data).toMatchObject({ ok: true, status: 'ok', categories: 'science', query: 'quantum', count: 1 });
  });

  it('reports health states accurately and rejects unexpected terms', async () => {
    const host = emptyBrainHost();
    await saveConfig({ searxngUrl: 'https://search.example.test' }, host);
    const fetcher = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ results: [{ title: 'Ok', engine: 'bing' }], unresponsive_engines: [] }))
      .mockRejectedValueOnce(new Error('ECONNREFUSED'));
    vi.stubGlobal('fetch', fetcher);

    captureLogs();
    const healthy = await run(argv('health', '--json'), host);
    expect(healthy.exitCode).toBe(0);
    expect(healthy.data).toMatchObject({ ok: true, status: 'ok', count: 1, engines: ['bing'] });

    const down = await run(argv('health', '--json'), host);
    expect(down.exitCode).toBe(1);
    expect(down.data).toMatchObject({ ok: false, status: 'error', error: 'ECONNREFUSED' });

    const bad = await run(argv('health', 'unexpected', '--json'), host);
    expect(bad.exitCode).toBe(1);
    expect(bad.data.error).toMatch(/does not accept search terms/);
  });

  it('fails stats/engines when all probes fail and handles prototype-colliding engine names safely', async () => {
    const host = emptyBrainHost();
    await saveConfig({ searxngUrl: 'https://search.example.test' }, host);
    const allFailFetcher = vi.fn().mockRejectedValue(new Error('network down'));
    vi.stubGlobal('fetch', allFailFetcher);

    captureLogs();
    const failedStats = await run(argv('stats', '--json'), host);
    expect(failedStats.exitCode).toBe(1);
    expect(failedStats.data).toMatchObject({ ok: false, status: 'error' });
    expect(failedStats.data.error).toMatch(/All 5 search probes failed/);

    const protoFetcher = vi.fn().mockResolvedValue(jsonResponse({
      results: [{ title: 'Item', url: 'https://example.org', engine: 'constructor', engines: ['__proto__', 'toString'] }],
      unresponsive_engines: [['toString', 'timeout']],
    }));
    vi.stubGlobal('fetch', protoFetcher);
    const protoStats = await run(argv('stats', '--json'), host);
    expect(protoStats.exitCode).toBe(0);
    expect(protoStats.data.status).toBe('degraded');
    expect(Object.getPrototypeOf(protoStats.data.stats)).toBeNull();
    expect(protoStats.data.stats.constructor.hits).toBe(5);
    expect(protoStats.data.stats.__proto__.hits).toBe(5);
    expect(protoStats.data.stats.toString.errors).toBe(5);
  });

  it('propagates remember subprocess exit codes and skips writer on empty results without real saves', async () => {
    const host = emptyBrainHost();
    await saveConfig({ searxngUrl: 'https://search.example.test' }, host);
    const stubDir = fs.mkdtempSync(path.join(os.tmpdir(), 'creative-search-stub-'));
    temporary.push(stubDir);
    const argsFile = path.join(stubDir, 'args.json');
    const okStub = path.join(stubDir, 'ok-cli.mjs');
    const failStub = path.join(stubDir, 'fail-cli.mjs');
    fs.writeFileSync(okStub, `import fs from 'node:fs'; fs.writeFileSync(${JSON.stringify(argsFile)}, JSON.stringify(process.argv.slice(2))); console.log('saved');\n`);
    fs.writeFileSync(failStub, `console.log('pretend ok'); console.error('write denied'); process.exit(7);\n`);

    const fetcher = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ results: [] }))
      .mockResolvedValueOnce(jsonResponse({ results: [{ title: 'Fact', url: 'https://example.org/fact', content: 'Details', engine: 'bing' }] }))
      .mockResolvedValueOnce(jsonResponse({ results: [{ title: 'Fact', url: 'https://example.org/fact', content: 'Details', engine: 'bing' }] }))
      .mockResolvedValueOnce(jsonResponse({ results: [{ title: 'Fact', url: 'https://example.org/fact', content: 'Details', engine: 'bing' }] }));
    vi.stubGlobal('fetch', fetcher);
    captureLogs();

    // 1. Clean empty search does not invoke writer
    vi.stubEnv('TR_CLI', okStub);
    const emptyRes = await run(argv('remember', 'empty topic', '--json'), host);
    expect(emptyRes.exitCode).toBe(0);
    expect(emptyRes.data).toMatchObject({ ok: true, status: 'empty', saved: false });
    expect(fs.existsSync(argsFile)).toBe(false);

    // 2. Successful stub returns saved: true and passes tags
    const okRes = await run(argv('remember', 'Solar Physics', '--json'), host);
    expect(okRes.exitCode).toBe(0);
    expect(okRes.data).toMatchObject({ ok: true, saved: true });
    const passed = JSON.parse(fs.readFileSync(argsFile, 'utf8'));
    expect(passed.slice(0, 2)).toEqual(['remember', 'fact']);
    expect(passed).toContain('csearch,solar-physics');

    // 3. Failing stub propagates exit code 7 and saved: false even when stdout has text
    vi.stubEnv('TR_CLI', failStub);
    const failRes = await run(argv('remember', 'Solar Physics', '--json'), host);
    expect(failRes.exitCode).toBe(7);
    expect(failRes.data).toMatchObject({ ok: false, status: 'error', saved: false });
    expect(failRes.data.receipt.exitCode).toBe(7);

    // 4. Missing TR_CLI / TR_PACKAGE_ROOT fails closed
    vi.stubEnv('TR_CLI', '');
    vi.stubEnv('TR_PACKAGE_ROOT', '');
    const missingRes = await run(argv('remember', 'Solar Physics', '--json'), host);
    expect(missingRes.exitCode).toBe(1);
    expect(missingRes.data).toMatchObject({ ok: false, saved: false });
  });

  it('includes deduplicated follow-up sources in deep report, honors deepResearchSteps, and fails if all probes fail', async () => {
    const host = emptyBrainHost();
    await saveConfig({ searxngUrl: 'https://search.example.test', deepResearchSteps: 2 }, host);
    let call = 0;
    const fetcher = vi.fn().mockImplementation(async (url) => {
      call++;
      const q = new URL(url).searchParams.get('q');
      if (call <= 3) {
        return jsonResponse({
          results: [
            { title: 'Plasma Fusion Overview', url: 'https://example.org/shared', content: 'Tokamak magnet confinement plasma fusion', engine: 'wikipedia' },
            { title: `Initial ${call}`, url: `https://example.org/init-${call}`, content: 'Tokamak plasma magnet stellarator reactor', engine: 'arxiv' },
          ],
        });
      }
      return jsonResponse({
        results: [
          { title: 'Duplicate', url: 'https://example.org/shared', content: 'Already seen', engine: 'wikipedia' },
          { title: `Followup for ${q}`, url: `https://example.org/follow-${call}`, content: 'Follow-up citation', engine: 'bing' },
        ],
      });
    });
    vi.stubGlobal('fetch', fetcher);
    captureLogs();

    const deepRes = await run(argv('deep', 'fusion', '--json'), host);
    expect(deepRes.exitCode).toBe(0);
    // 3 initial probes + 2 follow-up probes (deepResearchSteps: 2)
    expect(fetcher).toHaveBeenCalledTimes(5);
    const urls = deepRes.data.results.map(r => r.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls).toContain('https://example.org/follow-4');
    expect(urls).toContain('https://example.org/follow-5');
    expect(deepRes.data.report).toContain('https://example.org/follow-4');
    expect(deepRes.data.report).toContain('https://example.org/follow-5');

    // All-failed deep research returns exitCode 1
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const failDeep = await run(argv('deep', 'fusion', '--json'), host);
    expect(failDeep.exitCode).toBe(1);
    expect(failDeep.data).toMatchObject({ ok: false, status: 'error' });
  });

  it('handles config set/show/apply/reset, allows clearing searxngUrl with empty string, and exits 1 on invalid subcommands', async () => {
    const host = emptyBrainHost();
    vi.stubEnv('SEARXNG_URL', '');
    const logs = captureLogs();

    const setUrl = await run(argv('config', 'set', 'searxngUrl', 'https://search.example.test/', '--json'), host);
    expect(setUrl.exitCode).toBe(0);
    expect(setUrl.data).toEqual({ searxngUrl: 'https://search.example.test' });

    const show = await run(argv('config', 'show', '--json'), host);
    expect(show.exitCode).toBe(0);
    expect(show.data).toMatchObject({ searxngUrl: 'https://search.example.test', endpointSource: 'settings', endpointConfigured: true });

    // DEF-CFG-01: clearing searxngUrl with "" must not coerce "" to 0
    const clearUrl = await run(argv('config', 'set', 'searxngUrl', '', '--json'), host);
    expect(clearUrl.exitCode).toBe(0);
    expect(clearUrl.data).toEqual({ searxngUrl: '' });

    const applied = await run(argv('config', 'apply', '{"maxResults":20,"deepResearchSteps":4}', '--json'), host);
    expect(applied.exitCode).toBe(0);
    expect(applied.data).toMatchObject({ maxResults: 20, deepResearchSteps: 4 });

    // DEF-CFG-02: missing args and unknown subcommands exit 1 with accurate usage
    const missingArg = await run(argv('config', 'set', 'maxResults', '--json'), host);
    expect(missingArg.exitCode).toBe(1);
    expect(missingArg.data.error).toContain('total-recall csearch config set');

    const unknownSub = await run(argv('config', 'bogus', '--json'), host);
    expect(unknownSub.exitCode).toBe(1);
    expect(unknownSub.data.error).toContain('total-recall csearch config');

    const reset = await run(argv('config', 'reset', '--json'), host);
    expect(reset.exitCode).toBe(0);
    expect(reset.data.maxResults).toBe(15);
    expect(logs.stdout.length).toBeGreaterThanOrEqual(7);
  });
});
