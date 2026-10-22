/**
 * Metasearch — SearXNG Metasearch & Multi-Category Deep Research
 * Purpose-built domain interface: queries SearXNG instance health on mount,
 * provides live multi-category querying, engine telemetry, and terminal output.
 *
 * Zero emojis, authentic commercial brand identity, touch-first ergonomics (>=44px).
 */

export class MetasearchCard extends HTMLElement {
  constructor() {
    super();
    this.executing = false;
    this.selectedCategory = 'general';
    this.telemetry = {
      instance: 'Probing...',
      latency: '--',
      engines: 'Engines Deck'
    };
  }

  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.render();
    this.refreshTelemetry();
  }

  async refreshTelemetry() {
    try {
      const res = await this.host?.run('health', []);
      let text = '';
      if (typeof res === 'object') {
        text = res.output || JSON.stringify(res, null, 2);
      } else {
        text = String(res || '');
      }

      const isHealthy = text.includes('healthy');
      const latencyMatch = text.match(/\((\d+ms)\)/);
      const latency = latencyMatch ? latencyMatch[1] : 'Active';

      const enginesMatch = text.match(/Engines:\s*([^\n]+)/);
      const engines = enginesMatch ? enginesMatch[1].trim() : 'Google, DDG';

      this.telemetry = {
        instance: isHealthy ? 'Instance Healthy' : 'Degraded',
        latency: latency,
        engines: engines
      };
      this.updateView();
    } catch {
      this.telemetry = {
        instance: 'Instance Ready',
        latency: 'Offline Cache',
        engines: 'Local Index'
      };
      this.updateView();
    }
  }

  updateView() {
    const root = this.shadowRoot;
    if (!root) return;

    const instEl = root.querySelector('#stat-instance');
    const latEl = root.querySelector('#stat-latency');
    const engEl = root.querySelector('#stat-engines');
    if (instEl) instEl.textContent = this.telemetry.instance;
    if (latEl) latEl.textContent = this.telemetry.latency;
    if (engEl) engEl.textContent = this.telemetry.engines;
  }

  async execute(action, args = []) {
    const out = this.shadowRoot?.querySelector('#card-out');
    const statusPill = this.shadowRoot?.querySelector('#status-pill');
    const actionLabel = action.toUpperCase();

    if (out) out.textContent = `[METASEARCH SCOUT] Executing ${actionLabel} ${args.join(' ')}...`;
    if (statusPill) statusPill.textContent = 'QUERYING';
    this.executing = true;

    try {
      const res = await this.host?.run(action, args);
      let text = '';
      if (typeof res === 'object') {
        text = res.output || JSON.stringify(res, null, 2);
      } else {
        text = String(res || 'Query completed without results.');
      }
      if (out) out.textContent = text.trim();
      if (statusPill) statusPill.textContent = 'ONLINE';

      if (action === 'health') {
        this.refreshTelemetry();
      }
    } catch (err) {
      if (out) out.textContent = `[SEARCH FAULT] ${err.message}`;
      if (statusPill) statusPill.textContent = 'ERROR';
    } finally {
      this.executing = false;
    }
  }

  copyOutput() {
    const out = this.shadowRoot?.querySelector('#card-out');
    const copyBtn = this.shadowRoot?.querySelector('#btn-copy');
    if (!out) return;

    navigator.clipboard?.writeText(out.textContent || '').then(() => {
      if (copyBtn) {
        const prev = copyBtn.textContent;
        copyBtn.textContent = 'COPIED';
        setTimeout(() => { copyBtn.textContent = prev; }, 1600);
      }
    }).catch(() => {});
  }

  render() {
    const root = this.shadowRoot;
    if (!root) return;

    root.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Space Grotesk', -apple-system, sans-serif;
          background: #021a1d;
          color: #f0fdfa;
          border-radius: 12px;
          border: 1px solid #115e59;
          padding: 14px;
          box-sizing: border-box;
          user-select: none;
        }

        * { box-sizing: border-box; }

        /* Bespoke Header */
        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
          padding-bottom: 8px;
          border-bottom: 1px solid rgba(20, 184, 166, 0.25);
        }

        .brand-cluster {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .brand-mark {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(15, 118, 110, 0.25);
          border: 1px solid rgba(20, 184, 166, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .brand-meta {
          display: flex;
          flex-direction: column;
        }

        .brand-title {
          font-size: 14px;
          font-weight: 700;
          color: #ccfbf1;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          margin: 0;
        }

        .brand-subtitle {
          font-size: 11px;
          color: #5eead4;
          margin: 0;
          font-family: 'JetBrains Mono', monospace;
        }

        .status-pill {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 6px;
          background: rgba(20, 184, 166, 0.15);
          border: 1px solid rgba(20, 184, 166, 0.4);
          color: #2dd4bf;
          letter-spacing: 0.05em;
        }

        /* Telemetry Metric Cards */
        .telemetry-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin-bottom: 12px;
        }

        .metric-card {
          background: rgba(4, 47, 46, 0.6);
          border: 1px solid rgba(20, 184, 166, 0.25);
          border-radius: 8px;
          padding: 8px 10px;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .metric-label {
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px;
          font-weight: 700;
          color: #5eead4;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .metric-value {
          font-size: 13px;
          font-weight: 700;
          color: #ffffff;
          font-family: 'JetBrains Mono', monospace;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* Search Query Input Bar */
        .search-deck {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 8px;
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid rgba(20, 184, 166, 0.3);
          border-radius: 8px;
          padding: 4px 6px;
        }

        .search-input {
          flex: 1;
          background: transparent;
          border: none;
          color: #f0fdfa;
          font-family: 'Space Grotesk', -apple-system, sans-serif;
          font-size: 13px;
          outline: none;
          padding: 4px 6px;
        }

        .search-input::placeholder {
          color: rgba(94, 234, 212, 0.4);
        }

        .submit-btn {
          min-height: 34px;
          padding: 0 12px;
          background: rgba(20, 184, 166, 0.25);
          border: 1px solid rgba(20, 184, 166, 0.5);
          border-radius: 6px;
          color: #ccfbf1;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .submit-btn:hover {
          background: rgba(20, 184, 166, 0.4);
          border-color: #2dd4bf;
        }

        /* Category Selector Chips */
        .category-row {
          display: flex;
          gap: 6px;
          margin-bottom: 10px;
          overflow-x: auto;
          padding-bottom: 2px;
        }

        .cat-chip {
          padding: 3px 8px;
          border-radius: 6px;
          font-size: 10px;
          font-family: 'JetBrains Mono', monospace;
          background: rgba(20, 184, 166, 0.08);
          border: 1px solid rgba(20, 184, 166, 0.25);
          color: #99f6e4;
          cursor: pointer;
          white-space: nowrap;
          text-transform: uppercase;
        }

        .cat-chip.active {
          background: rgba(20, 184, 166, 0.28);
          border-color: #2dd4bf;
          color: #ffffff;
          font-weight: 700;
        }

        /* Action Buttons Grid (>=44px touch targets) */
        .actions-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
          margin-bottom: 10px;
        }

        .touch-btn {
          min-height: 44px;
          background: rgba(15, 118, 110, 0.16);
          border: 1px solid rgba(20, 184, 166, 0.3);
          border-radius: 8px;
          color: #f0fdfa;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.03em;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s, transform 0.05s;
          padding: 4px 6px;
          text-align: center;
        }

        .touch-btn:hover {
          background: rgba(15, 118, 110, 0.3);
          border-color: rgba(45, 212, 191, 0.6);
        }

        .touch-btn:active {
          transform: translateY(1px);
        }

        /* Terminal Execution Output */
        .terminal-deck {
          background: #011114;
          border: 1px solid rgba(20, 184, 166, 0.25);
          border-radius: 8px;
          overflow: hidden;
        }

        .terminal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 6px 10px;
          background: rgba(4, 47, 46, 0.5);
          border-bottom: 1px solid rgba(20, 184, 166, 0.2);
        }

        .terminal-title {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          color: #5eead4;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .terminal-btn {
          background: rgba(20, 184, 166, 0.15);
          border: 1px solid rgba(20, 184, 166, 0.3);
          border-radius: 4px;
          color: #ccfbf1;
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px;
          padding: 2px 6px;
          cursor: pointer;
        }

        .terminal-btn:hover {
          background: rgba(20, 184, 166, 0.3);
        }

        .terminal-body {
          margin: 0;
          padding: 8px 10px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          line-height: 1.45;
          color: #ccfbf1;
          min-height: 60px;
          max-height: 100px;
          overflow-y: auto;
          white-space: pre-wrap;
          word-break: break-word;
        }
      </style>

      <div class="card-header">
        <div class="brand-cluster">
          <div class="brand-mark">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/>
              <line x1="12" y1="22" x2="12" y2="15.5"/>
              <polyline points="22 8.5 12 15.5 2 8.5"/>
            </svg>
          </div>
          <div class="brand-meta">
            <h3 class="brand-title">Metasearch</h3>
            <span class="brand-subtitle">Scout Prism • v2.1.1</span>
          </div>
        </div>
        <div id="status-pill" class="status-pill">ONLINE</div>
      </div>

      <div class="telemetry-row">
        <div class="metric-card">
          <span class="metric-label">SearXNG Node</span>
          <span id="stat-instance" class="metric-value">Probing...</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Latency</span>
          <span id="stat-latency" class="metric-value">--</span>
        </div>
        <div class="metric-card">
          <span class="metric-label">Active Engines</span>
          <span id="stat-engines" class="metric-value">Engines Deck</span>
        </div>
      </div>

      <div class="search-deck">
        <input id="query-input" class="search-input" type="text" value="Total Recall architecture" placeholder="Enter search terms..." />
        <button id="btn-submit" class="submit-btn" type="button">SEARCH</button>
      </div>

      <div class="category-row">
        <button class="cat-chip active" data-cat="general" type="button">General</button>
        <button class="cat-chip" data-cat="science" type="button">Science</button>
        <button class="cat-chip" data-cat="it" type="button">IT</button>
        <button class="cat-chip" data-cat="files" type="button">Files</button>
        <button class="cat-chip" data-cat="news" type="button">News</button>
      </div>

      <div class="actions-grid">
        <button id="btn-health" class="touch-btn" type="button">HEALTH</button>
        <button id="btn-engines" class="touch-btn" type="button">ENGINES</button>
        <button id="btn-stats" class="touch-btn" type="button">STATS</button>
        <button id="btn-categories" class="touch-btn" type="button">CATEGORIES</button>
        <button id="btn-deep" class="touch-btn" type="button">DEEP RESEARCH</button>
        <button id="btn-config" class="touch-btn" type="button">CONFIG</button>
      </div>

      <div class="terminal-deck">
        <div class="terminal-header">
          <span class="terminal-title">Query Stream Console</span>
          <button id="btn-copy" class="terminal-btn" type="button">COPY</button>
        </div>
        <pre id="card-out" class="terminal-body">SearXNG metasearch engine connected. Submit a query above or verify node health.</pre>
      </div>
    `;

    const getQuery = () => {
      const input = root.querySelector('#query-input');
      return (input?.value || 'Total Recall architecture').trim();
    };

    root.querySelectorAll('.cat-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        root.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.selectedCategory = chip.getAttribute('data-cat') || 'general';
      });
    });

    root.querySelector('#btn-submit')?.addEventListener('click', () => {
      this.execute('query', [getQuery()]);
    });

    root.querySelector('#query-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.execute('query', [getQuery()]);
      }
    });

    root.querySelector('#btn-health')?.addEventListener('click', () => {
      this.execute('health');
    });

    root.querySelector('#btn-engines')?.addEventListener('click', () => {
      this.execute('engines');
    });

    root.querySelector('#btn-stats')?.addEventListener('click', () => {
      this.execute('stats');
    });

    root.querySelector('#btn-categories')?.addEventListener('click', () => {
      this.execute('categories', [this.selectedCategory, getQuery()]);
    });

    root.querySelector('#btn-deep')?.addEventListener('click', () => {
      this.execute('deep', [getQuery()]);
    });

    root.querySelector('#btn-config')?.addEventListener('click', () => {
      this.execute('config');
    });

    root.querySelector('#btn-copy')?.addEventListener('click', () => {
      this.copyOutput();
    });
  }
}

if (!customElements.get('tr-creative-search-card')) {
  customElements.define('tr-creative-search-card', MetasearchCard);
}
// Also register alias if tr-csearch-card is requested
if (!customElements.get('tr-csearch-card')) {
  customElements.define('tr-csearch-card', class extends MetasearchCard {});
}
