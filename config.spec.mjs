import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { validateConfig, configuredEngines, resolveSearchSettings, coerceSetting, run as runConfig } from './config.mjs';
import { searchSearXNG, extractKeywords } from './cli.mjs';
import { generateContext } from './generator.mjs';

const temporary = [];
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  for (const dir of temporary.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

/** The packaged host reading an empty brain, never this machine's plugin record. */
function emptyBrainHost() {
  const brain = fs.mkdtempSync(path.join(os.tmpdir(), 'creative-search-'));
  temporary.push(brain);
  const packageRoot = path.resolve(createRequire(import.meta.url).resolve('total-recall-brain/src/core/plugin-store.mjs'), '../../..');
  const pluginsDir = path.join(brain, 'plugins');
  return { packageRoot, projectRoot: brain, plugin: { id: 'creative-search', valid: true, scope: 'project', pluginsDir, dir: path.join(pluginsDir, 'creative-search') } };
}

describe('portable SearXNG settings', () => {
  it('reads shared Auth only when the operator has not set a search endpoint', async () => {
    const readEndpoint = vi.fn().mockResolvedValue('https://auth-search.example.org/');
    const settings = { searxngUrl: 'https://settings-search.example.org' };
    await expect(resolveSearchSettings(settings, 'https://env-search.example.org', readEndpoint))
      .resolves.toMatchObject({ config: { searxngUrl: 'https://env-search.example.org' }, endpointSource: 'environment' });
    await expect(resolveSearchSettings(settings, '', readEndpoint))
      .resolves.toMatchObject({ config: settings, endpointSource: 'settings' });
    expect(readEndpoint).not.toHaveBeenCalled();
    await expect(resolveSearchSettings({}, '', readEndpoint))
      .resolves.toMatchObject({ config: { searxngUrl: 'https://auth-search.example.org' }, endpointSource: 'auth' });
    readEndpoint.mockResolvedValue('https://name:credential@auth-search.example.org');
    await expect(resolveSearchSettings({}, '', readEndpoint)).rejects.toThrow(/^Auth contains an invalid search endpoint$/);
  });
  it('has no host default and rejects credentials, unsupported protocols and malformed settings', () => {
    expect(validateConfig({}).searxngUrl).toBe('');
    for (const searxngUrl of ['file:///tmp/search', 'https://user:password@example.org', 'https://example.org/?key=x']) expect(() => validateConfig({ searxngUrl })).toThrow();
    expect(() => validateConfig({ timeoutMs: 0 })).toThrow();
    expect(() => validateConfig({ maxResults: NaN })).toThrow();
    expect(() => validateConfig({ unknown: true })).toThrow();
  });

  it('makes no request when unset and honors the configured instance and bounded search', async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ results: [{ title: 'one' }, { title: 'two' }] }) });
    vi.stubGlobal('fetch', fetcher);
    await expect(searchSearXNG('query', { config: validateConfig({}) })).rejects.toThrow('Configure');
    expect(fetcher).not.toHaveBeenCalled();
    const result = await searchSearXNG('query & test', { categories: ['science', 'news'], config: validateConfig({ searxngUrl: 'https://search.example.org/base/', maxResults: 1 }) });
    expect(result.results).toHaveLength(1);
    const url = new URL(fetcher.mock.calls[0][0]);
    expect(url.pathname).toBe('/base/search');
    expect(url.searchParams.get('categories')).toBe('science,news');
    expect(url.searchParams.get('q')).toBe('query & test');
    expect(fetcher.mock.calls[0][1].signal).toBeDefined();
    fetcher.mockResolvedValue({ ok: true, json: async () => ({}) });
    await expect(searchSearXNG('query', { config: validateConfig({ searxngUrl: 'https://search.example.org' }) })).rejects.toThrow('JSON results');
  });

  it('does not run network health probes while compiling context', async () => {
    const fetcher = vi.fn(); vi.stubGlobal('fetch', fetcher);
    vi.stubEnv('TR_PACKAGE_ROOT', '');
    vi.stubEnv('SEARXNG_URL', '');
    expect(await generateContext()).toContain('configuration unavailable');
    vi.stubEnv('SEARXNG_URL', 'https://search.example.test');
    expect(await generateContext(emptyBrainHost())).toContain('configured SearXNG');
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('distinguishes clean empty searches from engine failures and partial results', async () => {
    const config = validateConfig({ searxngUrl: 'https://search.example.test' });
    const fetcher = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ results: [] }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ results: [], unresponsive_engines: [['source', 'timeout']] }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ results: [{ title: 'actual', engine: 'source' }], unresponsive_engines: [['other', 'timeout']] }) });
    vi.stubGlobal('fetch', fetcher);
    await expect(searchSearXNG('test', { config })).resolves.toMatchObject({ ok: true, status: 'empty', results: [] });
    await expect(searchSearXNG('test', { config })).rejects.toThrow(/engines reported failures/);
    await expect(searchSearXNG('test', { config })).resolves.toMatchObject({ ok: true, status: 'degraded', count: 1 });
  });
  it('uses real configured engines and documented bang syntax rather than fictitious toggles', async () => {
    const config = validateConfig({ searxngUrl: 'https://search.example.test', engines: ['arxiv'] });
    const fetcher = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ engines: [{ name: 'arxiv', categories: ['science'], enabled: true }], categories: ['science'] }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ results: [] }) });
    vi.stubGlobal('fetch', fetcher);
    await searchSearXNG('actual query', { config });
    expect(new URL(fetcher.mock.calls[0][0]).pathname).toBe('/config');
    expect(new URL(fetcher.mock.calls[1][0]).searchParams.get('q')).toBe('!arxiv actual query');
    fetcher.mockResolvedValueOnce({ ok: true, json: async () => ({ engines: [] }) });
    await expect(searchSearXNG('actual query', { config })).rejects.toThrow(/unavailable/);
    expect(fetcher).toHaveBeenCalledTimes(3);
    await expect(configuredEngines(config, async () => ({ ok: true, json: async () => ({}) }))).rejects.toThrow(/Invalid/);
  });
  it('accepts real SearXNG engine names containing dots', async () => {
    // SearXNG names many engines after their host, e.g. media.ccc.de and pub.dev.
    // Rejecting those made configuredEngines throw on a healthy instance, which
    // broke every search whenever `engines` was non-empty.
    expect(validateConfig({ searxngUrl: 'https://search.example.test', engines: ['pub.dev'] }).engines).toEqual(['pub.dev']);
    const doc = {
      engines: [
        { name: 'duckduckgo', categories: ['general'], enabled: true },
        { name: 'media.ccc.de', categories: ['videos'], enabled: true },
        { name: 'crates.io', categories: ['it'], enabled: true },
        { name: 'pi-hole.community', categories: ['it'], enabled: false },
      ],
      categories: ['general', 'videos', 'it'],
    };
    const available = await configuredEngines({ ...validateConfig({ searxngUrl: 'https://search.example.test' }) }, async () => ({ ok: true, json: async () => doc }));
    expect(available.engines.map(row => row.name)).toContain('media.ccc.de');
    expect(available.engines).toHaveLength(4);
  });
  it('types config values from declared settings instead of coercing numeric-looking strings', () => {
    expect(coerceSetting('defaultLang', '123')).toBe('123');
    expect(coerceSetting('maxResults', '5')).toBe(5);
    expect(coerceSetting('autoSave', 'true')).toBe(true);
    expect(coerceSetting('includeSnippets', 'false')).toBe(false);
    expect(() => coerceSetting('autoSave', 'yes')).toThrow(/true or false/);
    expect(coerceSetting('categories', 'general, news ')).toEqual(['general', 'news']);
    expect(coerceSetting('engines', '')).toEqual([]);
  });
  it('rejects unknown config options and subcommands with a truthful structured error', async () => {
    const logs = [];
    const errors = [];
    const log = vi.spyOn(console, 'log').mockImplementation(text => logs.push(String(text)));
    const error = vi.spyOn(console, 'error').mockImplementation(text => errors.push(String(text)));
    try {
      await expect(runConfig(['node', 'total-recall', 'csearch', 'config', 'bogus', '--json'])).resolves.toMatchObject({ exitCode: 1 });
      expect(process.exitCode).toBe(1);
      const parsed = JSON.parse(logs.at(-1));
      expect(parsed).toMatchObject({ ok: false, status: 'error' });
      expect(parsed.error).toContain('Unknown config subcommand: bogus');
      logs.length = 0;
      process.exitCode = 0;
      // A flag-only config invocation defaults to `show`, never an unknown-subcommand error.
      await runConfig(['node', 'total-recall', 'csearch', 'config', '--json']).catch(() => {});
      for (const line of logs) expect(line).not.toContain('Unknown config subcommand');
      logs.length = 0;
      await expect(runConfig(['node', 'total-recall', 'csearch', 'config', 'show', 'extra'])).rejects.toThrow(/does not accept arguments/);
      await expect(runConfig(['node', 'total-recall', 'csearch', 'config', 'set', 'maxResults', '5', '--bogus'])).rejects.toThrow(/Unknown option/);
      logs.length = 0; errors.length = 0;
      const missing = await runConfig(['node', 'total-recall', 'csearch', 'config', 'set', 'maxResults', '--json']);
      expect(missing).toMatchObject({ exitCode: 1 });
      expect(JSON.parse(logs.at(-1))).toMatchObject({ ok: false, status: 'error' });
      expect(process.exitCode).toBe(1);
    } finally {
      log.mockRestore();
      error.mockRestore();
    }
  });
  it('does not repeat already-queried words in deep follow-up searches', () => {
    const keywords = extractKeywords(['x'.repeat(4) + ' machine learning machine learning', 'deep learning'], 5, ['learning']);
    expect(keywords).not.toContain('learning');
  });
  it('rejects extra positional arguments on config show', async () => {
    await expect(runConfig(['node', 'total-recall', 'csearch', 'config', 'show', 'extra', '--json'])).rejects.toThrow(/does not accept arguments/);
    await expect(runConfig(['node', 'total-recall', 'csearch', 'config', 'engines', 'extra', '--json'])).rejects.toThrow(/does not accept arguments/);
    await expect(runConfig(['node', 'total-recall', 'csearch', 'config', 'reset', 'extra'])).rejects.toThrow(/does not accept arguments/);
  });
});
