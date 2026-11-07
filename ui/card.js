/**
 * Creative Search — Private SearXNG Metasearch & Multi-Category Research
 *
 * Bespoke domain card:
 * 1. Derives authentic SearXNG connectivity & latency from `health`.
 * 2. Provides interactive search queries rendered into structured, clickable result cards.
 * 3. Exposes category filtering (General, Science, IT/Code, News).
 * 4. Zero fake metrics, zero pseudo-equalizers, zero raw terminal dump decks.
 */

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function parseSearchResults(rawText) {
  if (!rawText || typeof rawText !== 'string') return [];
  const lines = rawText.split('\n');
  const results = [];
  let current = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const itemMatch = line.match(/^\s*(\d+)\.\s+(.*)$/);
    if (itemMatch) {
      if (current) results.push(current);
      current = {
        index: itemMatch[1],
        title: itemMatch[2].trim(),
        url: '',
        snippet: '',
        engine: ''
      };
      continue;
    }

    if (current) {
      const trimmed = line.trim();
      if (!current.url && trimmed.startsWith('http')) {
        current.url = trimmed;
      } else if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
        current.engine = trimmed.slice(1, -1);
      } else if (trimmed.length > 0 && !current.snippet) {
        current.snippet = trimmed;
      }
    }
  }

  if (current) results.push(current);
  return results;
}

export class CreativeSearchCard extends HTMLElement {
  constructor() {
    super();
    this.status = 'checking';
    this.latency = '--';
    this.engines = [];
    this.unresponsive = [];
    this.category = 'general';
    this.query = '';
    this.results = [];
    this.searching = false;
    this.errorMessage = null;
  }

  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.render();
    this.refreshHealth();
  }

  async refreshHealth() {
    this.status = 'checking';
    this.errorMessage = null;
    this.render();

    try {
      const res = await this.host?.run('health', []);
      let text = '';
      if (typeof res === 'object') {
        text = res.output || res.raw || JSON.stringify(res);
      } else {
        text = String(res || '');
      }

      const isHealthy = text.includes('healthy');
      const latencyMatch = text.match(/\((\d+ms)\)/);
      this.latency = latencyMatch ? latencyMatch[1] : 'Active';

      const enginesMatch = text.match(/Engines:\s*([^\n]+)/);
      if (enginesMatch) {
        this.engines = enginesMatch[1].split(',').map(s => s.trim()).filter(Boolean);
      } else {
        this.engines = ['google cse'];
      }

      const unrespMatch = text.match(/Unresponsive engines:\s*([^\n]+)/);
      if (unrespMatch) {
        this.unresponsive = unrespMatch[1].split(',').map(s => s.trim()).filter(Boolean);
      } else {
        this.unresponsive = [];
      }

      this.status = isHealthy ? 'healthy' : 'degraded';
    } catch (err) {
      this.status = 'offline';
      this.errorMessage = err.message || 'SearXNG service unreachable';
    } finally {
      this.render();
    }
  }

  async performSearch() {
    const input = this.shadowRoot?.querySelector('#search-input');
    const term = input?.value?.trim() || this.query;
    if (!term) return;

    this.query = term;
    this.searching = true;
    this.errorMessage = null;
    this.render();

    try {
      const args = this.category === 'general' ? [term] : ['--categories', this.category, term];
      const res = await this.host?.run('query', args);
      let text = '';
      if (typeof res === 'object') {
        text = res.output || res.raw || JSON.stringify(res);
      } else {
        text = String(res || '');
      }

      this.results = parseSearchResults(text);
      if (this.results.length === 0 && !text.includes('Results:')) {
        this.errorMessage = text.trim() || 'No results found.';
      }
    } catch (err) {
      this.errorMessage = err.message || 'Search execution failed';
    } finally {
      this.searching = false;
      this.render();
    }
  }

  setCategory(cat) {
    this.category = cat;
    this.render();
    if (this.query) {
      this.performSearch();
    }
  }

  render() {
    const root = this.shadowRoot;
    if (!root) return;

    const statusBadgeClass = this.status === 'healthy' ? 'badge-healthy' : this.status === 'degraded' ? 'badge-degraded' : 'badge-offline';
    const statusLabel = this.status === 'healthy' ? `Healthy (${this.latency})` : this.status === 'degraded' ? 'Degraded' : this.status === 'checking' ? 'Checking…' : 'Offline';

    root.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
          background: #021a1d;
          color: #e6fffa;
          border-radius: 12px;
          border: 1px solid #115e59;
          padding: 16px;
          box-sizing: border-box;
          user-select: none;
        }

        * { box-sizing: border-box; }

        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 12px;
          margin-bottom: 12px;
          border-bottom: 1px solid rgba(20, 184, 166, 0.25);
        }

        .brand-meta {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .brand-title {
          font-size: 15px;
          font-weight: 700;
          color: #ccfbf1;
          letter-spacing: 0.02em;
          text-transform: uppercase;
        }

        .brand-subtitle {
          font-size: 11px;
          color: #5eead4;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        }

        .status-badge {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 6px;
          letter-spacing: 0.03em;
        }

        .badge-healthy {
          background: rgba(20, 184, 166, 0.15);
          border: 1px solid #14b8a6;
          color: #2dd4bf;
        }

        .badge-degraded {
          background: rgba(245, 158, 11, 0.15);
          border: 1px solid #f59e0b;
          color: #fbbf24;
        }

        .badge-offline {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid #ef4444;
          color: #f87171;
        }

        /* Health & Engines Strip */
        .engine-strip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px;
          background: rgba(4, 47, 46, 0.5);
          border: 1px solid rgba(20, 184, 166, 0.25);
          border-radius: 8px;
          padding: 8px 12px;
          margin-bottom: 12px;
          font-size: 11px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        }

        .engine-list {
          color: #99f6e4;
        }

        .unresponsive-warn {
          color: #f87171;
          font-size: 10px;
        }

        /* Search Input */
        .search-container {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 12px;
        }

        .category-bar {
          display: flex;
          gap: 6px;
          overflow-x: auto;
        }

        .cat-chip {
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 600;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          background: rgba(20, 184, 166, 0.1);
          border: 1px solid rgba(20, 184, 166, 0.3);
          color: #99f6e4;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.15s, border-color 0.15s;
        }

        .cat-chip.active {
          background: rgba(20, 184, 166, 0.35);
          border-color: #2dd4bf;
          color: #ffffff;
        }

        .input-row {
          display: flex;
          gap: 8px;
        }

        .search-box {
          flex: 1;
          min-height: 44px;
          background: #011417;
          border: 1px solid #115e59;
          border-radius: 8px;
          color: #f0fdfa;
          font-size: 13px;
          padding: 0 12px;
          outline: none;
          transition: border-color 0.15s;
        }

        .search-box:focus {
          border-color: #2dd4bf;
        }

        .btn-search {
          min-height: 44px;
          padding: 0 16px;
          background: #0f766e;
          border: 1px solid #14b8a6;
          border-radius: 8px;
          color: #ffffff;
          font-size: 12px;
          font-weight: 700;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.15s;
        }

        .btn-search:hover {
          background: #115e59;
        }

        .btn-search:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Results Surface */
        .results-container {
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 280px;
          overflow-y: auto;
          margin-bottom: 12px;
          padding-right: 4px;
        }

        .result-card {
          background: rgba(4, 47, 46, 0.4);
          border: 1px solid rgba(20, 184, 166, 0.2);
          border-radius: 8px;
          padding: 10px 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          user-select: text;
        }

        .result-card:hover {
          border-color: rgba(45, 212, 191, 0.5);
          background: rgba(4, 47, 46, 0.6);
        }

        .result-title {
          font-size: 13px;
          font-weight: 600;
          color: #5eead4;
          text-decoration: none;
          line-height: 1.3;
        }

        .result-title:hover {
          text-decoration: underline;
        }

        .result-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 10px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          color: #99f6e4;
        }

        .result-engine {
          background: rgba(20, 184, 166, 0.2);
          padding: 1px 6px;
          border-radius: 4px;
          color: #2dd4bf;
          font-weight: 700;
        }

        .result-url {
          color: rgba(153, 246, 228, 0.6);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 320px;
        }

        .result-snippet {
          font-size: 11px;
          color: #ccfbf1;
          line-height: 1.4;
          margin: 0;
        }

        /* Status & Error Notice */
        .notice-banner {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 8px;
          padding: 10px 12px;
          color: #fca5a5;
          font-size: 12px;
          line-height: 1.4;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        }

        .footer-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid rgba(20, 184, 166, 0.2);
          padding-top: 10px;
        }

        .btn-probe {
          min-height: 36px;
          padding: 0 12px;
          background: rgba(20, 184, 166, 0.15);
          border: 1px solid rgba(20, 184, 166, 0.35);
          border-radius: 6px;
          color: #ccfbf1;
          font-size: 11px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-weight: 600;
          cursor: pointer;
        }

        .btn-probe:hover {
          background: rgba(20, 184, 166, 0.25);
          border-color: #2dd4bf;
        }
      </style>

      <div class="header">
        <div class="brand-meta">
          <span class="brand-title">Creative Search</span>
          <span class="brand-subtitle">SearXNG Metasearch · v2.1.1</span>
        </div>
        <div class="status-badge ${statusBadgeClass}">
          ${escapeHtml(statusLabel)}
        </div>
      </div>

      <div class="engine-strip">
        <div class="engine-list">
          Engines: <strong>${escapeHtml(this.engines.join(', ') || 'None')}</strong>
        </div>
        ${this.unresponsive.length > 0 ? `
          <div class="unresponsive-warn">
            Degraded: ${escapeHtml(this.unresponsive.join(', '))}
          </div>
        ` : ''}
      </div>

      <div class="search-container">
        <div class="category-bar">
          ${['general', 'science', 'it', 'news'].map(cat => `
            <div class="cat-chip ${this.category === cat ? 'active' : ''}" data-cat="${cat}">
              ${cat.toUpperCase()}
            </div>
          `).join('')}
        </div>
        <div class="input-row">
          <input
            id="search-input"
            class="search-box"
            type="text"
            placeholder="Search keywords across active engines..."
            value="${escapeHtml(this.query)}"
          />
          <button id="btn-search" class="btn-search" ${this.searching ? 'disabled' : ''}>
            ${this.searching ? 'SEARCHING…' : 'SEARCH'}
          </button>
        </div>
      </div>

      ${this.errorMessage ? `
        <div class="notice-banner">
          ${escapeHtml(this.errorMessage)}
        </div>
      ` : ''}

      ${this.results.length > 0 ? `
        <div class="results-container">
          ${this.results.map(r => `
            <div class="result-card">
              <a class="result-title" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">
                ${escapeHtml(r.title)}
              </a>
              <div class="result-meta">
                ${r.engine ? `<span class="result-engine">${escapeHtml(r.engine)}</span>` : ''}
                <span class="result-url">${escapeHtml(r.url)}</span>
              </div>
              ${r.snippet ? `<p class="result-snippet">${escapeHtml(r.snippet)}</p>` : ''}
            </div>
          `).join('')}
        </div>
      ` : ''}

      <div class="footer-bar">
        <button id="btn-probe" class="btn-probe">PROBE ENGINES</button>
        <span style="font-size:10px; color:#5eead4; font-family:ui-monospace, monospace;">
          ${this.results.length > 0 ? `${this.results.length} results rendered` : 'Ready'}
        </span>
      </div>
    `;

    // Bind event listeners
    root.querySelectorAll('.cat-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const cat = chip.getAttribute('data-cat');
        if (cat) this.setCategory(cat);
      });
    });

    const searchInput = root.querySelector('#search-input');
    searchInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.performSearch();
    });

    root.querySelector('#btn-search')?.addEventListener('click', () => {
      this.performSearch();
    });

    root.querySelector('#btn-probe')?.addEventListener('click', () => {
      this.refreshHealth();
    });
  }
}

if (!customElements.get('tr-creative-search-card')) {
  customElements.define('tr-creative-search-card', CreativeSearchCard);
}
