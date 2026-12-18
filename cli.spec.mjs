import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';

// The owner CLI is driven through its real run(argv) contract with the
// configuration layer, fetch and the memory writer isolated. No live request,
// no real memory save.
vi.mock('./config.mjs', () => ({
  loadConfig: vi.fn(),
  configuredEngines: vi.fn(),
  run: vi.fn(),
}));
vi.mock('node:child_process', () => ({ spawnSync: vi.fn() }));

import { spawnSync } from 'node:child_process';
import { loadConfig, configuredEngines, run as configure } from './config.mjs';
import { run } from './cli.mjs';

const CONFIG = {
  searxngUrl: 'https://search.example.test',
  defaultLang: 'en',
  maxResults: 5,
  categories: ['general'],
  deepResearchSteps: 3,
  autoSave: false,
  timeoutMs: 10000,
  includeSnippets: true,
  engines: [],
};

/** Capture stdout/stderr while a CLI invocation runs. */
async function capture(argv) {
  const out = [];
  const err = [];
  const log = vi.spyOn(console, 'log').mockImplementation(v => out.push(String(v)));
  const error = vi.spyOn(console, 'error').mockImplementation(v => err.push(String(v)));
  try {
    const result = await run(['node', 'total-recall', 'csearch', ...argv]);
    return { result, stdout: out.join('\n'), stderr: err.join('\n') };
  } finally {
    log.mockRestore();
    error.mockRestore();
  }
}

function jsonResponse(body, ok = true, status = 200) {
  return { ok, status, json: async () => body };
}

beforeEach(() => {
  process.exitCode = 0;
  vi.mocked(loadConfig).mockResolvedValue(CONFIG);
  vi.mocked(configuredEngines).mockResolvedValue({ engines: [], categories: ['general', 'news'] });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  process.exitCode = 0;
});

describe('csearch owner CLI contract', () => {
  it('prints one parseable JSON object with the actual result items and observed engines', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({
      results: [{ title: 'One', url: 'https://one.example', content: 'first', engine: 'source' }],
      unresponsive_engines: [],
    })));
    const { result, stdout } = await capture(['query', 'actual', '--json']);
    const data = JSON.parse(stdout);
    expect(data).toMatchObject({ ok: true, status: 'ok', query: 'actual', count: 1 });
    expect(data.results[0]).toMatchObject({ title: 'One', url: 'https://one.example', engine: 'source' });
    expect(data.engines).toEqual(['source']);
    expect(result.exitCode).toBe(0);
  });

  it('keeps --json out of the query text and rejects unknown options before any request', async () => {
    const fetcher = vi.fn().mockResolvedValue(jsonResponse({ results: [] }));
    vi.stubGlobal('fetch', fetcher);
    const { stdout } = await capture(['query', 'actual', '--json']);
    expect(JSON.parse(stdout).query).toBe('actual');
    expect(new URL(fetcher.mock.calls[0][0]).searchParams.get('q')).toBe('actual');
    await expect(capture(['query', '--bogus'])).resolves.toMatchObject({ result: { exitCode: 1 } });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('distinguishes a clean empty result from an empty result with engine failures', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(jsonResponse({ results: [] }))
      .mockResolvedValueOnce(jsonResponse({ results: [], unresponsive_engines: [['source', 'timeout']] })));
    const empty = await capture(['query', 'nothing', '--json']);
    expect(JSON.parse(empty.stdout)).toMatchObject({ ok: true, status: 'empty', count: 0 });
    expect(empty.result.exitCode).toBe(0);
    const failed = await capture(['query', 'nothing', '--json']);
    expect(JSON.parse(failed.stdout)).toMatchObject({ ok: false, status: 'error' });
    expect(JSON.parse(failed.stdout).error).toContain('engines reported failures');
    expect(failed.result.exitCode).toBe(1);
  });

  it('reports degraded when results coexist with engine failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({
      results: [{ title: 'One', url: 'https://one.example', engine: 'source' }],
      unresponsive_engines: [['other', 'timeout']],
    })));
    const { stdout, result } = await capture(['query', 'actual', '--json']);
    expect(JSON.parse(stdout)).toMatchObject({ ok: true, status: 'degraded', count: 1 });
    expect(result.exitCode).toBe(0);
  });

  it('fails truthfully on transport, invalid JSON and missing results', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(jsonResponse({}, false, 403))
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => { throw new Error('bad'); } })
      .mockResolvedValueOnce(jsonResponse({})));
    const forbidden = await capture(['query', 'x', '--json']);
    expect(JSON.parse(forbidden.stdout)).toMatchObject({ ok: false, status: 'error', httpStatus: 403 });
    const invalid = await capture(['query', 'x', '--json']);
    expect(JSON.parse(invalid.stdout).error).toContain('valid JSON');
    const missing = await capture(['query', 'x', '--json']);
    expect(JSON.parse(missing.stdout).error).toContain('results missing');
    for (const item of [forbidden, invalid, missing]) expect(item.result.exitCode).toBe(1);
  });

  it('propagates a failed memory writer: never reports saved on a nonzero child', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({
      results: [{ title: 'One', url: 'https://one.example', engine: 'source' }],
      unresponsive_engines: [],
    })));
    vi.mocked(spawnSync).mockReturnValue({ status: 3, signal: null, stdout: '', stderr: 'nope' });
    const { stdout, result } = await capture(['remember', 'topic', '--json']);
    const data = JSON.parse(stdout);
    expect(data).toMatchObject({ saved: false, ok: false, status: 'error' });
    expect(data.error).toMatch(/exited 3/);
    expect(result.exitCode).toBe(3);
  });

  it('reports a signalled memory writer as not saved', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({
      results: [{ title: 'One', url: 'https://one.example', engine: 'source' }],
      unresponsive_engines: [],
    })));
    vi.mocked(spawnSync).mockReturnValue({ status: null, signal: 'SIGTERM', stdout: '', stderr: '' });
    const { stdout, result } = await capture(['remember', 'topic', '--json']);
    const data = JSON.parse(stdout);
    expect(data).toMatchObject({ saved: false, ok: false, status: 'error' });
    expect(data.error).toMatch(/SIGTERM/);
    expect(result.exitCode).toBe(1);
  });

  it('reports saved:true only with a zero-status writer', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({
      results: [{ title: 'One', url: 'https://one.example', engine: 'source' }],
      unresponsive_engines: [],
    })));
    vi.mocked(spawnSync).mockReturnValue({ status: 0, signal: null, stdout: 'ok', stderr: '' });
    const { stdout, result } = await capture(['remember', 'topic', '--json']);
    expect(JSON.parse(stdout)).toMatchObject({ saved: true, ok: true });
    expect(result.exitCode).toBe(0);
  });

  it('fails an all-failed stats run and keeps the returned summary', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, false, 500)));
    const { stdout, result } = await capture(['stats', '--json']);
    const data = JSON.parse(stdout);
    expect(data).toMatchObject({ ok: false, status: 'error' });
    expect(data.probes.every(probe => probe.ok === false)).toBe(true);
    expect(result.exitCode).toBe(1);
  });

  it('includes follow-up sources in the deep report and returns the same data', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(jsonResponse({ results: [{ title: 'First', url: 'https://first.example', content: 'alpha beta gamma research', engine: 'source' }] }))
      .mockResolvedValueOnce(jsonResponse({ results: [] }))
      .mockResolvedValueOnce(jsonResponse({ results: [] }))
      .mockResolvedValueOnce(jsonResponse({ results: [{ title: 'Follow', url: 'https://follow.example', content: 'beta', engine: 'source' }] }))
      .mockResolvedValue(jsonResponse({ results: [] })));
    const { stdout, result } = await capture(['deep', 'research', '--json']);
    const data = JSON.parse(stdout);
    const urls = data.results.map(item => item.url);
    expect(urls).toContain('https://follow.example');
    expect(new Set(urls).size).toBe(urls.length);
    expect(data.report).toContain('https://follow.example');
    expect(result.exitCode).toBe(0);
  });

  it('delegates config to the config owner and help prints usage without loading settings', async () => {
    vi.mocked(configure).mockResolvedValue({ data: { ok: true } });
    const config = await capture(['config', 'show', '--json']);
    expect(configure).toHaveBeenCalledTimes(1);
    expect(configure.mock.calls[0][0].slice(3)).toEqual(['show', '--json']);
    expect(process.exitCode ?? 0).toBe(0);
    const help = await capture(['--help']);
    expect(help.stdout).toContain('Creative Search');
    expect(vi.mocked(configuredEngines)).not.toHaveBeenCalled();
  });

  it('rejects an unknown subcommand with a structured error and exit 1 under --json', async () => {
    const { stdout, result } = await capture(['bogus', '--json']);
    expect(JSON.parse(stdout)).toMatchObject({ ok: false, status: 'error' });
    expect(JSON.parse(stdout).error).toContain('Unknown subcommand: bogus');
    expect(result.exitCode).toBe(1);
  });
});
