import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { validateConfig, configuredEngines, resolveSearchSettings } from './config.mjs';
import { searchSearXNG } from './cli.mjs';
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
  it('rejects selected engines that are disabled on the SearXNG instance', async () => {
    const config = validateConfig({ searxngUrl: 'https://search.example.test', engines: ['duckduckgo', 'bing'] });
    const fetcher = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        engines: [
          { name: 'duckduckgo', categories: ['general'], enabled: false },
          { name: 'bing', categories: ['general'], enabled: true },
        ],
        categories: ['general'],
      }),
    });
    vi.stubGlobal('fetch', fetcher);
    await expect(searchSearXNG('health', { config })).rejects.toThrow(/unavailable or disabled/);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('formats multi-word enabled engines with underscore bang syntax', async () => {
    const config = validateConfig({ searxngUrl: 'https://search.example.test', engines: ['bing', 'google cse', 'wikipedia'] });
    const fetcher = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          engines: [
            { name: 'bing', categories: ['general'], enabled: true },
            { name: 'google cse', categories: ['general'], enabled: true },
            { name: 'wikipedia', categories: ['general'], enabled: true },
            { name: 'duckduckgo', categories: ['general'], enabled: false },
          ],
          categories: ['general'],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ results: [{ title: 'Result', engine: 'bing' }], unresponsive_engines: [] }),
      });
    vi.stubGlobal('fetch', fetcher);
    const result = await searchSearXNG('health', { config });
    expect(result).toMatchObject({ ok: true, status: 'ok', count: 1, unresponsive: [] });
    expect(new URL(fetcher.mock.calls[1][0]).searchParams.get('q')).toBe('!bing !google_cse !wikipedia health');
  });
});
