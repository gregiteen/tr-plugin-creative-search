import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { run } from './cli.mjs';
import { saveConfig } from './config.mjs';

const temporary = [];

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  process.exitCode = undefined;
  for (const dir of temporary.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

function tempBrainHost() {
  const brain = fs.mkdtempSync(path.join(os.tmpdir(), 'creative-search-cli-'));
  temporary.push(brain);
  const packageRoot = path.resolve(
    createRequire(import.meta.url).resolve('total-recall-brain/src/core/plugin-store.mjs'),
    '../../..',
  );
  const pluginsDir = path.join(brain, 'plugins');
  return {
    packageRoot,
    projectRoot: brain,
    plugin: {
      id: 'creative-search',
      valid: true,
      scope: 'project',
      pluginsDir,
      dir: path.join(pluginsDir, 'creative-search'),
    },
  };
}

function writeStubCli(code) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'creative-search-stub-'));
  temporary.push(dir);
  const file = path.join(dir, 'stub-tr.mjs');
  fs.writeFileSync(file, code, 'utf8');
  return file;
}

async function runJson(args, host) {
  const logs = [];
  const errors = [];
  const logSpy = vi.spyOn(console, 'log').mockImplementation(msg => logs.push(String(msg)));
  const errSpy = vi.spyOn(console, 'error').mockImplementation(msg => errors.push(String(msg)));
  try {
    const result = await run(['node', 'total-recall', 'csearch', ...args], host ? { host } : undefined);
    expect(logs).toHaveLength(1);
    const parsed = JSON.parse(logs[0]);
    expect(parsed).toEqual(result.data);
    return { ...result, parsed, errors };
  } finally {
    logSpy.mockRestore();
    errSpy.mockRestore();
  }
}

describe('Creative Search CLI contract', () => {
  it('serves help without reading settings, calling fetch, or spawning subprocesses', async () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    vi.stubEnv('TR_PACKAGE_ROOT', '');
    vi.stubEnv('SEARXNG_URL', '');

    const { parsed, exitCode } = await runJson(['--help', '--json']);
    expect(exitCode).toBe(0);
    expect(parsed.ok).toBe(true);
    expect(parsed.commands).toEqual(['query', 'categories', 'deep', 'remember', 'stats', 'health', 'engines', 'config']);
    expect(fetcher).not.toHaveBeenCalled();

    const subHelp = await runJson(['query', '-h', '--json']);
    expect(subHelp.exitCode).toBe(0);
    expect(subHelp.parsed.ok).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('parses query flags separately from search terms and distinguishes ok, empty, degraded, and error states', async () => {
    const host = tempBrainHost();
    await saveConfig({ searxngUrl: 'https://search.example.test' }, host);
    const fetcher = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [{ title: 'Alpha', url: 'https://a.example', content: 'Snippet A', engine: 'duckduckgo' }],
          unresponsive_engines: [],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ results: [], unresponsive_engines: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [{ title: 'Beta', url: 'https://b.example', content: 'Snippet B', engines: ['brave', 'qwant'] }],
          unresponsive_engines: [['google', 'captcha']],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ results: [], unresponsive_engines: [['google', 'timeout']] }),
      })
      .mockResolvedValueOnce({ ok: false, status: 403 });
    vi.stubGlobal('fetch', fetcher);

    // Flag placement + literal option token after --
    const okRun = await runJson(['query', '--json', '--categories=science,it', '--', '--json', 'exit', 'code'], host);
    expect(okRun.exitCode).toBe(0);
    expect(okRun.parsed).toMatchObject({
      ok: true,
      status: 'ok',
      query: '--json exit code',
      categories: 'science,it',
      count: 1,
      engines: ['duckduckgo'],
      unresponsive: [],
    });
    expect(new URL(fetcher.mock.calls[0][0]).searchParams.get('q')).toBe('--json exit code');

    const emptyRun = await runJson(['query', 'nothing here', '--json'], host);
    expect(emptyRun.exitCode).toBe(0);
    expect(emptyRun.parsed).toMatchObject({ ok: true, status: 'empty', count: 0, results: [] });

    const degradedRun = await runJson(['query', 'partial', '--json'], host);
    expect(degradedRun.exitCode).toBe(0);
    expect(degradedRun.parsed).toMatchObject({
      ok: true,
      status: 'degraded',
      count: 1,
      engines: ['brave', 'qwant'],
      unresponsive: [['google', 'captcha']],
    });

    const emptyFailedRun = await runJson(['query', 'all failed', '--json'], host);
    expect(emptyFailedRun.exitCode).toBe(1);
    expect(emptyFailedRun.parsed).toMatchObject({ ok: false, status: 'error', count: 0 });
    expect(emptyFailedRun.parsed.error).toMatch(/engines reported failures/);

    const forbiddenRun = await runJson(['query', 'forbidden', '--json'], host);
    expect(forbiddenRun.exitCode).toBe(1);
    expect(forbiddenRun.parsed).toMatchObject({ ok: false, status: 'error', httpStatus: 403 });
    expect(forbiddenRun.parsed.error).toMatch(/search\.formats/);

    // Invalid flags and empty query fail before fetch
    const callsBefore = fetcher.mock.calls.length;
    const unknownFlag = await runJson(['query', '--bogus', 'test', '--json'], host);
    expect(unknownFlag.exitCode).toBe(1);
    expect(unknownFlag.parsed.error).toMatch(/Unknown option/);

    const missingCat = await runJson(['query', '--categories', '--json', 'test'], host);
    expect(missingCat.exitCode).toBe(1);
    expect(missingCat.parsed.error).toMatch(/--categories requires/);

    const emptyQuery = await runJson(['query', '--json'], host);
    expect(emptyQuery.exitCode).toBe(1);
    expect(emptyQuery.parsed.error).toMatch(/Usage:/);
    expect(fetcher).toHaveBeenCalledTimes(callsBefore);
  });

  it('lists configured categories and searches specific categories', async () => {
    const host = tempBrainHost();
    await saveConfig({ searxngUrl: 'https://search.example.test' }, host);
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

    const listed = await runJson(['categories', 'list', '--json'], host);
    expect(listed.exitCode).toBe(0);
    expect(listed.parsed).toMatchObject({ ok: true, status: 'ok', categories: ['general', 'science'] });

    const searched = await runJson(['categories', 'science', 'quantum', '--json'], host);
    expect(searched.exitCode).toBe(0);
    expect(searched.parsed).toMatchObject({ ok: true, status: 'ok', categories: 'science', query: 'quantum', count: 1 });

    const badList = await runJson(['categories', 'list', 'extra', '--json'], host);
    expect(badList.exitCode).toBe(1);
    expect(badList.parsed.error).toMatch(/does not accept search terms/);
  });

  it('reports health, engines, and stats failures and isolates prototype-colliding engine names', async () => {
    const host = tempBrainHost();
    await saveConfig({ searxngUrl: 'https://search.example.test' }, host);

    // Health: degraded vs unavailable + rejects extra terms
    const healthFetcher = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [{ title: 'Hit', url: 'https://hit.example', engine: 'duckduckgo' }],
          unresponsive_engines: [['bing', 'timeout']],
        }),
      })
      .mockRejectedValueOnce(new Error('ECONNREFUSED'));
    vi.stubGlobal('fetch', healthFetcher);

    const degradedHealth = await runJson(['health', '--json'], host);
    expect(degradedHealth.exitCode).toBe(0);
    expect(degradedHealth.parsed).toMatchObject({ ok: true, status: 'degraded', reachable: true });

    const downHealth = await runJson(['health', '--json'], host);
    expect(downHealth.exitCode).toBe(1);
    expect(downHealth.parsed).toMatchObject({ ok: false, status: 'error' });

    const extraTermHealth = await runJson(['health', 'unexpected', '--json'], host);
    expect(extraTermHealth.exitCode).toBe(1);

    // Stats: prototype-colliding engine names must not corrupt accumulator
    const statsFetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [{ title: 'Row', url: 'https://row.example', engine: 'constructor', engines: ['toString'] }],
        unresponsive_engines: [['__proto__', 'rate limit']],
      }),
    });
    vi.stubGlobal('fetch', statsFetcher);

    const protoStats = await runJson(['stats', '--json'], host);
    expect(protoStats.exitCode).toBe(0);
    expect(protoStats.parsed.status).toBe('degraded');
    expect(protoStats.parsed.stats.constructor.hits).toBe(5);
    expect(protoStats.parsed.stats.toString.hits).toBe(5);
    expect(protoStats.parsed.stats['__proto__'].errors).toBe(5);

    // All-failed stats & engines must fail with exitCode 1
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    const failedStats = await runJson(['stats', '--json'], host);
    expect(failedStats.exitCode).toBe(1);
    expect(failedStats.parsed).toMatchObject({ ok: false, status: 'error' });
    expect(failedStats.parsed.error).toMatch(/All 5 search probes failed/);

    const failedEngines = await runJson(['engines', '--json'], host);
    expect(failedEngines.exitCode).toBe(1);
    expect(failedEngines.parsed).toMatchObject({ ok: false, status: 'error', count: 0 });
  });

  it('propagates remember subprocess exit, signal, and missing-CLI failures without invoking real memory writes', async () => {
    const host = tempBrainHost();
    await saveConfig({ searxngUrl: 'https://search.example.test' }, host);

    // Empty search must not invoke the memory writer
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ results: [] }) }));
    vi.stubEnv('TR_CLI', '/nonexistent/should-not-be-invoked.mjs');
    const emptyRemember = await runJson(['remember', 'nothing', '--json'], host);
    expect(emptyRemember.exitCode).toBe(0);
    expect(emptyRemember.parsed).toMatchObject({ ok: true, status: 'empty', saved: false });

    // Non-empty search for subprocess cases
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [{ title: 'Saved Item', url: 'https://saved.example', content: 'Body text', engine: 'duckduckgo' }],
      }),
    }));

    // Exit 0 -> saved: true
    const okStub = writeStubCli('process.stdout.write("stored\\n"); process.exit(0);\n');
    vi.stubEnv('TR_CLI', okStub);
    const savedRun = await runJson(['remember', 'topic', '--json'], host);
    expect(savedRun.exitCode).toBe(0);
    expect(savedRun.parsed).toMatchObject({ ok: true, saved: true, receipt: { ok: true, exitCode: 0 } });

    // Nonzero exit -> saved: false and propagated exitCode
    const failStub = writeStubCli('process.stderr.write("vault locked\\n"); process.exit(7);\n');
    vi.stubEnv('TR_CLI', failStub);
    const failRun = await runJson(['remember', 'topic', '--json'], host);
    expect(failRun.exitCode).toBe(7);
    expect(failRun.parsed).toMatchObject({ ok: false, status: 'error', saved: false, receipt: { ok: false, exitCode: 7 } });

    // Signal termination -> saved: false and exitCode 1
    const sigStub = writeStubCli('process.kill(process.pid, "SIGTERM");\n');
    vi.stubEnv('TR_CLI', sigStub);
    const sigRun = await runJson(['remember', 'topic', '--json'], host);
    expect(sigRun.exitCode).toBe(1);
    expect(sigRun.parsed).toMatchObject({ ok: false, status: 'error', saved: false, receipt: { ok: false, signal: 'SIGTERM' } });

    // Missing TR_CLI & TR_PACKAGE_ROOT -> saved: false and exitCode 1
    vi.stubEnv('TR_CLI', '');
    vi.stubEnv('TR_PACKAGE_ROOT', '');
    const missingCli = await runJson(['remember', 'topic', '--json'], host);
    expect(missingCli.exitCode).toBe(1);
    expect(missingCli.parsed).toMatchObject({ ok: false, status: 'error', saved: false });
    expect(missingCli.parsed.error).toMatch(/CLI path unavailable/);
  });

  it('builds a deduplicated deep research report including follow-ups, respects deepResearchSteps, and fails if all probes fail', async () => {
    const host = tempBrainHost();
    await saveConfig({ searxngUrl: 'https://search.example.test', deepResearchSteps: 2 }, host);

    const fetcher = vi.fn()
      // 3 initial category probes: general, science, news
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [{ title: 'Quantum Computing Primer', url: 'https://example.org/primer', content: 'Quantum qubits algorithms error correction', engine: 'duckduckgo' }],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [
            { title: 'Quantum Computing Primer', url: 'https://example.org/primer', content: 'Duplicate URL should deduplicate', engine: 'arxiv' },
            { title: 'Qubit Correction Review', url: 'https://example.org/qubits', content: 'Fault tolerant quantum qubits algorithms', engine: 'arxiv' },
          ],
        }),
      })
      .mockRejectedValueOnce(new Error('news timeout'))
      // 2 follow-up probes (honoring deepResearchSteps: 2)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [{ title: 'Follow-up Source One', url: 'https://example.org/followup-1', content: 'Deep follow-up detail', engine: 'wikipedia' }],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [{ title: 'Follow-up Source Two', url: 'https://example.org/followup-2', content: 'Second follow-up detail', engine: 'brave' }],
        }),
      });
    vi.stubGlobal('fetch', fetcher);

    const deepRun = await runJson(['deep', 'quantum', '--json'], host);
    expect(deepRun.exitCode).toBe(0);
    expect(fetcher).toHaveBeenCalledTimes(5); // 3 initial + 2 follow-ups
    expect(deepRun.parsed.status).toBe('degraded');
    expect(deepRun.parsed.results.map(r => r.url)).toEqual([
      'https://example.org/primer',
      'https://example.org/qubits',
      'https://example.org/followup-1',
      'https://example.org/followup-2',
    ]);
    expect(deepRun.parsed.report).toContain('Follow-up Source One');
    expect(deepRun.parsed.report).toContain('Follow-up Source Two');
    expect(deepRun.parsed.report).toContain('news timeout');

    // All-failed deep research fails with exitCode 1
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const failedDeep = await runJson(['deep', 'quantum', '--json'], host);
    expect(failedDeep.exitCode).toBe(1);
    expect(failedDeep.parsed).toMatchObject({ ok: false, status: 'error', count: 0 });
  });

  it('reads, updates, clears, applies, and resets SSSS settings via config CLI', async () => {
    const host = tempBrainHost();
    vi.stubEnv('SEARXNG_URL', '');

    const setUrl = await runJson(['config', 'set', 'searxngUrl', 'https://search.example.test/', '--json'], host);
    expect(setUrl.parsed).toEqual({ searxngUrl: 'https://search.example.test' });

    const setCats = await runJson(['config', 'set', 'categories', 'general, science, ', '--json'], host);
    expect(setCats.parsed).toEqual({ categories: ['general', 'science'] });

    const shown = await runJson(['config', 'show', '--json'], host);
    expect(shown.parsed).toMatchObject({
      searxngUrl: 'https://search.example.test',
      endpointSource: 'settings',
      endpointConfigured: true,
      categories: ['general', 'science'],
    });

    // Clearing searxngUrl with empty string must preserve string type (not coerce to 0)
    const cleared = await runJson(['config', 'set', 'searxngUrl', '', '--json'], host);
    expect(cleared.parsed).toEqual({ searxngUrl: '' });

    const applied = await runJson(['config', 'apply', '{"maxResults":25,"deepResearchSteps":4}', '--json'], host);
    expect(applied.parsed).toMatchObject({ maxResults: 25, deepResearchSteps: 4 });

    const reset = await runJson(['config', 'reset', '--json'], host);
    expect(reset.parsed).toMatchObject({ searxngUrl: '', maxResults: 15, deepResearchSteps: 3 });
  });
});
