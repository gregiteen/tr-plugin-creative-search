/**
 * Creative Search — universal free-source adapters.
 *
 * Each adapter queries one public, key-free API (or a configured SearXNG bang)
 * and returns normalized { title, url, snippet, source, meta } results. Paid or
 * rate-limited sources fall back to SearXNG bangs or report an honest error.
 */

const stripTags = value => String(value ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const decode = value => String(value ?? '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

const UA = 'TotalRecall-CreativeSearch/2.2 (+https://github.com/gregiteen/tr-plugin-creative-search)';

async function getJson(url, fetchImpl, timeoutMs = 12000) {
  const res = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs), headers: { accept: 'application/json', 'user-agent': UA } });
  if (!res.ok) {
    const error = new Error(`HTTP ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return res.json();
}

async function getText(url, fetchImpl, timeoutMs = 12000) {
  const res = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs), headers: { 'user-agent': UA } });
  if (!res.ok) {
    const error = new Error(`HTTP ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return res.text();
}

const clamp = (value, min, max) => Math.min(Math.max(Number(value) || 0, min), max);

function xmlBlocks(text, tag) {
  return [...String(text).matchAll(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'g'))].map(match => match[1]);
}
function xmlValue(block, tag) {
  return decode(stripTags(block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`))?.[1] ?? ''));
}

/** Public key-free API adapters, each verified live from the configured instance host. */
export const API_ADAPTERS = {
  arxiv: {
    label: 'arXiv', categories: ['science', 'academic'], description: 'arXiv preprints (Atom API)',
    async search(query, { limit, fetchImpl }) {
      const xml = await getText(`http://export.arxiv.org/api/query?search_query=${encodeURIComponent(`all:${query}`)}&max_results=${clamp(limit, 1, 50)}`, fetchImpl);
      const entries = xmlBlocks(xml, 'entry').map(entry => ({
        title: xmlValue(entry, 'title'),
        url: xmlValue(entry, 'id'),
        snippet: xmlValue(entry, 'summary').slice(0, 300),
        source: 'arxiv',
        meta: { published: xmlValue(entry, 'published'), authors: xmlBlocks(entry, 'author').map(a => xmlValue(a, 'name')).filter(Boolean).slice(0, 5) },
      }));
      return { results: entries, total: entries.length };
    },
  },
  openalex: {
    label: 'OpenAlex', categories: ['science', 'academic'], description: 'OpenAlex scholarly works (no key, shared daily budget)',
    async search(query, { limit, fetchImpl }) {
      const data = await getJson(`https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=${clamp(limit, 1, 50)}&mailto=creative-search@local`, fetchImpl);
      const works = (data.results || []).map(work => ({
        title: work.display_name || work.title || 'Untitled',
        url: work.doi || work.id || '',
        snippet: stripTags(work.abstract_inverted_index ? Object.keys(work.abstract_inverted_index).slice(0, 60).join(' ') : `${work.publication_year || ''} ${work.primary_location?.source?.display_name || ''}`).trim(),
        source: 'openalex',
        meta: { year: work.publication_year, citedBy: work.cited_by_count, venue: work.primary_location?.source?.display_name },
      }));
      return { results: works, total: data.meta?.count ?? works.length };
    },
  },
  semanticscholar: {
    label: 'Semantic Scholar', categories: ['science', 'academic'], description: 'Semantic Scholar Graph API (rate-limited without a key; set SEMANTIC_SCHOLAR_API_KEY for higher limits)',
    async search(query, { limit, fetchImpl }) {
      const key = process.env.SEMANTIC_SCHOLAR_API_KEY;
      const data = await getJson(`https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&limit=${clamp(limit, 1, 50)}&fields=title,url,abstract,year,authors,venue`, fetchImpl, 15000);
      const papers = (data.data || []).map(paper => ({
        title: paper.title || 'Untitled', url: paper.url || '', snippet: (paper.abstract || '').slice(0, 300), source: 'semanticscholar',
        meta: { year: paper.year, venue: paper.venue, authors: (paper.authors || []).map(a => a.name).slice(0, 5) },
      }));
      return { results: papers, total: data.total ?? papers.length, keyed: Boolean(key) };
    },
  },
  hackernews: {
    label: 'Hacker News', categories: ['tech', 'news', 'community'], description: 'Hacker News search (Algolia API)',
    async search(query, { limit, fetchImpl }) {
      const data = await getJson(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&hitsPerPage=${clamp(limit, 1, 50)}`, fetchImpl);
      const hits = (data.hits || []).map(hit => ({
        title: hit.title || hit.story_title || `Comment on ${hit.story_id || 'HN'}`,
        url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
        snippet: stripTags(hit._highlightResult?.title?.value || hit.comment_text || '').slice(0, 300),
        source: 'hackernews',
        meta: { points: hit.points, comments: hit.num_comments, author: hit.author, created: hit.created_at },
      }));
      return { results: hits, total: data.nbHits ?? hits.length };
    },
  },
  github: {
    label: 'GitHub', categories: ['code', 'tech'], description: 'GitHub repository search (unauthenticated; rate-limited)',
    async search(query, { limit, fetchImpl }) {
      const data = await getJson(`https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=${clamp(limit, 1, 50)}`, fetchImpl);
      if (Array.isArray(data.errors)) throw new Error(data.errors.map(e => e.message || e.resource).join('; '));
      const repos = (data.items || []).map(repo => ({
        title: repo.full_name, url: repo.html_url, snippet: (repo.description || '').slice(0, 300), source: 'github',
        meta: { stars: repo.stargazers_count, language: repo.language, updated: repo.updated_at },
      }));
      return { results: repos, total: data.total_count ?? repos.length };
    },
  },
  wikipedia: {
    label: 'Wikipedia', categories: ['general', 'reference'], description: 'Wikipedia full-text search (MediaWiki API)',
    async search(query, { limit, fetchImpl }) {
      const data = await getJson(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&srlimit=${clamp(limit, 1, 50)}&origin=*`, fetchImpl);
      const hits = (data.query?.search || []).map(item => ({
        title: item.title, url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replaceAll(' ', '_'))}`,
        snippet: stripTags(item.snippet).slice(0, 300), source: 'wikipedia', meta: { pageid: item.pageid, size: item.size },
      }));
      return { results: hits, total: data.query?.searchinfo?.totalhits ?? hits.length };
    },
  },
  pubmed: {
    label: 'PubMed', categories: ['science', 'medical'], description: 'PubMed biomedical literature (NCBI E-utilities, no key)',
    async search(query, { limit, fetchImpl }) {
      const n = clamp(limit, 1, 50);
      const search = await getJson(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmode=json&retmax=${n}`, fetchImpl);
      const ids = search.esearchresult?.idlist || [];
      if (!ids.length) return { results: [], total: Number(search.esearchresult?.count || 0) };
      const summary = await getJson(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json`, fetchImpl);
      const results = ids.map(id => summary.result?.[id]).filter(Boolean).map(item => ({
        title: item.title || `PubMed ${item.uid}`, url: `https://pubmed.ncbi.nlm.nih.gov/${item.uid}/`,
        snippet: `${item.fulljournalname || item.source || ''} ${item.pubdate || ''}`.trim(), source: 'pubmed',
        meta: { authors: (item.authors || []).map(a => a.name).slice(0, 5), pubdate: item.pubdate, journal: item.fulljournalname || item.source },
      }));
      return { results, total: Number(search.esearchresult?.count || results.length) };
    },
  },
  openlibrary: {
    label: 'Open Library', categories: ['books', 'reference'], description: 'Open Library book search',
    async search(query, { limit, fetchImpl }) {
      const data = await getJson(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${clamp(limit, 1, 50)}`, fetchImpl);
      const books = (data.docs || []).map(doc => ({
        title: doc.title || 'Untitled', url: `https://openlibrary.org${doc.key || ''}`, snippet: (doc.author_name || []).join(', ').slice(0, 300),
        source: 'openlibrary', meta: { year: doc.first_publish_year, authors: (doc.author_name || []).slice(0, 5), editionCount: doc.edition_count },
      }));
      return { results: books, total: data.numFound ?? books.length };
    },
  },
  crossref: {
    label: 'Crossref', categories: ['science', 'academic'], description: 'Crossref DOI metadata (no key)',
    async search(query, { limit, fetchImpl }) {
      const data = await getJson(`https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=${clamp(limit, 1, 50)}&mailto=creative-search@local`, fetchImpl);
      const items = (data.message?.items || []).map(item => ({
        title: (item.title || ['Untitled'])[0], url: item.URL || (item.DOI ? `https://doi.org/${item.DOI}` : ''),
        snippet: (item['container-title'] || []).join(', ').slice(0, 300), source: 'crossref',
        meta: { doi: item.DOI, year: item.issued?.['date-parts']?.[0]?.[0], authors: (item.author || []).map(a => `${a.given || ''} ${a.family || ''}`.trim()).slice(0, 5) },
      }));
      return { results: items, total: data.message?.['total-results'] ?? items.length };
    },
  },
  stackexchange: {
    label: 'Stack Exchange', categories: ['qa', 'code'], description: 'Stack Overflow / Stack Exchange Q&A (API 2.3)',
    async search(query, { limit, fetchImpl, site = 'stackoverflow' }) {
      const data = await getJson(`https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&q=${encodeURIComponent(query)}&site=${encodeURIComponent(site)}&pagesize=${clamp(limit, 1, 50)}&filter=default`, fetchImpl);
      const items = (data.items || []).map(item => ({
        title: decode(item.title), url: item.link, snippet: (item.tags || []).join(', '), source: 'stackexchange',
        meta: { score: item.score, answers: item.answer_count, accepted: item.is_answered, tags: item.tags },
      }));
      return { results: items, total: data.total ?? items.length, quota: data.quota_remaining };
    },
  },
  europepmc: {
    label: 'Europe PMC', categories: ['science', 'medical'], description: 'Europe PMC life-science literature (no key)',
    async search(query, { limit, fetchImpl }) {
      const data = await getJson(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(query)}&format=json&pageSize=${clamp(limit, 1, 50)}&resultType=core`, fetchImpl);
      const items = (data.resultList?.result || []).map(item => ({
        title: item.title || 'Untitled', url: item.pmid ? `https://europepmc.org/article/MED/${item.pmid}` : `https://europepmc.org/article/${item.source}/${item.id}`,
        snippet: stripTags(item.abstractText || '').slice(0, 300), source: 'europepmc',
        meta: { authors: item.authorString, year: item.pubYear, journal: item.journalTitle, pmid: item.pmid, doi: item.doi },
      }));
      return { results: items, total: data.hitCount ?? items.length };
    },
  },
  npm: {
    label: 'npm', categories: ['packages', 'code'], description: 'npm registry package search',
    async search(query, { limit, fetchImpl }) {
      const data = await getJson(`https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(query)}&size=${clamp(limit, 1, 50)}`, fetchImpl);
      const packages = (data.objects || []).map(obj => ({
        title: obj.package?.name || 'package', url: obj.package?.links?.npm || `https://www.npmjs.com/package/${obj.package?.name || ''}`,
        snippet: (obj.package?.description || '').slice(0, 300), source: 'npm', meta: { version: obj.package?.version, date: obj.package?.date },
      }));
      return { results: packages, total: data.total ?? packages.length };
    },
  },
  pypi: {
    label: 'PyPI', categories: ['packages', 'code'], description: 'PyPI package lookup by exact package name',
    async search(query, { fetchImpl }) {
      const name = String(query).trim().split(/\s+/)[0];
      const data = await getJson(`https://pypi.org/pypi/${encodeURIComponent(name)}/json`, fetchImpl);
      const info = data.info || {};
      return { results: [{ title: info.name || name, url: info.package_url || `https://pypi.org/project/${name}/`, snippet: (info.summary || '').slice(0, 300), source: 'pypi', meta: { version: info.version, requires: info.requires_python } }], total: 1 };
    },
  },
};

/**
 * Paid providers, keyed from Auth (never from a hardcoded settings value).
 * The key is read from the auth plugin's secrets store (owner helper), env is
 * only a fallback for a standalone run. A missing key is reported as an honest
 * "unavailable" error, never silently skipped.
 */
async function loadAuthKey(...names) {
  for (const name of names) {
    if (process.env[name]) return process.env[name];
  }
  try {
    const host = process.env.TR_PACKAGE_ROOT;
    const runtime = host
      ? await import(new URL(`file://${host}/src/core/plugin-runtime.mjs`).href)
      : await import('total-recall-brain/src/core/plugin-runtime.mjs');
    const store = await runtime.loadPluginModule('auth', 'secrets-store');
    const { hostSecretsBrainDir } = await runtime.loadPluginModule('auth', 'host-secrets-store');
    const brain = hostSecretsBrainDir();
    for (const name of names) {
      const result = await store.getSecret(brain, name, { actor: 'creative-search-plugin', action: 'use' });
      if (result?.found && typeof result.value === 'string' && result.value.trim()) return result.value.trim();
    }
  } catch { /* Auth unavailable: honest error below */ }
  return null;
}

export const PAID_ADAPTERS = {
  brave: {
    label: 'Brave Search', categories: ['general', 'web', 'tech'], description: 'Brave Search API (paid; key from Auth BRAVE_SEARCH_API_KEY)', keys: ['BRAVE_SEARCH_API_KEY', 'brave_api_key'],
    async search(query, { limit = 10, fetchImpl = fetch } = {}) {
      const key = await loadAuthKey(...this.keys);
      if (!key) throw new Error('Brave Search key not in Auth (BRAVE_SEARCH_API_KEY)');
      const res = await fetchImpl(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=${Math.min(limit, 20)}`, {
        signal: AbortSignal.timeout(12000), headers: { accept: 'application/json', 'X-Subscription-Token': key, 'user-agent': UA },
      });
      if (!res.ok) { const error = new Error(`HTTP ${res.status}`); error.status = res.status; throw error; }
      const data = await res.json();
      const results = (data.web?.results || []).slice(0, limit).map(r => ({ title: r.title || 'Untitled', url: r.url || '', snippet: stripTags(r.description || '').slice(0, 300), source: 'brave', meta: { age: r.age, site: r.meta_url?.hostname } }));
      return { results, total: results.length };
    },
  },
  exa: {
    label: 'Exa Search', categories: ['general', 'web', 'tech'], description: 'Exa Search API (paid; key from Auth exa_api_key)', keys: ['exa_api_key', 'EXA_API_KEY'],
    async search(query, { limit = 10, fetchImpl = fetch } = {}) {
      const key = await loadAuthKey(...this.keys);
      if (!key) throw new Error('Exa key not in Auth (exa_api_key)');
      const res = await fetchImpl('https://api.exa.ai/search', {
        method: 'POST', signal: AbortSignal.timeout(15000),
        headers: { 'content-type': 'application/json', 'x-api-key': key, 'user-agent': UA },
        body: JSON.stringify({ query, numResults: Math.min(limit, 20), type: 'auto' }),
      });
      if (!res.ok) { const error = new Error(`HTTP ${res.status}`); error.status = res.status; throw error; }
      const data = await res.json();
      const results = (data.results || []).slice(0, limit).map(r => ({ title: r.title || 'Untitled', url: r.url || '', snippet: stripTags(r.text || r.highlights?.join(' ') || '').slice(0, 300), source: 'exa', meta: { publishedDate: r.publishedDate, author: r.author } }));
      return { results, total: results.length };
    },
  },
  tavily: {
    label: 'Tavily Search', categories: ['general', 'web', 'tech'], description: 'Tavily Search API (paid; key from Auth tavily_api_key)', keys: ['tavily_api_key', 'TAVILY_API_KEY'],
    async search(query, { limit = 10, fetchImpl = fetch } = {}) {
      const key = await loadAuthKey(...this.keys);
      if (!key) throw new Error('Tavily key not in Auth (tavily_api_key)');
      const res = await fetchImpl('https://api.tavily.com/search', {
        method: 'POST', signal: AbortSignal.timeout(15000),
        headers: { 'content-type': 'application/json', 'user-agent': UA },
        body: JSON.stringify({ api_key: key, query, max_results: Math.min(limit, 20), include_answer: false }),
      });
      if (!res.ok) { const error = new Error(`HTTP ${res.status}`); error.status = res.status; throw error; }
      const data = await res.json();
      const results = (data.results || []).slice(0, limit).map(r => ({ title: r.title || 'Untitled', url: r.url || '', snippet: stripTags(r.content || '').slice(0, 300), source: 'tavily', meta: { score: r.score } }));
      return { results, total: results.length };
    },
  },
};

/** SearXNG engine bangs for sources that have no free JSON API of their own. */
export const BANG_ADAPTERS = {
  googlescholar: { label: 'Google Scholar', categories: ['science', 'academic'], bang: '!gos', description: 'Google Scholar via the SearXNG instance' },
  pypi_bang: { label: 'PyPI (SearXNG)', categories: ['packages', 'code'], bang: '!pypi', description: 'PyPI via the SearXNG instance' },
  npm_bang: { label: 'npm (SearXNG)', categories: ['packages', 'code'], bang: '!npm', description: 'npm via the SearXNG instance' },
  crates: { label: 'crates.io', categories: ['packages', 'code'], bang: '!crates', description: 'crates.io via the SearXNG instance' },
  dockerhub: { label: 'Docker Hub', categories: ['packages', 'code'], bang: '!dh', description: 'Docker Hub via the SearXNG instance' },
  goodreads: { label: 'Goodreads', categories: ['books', 'reference'], bang: '!good', description: 'Goodreads via the SearXNG instance' },
  reddit: { label: 'Reddit', categories: ['community'], bang: '!reddit', description: 'Reddit via the SearXNG instance' },
};

const BANG_ALIASES = { 'google-scholar': 'googlescholar', 'semantic-scholar': 'semanticscholar', 'stack-overflow': 'stackexchange', stackoverflow: 'stackexchange', hn: 'hackernews', 'open-library': 'openlibrary', docker: 'dockerhub' };

export function resolveSourceId(name) {
  const key = String(name || '').toLowerCase().replace(/\s+/g, '');
  if (API_ADAPTERS[name] || PAID_ADAPTERS[name] || BANG_ADAPTERS[name]) return name;
  if (BANG_ALIASES[key] && (API_ADAPTERS[BANG_ALIASES[key]] || BANG_ADAPTERS[BANG_ALIASES[key]])) return BANG_ALIASES[key];
  if (API_ADAPTERS[key]) return key;
  if (PAID_ADAPTERS[key]) return key;
  if (BANG_ADAPTERS[key]) return key;
  return null;
}

export function listSources() {
  const api = Object.entries(API_ADAPTERS).map(([id, s]) => ({ id, label: s.label, categories: s.categories, description: s.description, kind: 'api', needsKey: false }));
  const paid = Object.entries(PAID_ADAPTERS).map(([id, s]) => ({ id, label: s.label, categories: s.categories, description: s.description, kind: 'paid-api', needsKey: true }));
  const bang = Object.entries(BANG_ADAPTERS).map(([id, s]) => ({ id, label: s.label, categories: s.categories, description: s.description, kind: 'searxng-bang', bang: s.bang }));
  return [...api, ...paid, ...bang];
}

export const QUICK_SOURCE_IDS = ['brave', 'github', 'npm', 'stackexchange'];

export function defaultSourceIds(category) {
  const all = listSources();
  if (category) return all.filter(s => s.categories.includes(category)).map(s => s.id);
  // General-web first (Brave, Auth-keyed), then the strongest key-free sources. Fast and relevant
  // without fanning out to 13 slow endpoints for a simple query.
  return ['brave', 'github', 'npm', 'stackexchange', 'wikipedia', 'hackernews', 'arxiv', 'crossref'];
}

/**
 * Run one named source. Returns a normalized envelope; a source error is a
 * worst-case `ok:false, status:'error'` result reported per source, never hidden.
 */
export async function searchSource(id, query, { limit = 10, fetchImpl = fetch, searchFn, timeoutMs = 0 } = {}) {
  const source = resolveSourceId(id);
  if (!source) throw Object.assign(new Error(`Unknown source: ${id}. Run total-recall csearch sources to list sources.`), { unknownSource: true });
  const started = Date.now();
  const withTimeout = (promise) => timeoutMs > 0
    ? Promise.race([promise, new Promise((_, reject) => { const t = setTimeout(() => reject(Object.assign(new Error(`timed out after ${timeoutMs}ms`), { timeout: true })), timeoutMs); t.unref?.(); const done = () => clearTimeout(t); promise.then(done, done); })])
    : promise;
  try {
    if (API_ADAPTERS[source] || PAID_ADAPTERS[source]) {
      const adapter = API_ADAPTERS[source] || PAID_ADAPTERS[source];
      const data = await withTimeout(adapter.search(query, { limit, fetchImpl }));
      const results = (data.results || []).slice(0, limit);
      return { source, label: adapter.label, ok: true, status: results.length ? 'ok' : 'empty', count: results.length, total: data.total ?? results.length, results, ms: Date.now() - started };
    }
    if (!searchFn) throw new Error('SearXNG host not available for bang sources');
    const bang = BANG_ADAPTERS[source];
    const data = await withTimeout(searchFn(`${bang.bang} ${query}`, { limit }));
    const results = (data.results || []).map(result => ({ title: result.title || 'Untitled', url: result.url || '', snippet: typeof result.content === 'string' ? result.content.slice(0, 300) : '', source, meta: { engine: result.engine } })).slice(0, limit);
    return { source, label: bang.label, ok: true, status: results.length ? 'ok' : 'empty', count: results.length, total: results.length, results, ms: Date.now() - started };
  } catch (error) {
    return { source, label: (API_ADAPTERS[source] || PAID_ADAPTERS[source] || BANG_ADAPTERS[source]).label, ok: false, status: 'error', error: error.message, httpStatus: error.status, count: 0, results: [], ms: Date.now() - started };
  }
}

/**
 * Fan out one query across several sources. Each source outcome is preserved;
 * duplicate URLs are merged so a shared result appears once with all sources.
 */
export async function searchSources(ids, query, options = {}) {
  const sources = (ids?.length ? ids : defaultSourceIds()).map(resolveSourceId).filter(Boolean);
  if (!sources.length) throw new Error('No known sources selected. Run total-recall csearch sources to list sources.');
  const started = Date.now();
  const outcomes = await Promise.all(sources.map(id => searchSource(id, query, { timeoutMs: 8000, ...options })));
  const seen = new Map();
  for (const outcome of outcomes) {
    for (const result of outcome.results || []) {
      const key = result.url || `${outcome.source}:${result.title}`;
      if (seen.has(key)) { const existing = seen.get(key); existing.sources = [...new Set([...(existing.sources || [existing.source]), outcome.source])]; continue; }
      seen.set(key, { ...result, sources: [outcome.source] });
    }
  }
  // Normalize for agent synthesis: decode HTML entities in text fields and attach a stable rank
  // (source order + score) so the calling model can cite [S1].. without re-parsing.
  const clean = (value) => typeof value === 'string' ? decode(value) : value;
  const ranked = [...seen.values()].map((result, index) => ({
    ...result,
    title: clean(result.title), snippet: clean(result.snippet),
    rank: index + 1,
  }));
  const results = ranked.slice(0, options.limit ? Math.max(options.limit * 2, 25) : 50);
  const failed = outcomes.filter(outcome => !outcome.ok);
  const ok = outcomes.some(outcome => outcome.ok);
  return {
    ok,
    status: !ok ? 'error' : failed.length || outcomes.some(outcome => outcome.status === 'degraded') ? (results.length ? 'degraded' : 'error') : results.length ? 'ok' : 'empty',
    query, sources, results, count: results.length, outcomes,
    ...(!ok ? { error: `All ${outcomes.length} sources failed` } : {}),
    ms: Date.now() - started,
  };
}
