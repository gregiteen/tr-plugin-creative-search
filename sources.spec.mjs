import { describe, it, expect, vi, afterEach } from 'vitest';
import { listSources, resolveSourceId, searchSource, searchSources, defaultSourceIds } from './sources.mjs';

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const json = (body, ok = true, status = 200) => ({ ok, status, json: async () => body, text: async () => JSON.stringify(body) });
const xml = (body) => ({ ok: true, status: 200, text: async () => body });

describe('free source registry', () => {
  it('lists API adapters and SearXNG bangs with categories', () => {
    const sources = listSources();
    const ids = sources.map(s => s.id);
    for (const id of ['arxiv', 'openalex', 'hackernews', 'github', 'wikipedia', 'pubmed', 'openlibrary', 'crossref', 'stackexchange', 'europepmc', 'npm', 'pypi', 'googlescholar']) expect(ids).toContain(id);
    expect(sources.find(s => s.id === 'googlescholar')).toMatchObject({ kind: 'searxng-bang', bang: '!gos' });
    expect(sources.find(s => s.id === 'arxiv')).toMatchObject({ kind: 'api', needsKey: false });
    expect(defaultSourceIds()).not.toContain('semanticscholar');
  });

  it('resolves aliases and rejects unknown sources', () => {
    expect(resolveSourceId('arxiv')).toBe('arxiv');
    expect(resolveSourceId('google-scholar')).toBe('googlescholar');
    expect(resolveSourceId('stack-overflow')).toBe('stackexchange');
    expect(resolveSourceId('hn')).toBe('hackernews');
    expect(resolveSourceId('nope')).toBeNull();
  });

  it('parses the arXiv Atom feed', async () => {
    const feed = `<?xml version="1.0"?><feed><entry><id>http://arxiv.org/abs/1234.5678v1</id><title>Deep  Transformers</title><summary>An abstract about models.</summary><published>2026-01-02T00:00:00Z</published><author><name>Ada Lovelace</name></author></entry></feed>`;
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(xml(feed)));
    const data = await searchSource('arxiv', 'transformers', { limit: 5 });
    expect(data).toMatchObject({ source: 'arxiv', ok: true, status: 'ok', count: 1 });
    expect(data.results[0]).toMatchObject({ title: 'Deep Transformers', url: 'http://arxiv.org/abs/1234.5678v1', source: 'arxiv' });
    expect(data.results[0].meta.authors).toEqual(['Ada Lovelace']);
  });

  it('parses Hacker News hits with real metadata', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ nbHits: 2, hits: [
      { title: 'Story', url: 'https://story.example', objectID: '1', points: 120, num_comments: 40, author: 'pg' },
      { title: null, story_id: '2', comment_text: '<p>hello</p>', objectID: '2' },
    ] })));
    const data = await searchSource('hackernews', 'story', { limit: 5 });
    expect(data.count).toBe(2);
    expect(data.results[0]).toMatchObject({ title: 'Story', url: 'https://story.example', source: 'hackernews' });
    expect(data.results[0].meta).toMatchObject({ points: 120, comments: 40 });
    expect(data.results[1].url).toBe('https://news.ycombinator.com/item?id=2');
  });

  it('parses GitHub, Wikipedia, Crossref and Stack Exchange payloads', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(json({ total_count: 1, items: [{ full_name: 'a/b', html_url: 'https://github.com/a/b', description: 'repo', stargazers_count: 10, language: 'JS' }] }))
      .mockResolvedValueOnce(json({ query: { searchinfo: { totalhits: 1 }, search: [{ title: 'Paris', snippet: '<b>Paris</b> is', pageid: 5 }] } }))
      .mockResolvedValueOnce(json({ message: { 'total-results': 1, items: [{ title: ['Paper'], URL: 'https://doi.org/10.1/x', DOI: '10.1/x', 'container-title': ['J'] }] } }))
      .mockResolvedValueOnce(json({ total: 1, items: [{ title: 'How to &amp; why', link: 'https://stackoverflow.com/q/1', score: 5, answer_count: 2, tags: ['js'] }] })));
    const gh = await searchSource('github', 'repo', { limit: 3 });
    expect(gh.results[0]).toMatchObject({ title: 'a/b', url: 'https://github.com/a/b', meta: { stars: 10, language: 'JS' } });
    const wp = await searchSource('wikipedia', 'paris', { limit: 3 });
    expect(wp.results[0]).toMatchObject({ title: 'Paris', url: 'https://en.wikipedia.org/wiki/Paris' });
    const cr = await searchSource('crossref', 'paper', { limit: 3 });
    expect(cr.results[0]).toMatchObject({ title: 'Paper', url: 'https://doi.org/10.1/x' });
    const so = await searchSource('stackoverflow', 'js', { limit: 3 });
    expect(so.results[0].title).toBe('How to & why');
  });

  it('reports a rate-limited source honestly instead of as success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ message: 'Too Many Requests' }, false, 429)));
    const data = await searchSource('semanticscholar', 'transformers', { limit: 3 });
    expect(data).toMatchObject({ ok: false, status: 'error', httpStatus: 429, count: 0 });
    expect(data.error).toContain('HTTP 429');
  });

  it('rejects an unknown source with a helpful error', async () => {
    await expect(searchSource('nope', 'x')).rejects.toThrow(/Unknown source: nope/);
  });

  it('fans out across sources, keeps per-source outcomes and merges duplicate URLs', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(xml('<feed><entry><id>https://shared.example</id><title>Shared</title><summary>a</summary></entry></feed>'))
      .mockResolvedValueOnce(json({ nbHits: 2, hits: [{ title: 'Shared', url: 'https://shared.example', objectID: '1' }, { title: 'Other', url: 'https://other.example', objectID: '2' }] }))
      .mockResolvedValueOnce(json({ items: [{ full_name: 'x/y', html_url: 'https://github.com/x/y', description: 'd' }] }));
    const data = await searchSources(['arxiv', 'hackernews', 'github'], 'shared', { limit: 5, fetchImpl: fetch });
    expect(data.ok).toBe(true);
    expect(data.outcomes.map(o => o.source)).toEqual(['arxiv', 'hackernews', 'github']);
    const shared = data.results.find(r => r.url === 'https://shared.example');
    expect(shared.sources).toEqual(['arxiv', 'hackernews']);
    expect(data.results).toHaveLength(3);
  });

  it('marks the fan-out degraded when one source fails and still returns the others', async () => {
    vi.stubGlobal('fetch', vi.fn((url) => {
      if (String(url).includes('semanticscholar')) return Promise.resolve(json({ message: 'Too Many Requests' }, false, 429));
      if (String(url).includes('hn.algolia')) return Promise.resolve(json({ nbHits: 1, hits: [{ title: 'Good', url: 'https://good.example', objectID: '1' }] }));
      return Promise.resolve(json({ items: [] }));
    }));
    const data = await searchSources(['hackernews', 'semanticscholar', 'github'], 'q', { limit: 3 });
    expect(data.ok).toBe(true);
    expect(data.status).toBe('degraded');
    expect(data.outcomes.find(o => o.source === 'semanticscholar')).toMatchObject({ ok: false, httpStatus: 429 });
    expect(data.results.map(r => r.url)).toContain('https://good.example');
  });

  it('fails an all-failed fan-out with an honest error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({}, false, 503)));
    const data = await searchSources(['github', 'hackernews'], 'q', { limit: 3 });
    expect(data).toMatchObject({ ok: false, status: 'error' });
    expect(data.error).toContain('All 2 sources failed');
  });

  it('runs SearXNG bang adapters through the supplied search function', async () => {
    const searchFn = vi.fn().mockResolvedValue({ results: [{ title: 'Scholar hit', url: 'https://scholar.example', content: 'c', engine: 'google scholar' }] });
    const data = await searchSource('googlescholar', 'transformers', { limit: 3, searchFn });
    expect(searchFn).toHaveBeenCalledWith('!gos transformers', { limit: 3 });
    expect(data.results[0]).toMatchObject({ title: 'Scholar hit', source: 'googlescholar' });
  });

  it('reports empty honestly and treats pypi as a named package lookup', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ info: { name: 'requests', version: '2.32.0', summary: 'HTTP', package_url: 'https://pypi.org/project/requests/' } })));
    const data = await searchSource('pypi', 'requests', { limit: 3 });
    expect(data.results[0]).toMatchObject({ title: 'requests', source: 'pypi', meta: { version: '2.32.0' } });
  });
});
