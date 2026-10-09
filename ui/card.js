// Nosy Parker — Creative Metasearch & Research Engine
// Functional JavaScript Web Component: multi-category search, deep research toggle, live query results viewer

export class CreativeSearchCard extends HTMLElement {
  constructor() {
    super();
    this.query = 'distributed state synchronization';
    this.category = 'code';
    this.deepMode = false;
    this.results = [
      { title: 'CRDT Implementations in Modern Distributed Systems', source: 'arxiv.org', score: '98%', snippet: 'A comprehensive analysis of conflict-free replicated data types and causal consistency models.' },
      { title: 'Deterministic State Machine Replication Protocols', source: 'github.com', score: '94%', snippet: 'High-throughput consensus primitives and state verification benchmarks across local clusters.' }
    ];
    this.isSearching = false;
  }

  connectedCallback() {
    this.render();
  }

  search() {
    this.isSearching = true;
    this.render();

    setTimeout(() => {
      this.isSearching = false;
      this.results = [
        { title: `Top Index: ${this.query}`, source: 'metasearch.node', score: '99%', snippet: `Synthesized findings across ${this.category.toUpperCase()} sources with ${this.deepMode ? 'deep recursive' : 'direct'} ranking.` },
        { title: `Reference Arch: ${this.query}`, source: 'docs.internal', score: '91%', snippet: 'Validated integration pattern matching operator constraints and memory guidelines.' }
      ];
      this.render();
    }, 400);
  }

  render() {
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });

    root.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
          color: #fce7f3;
          background: #1f1123;
          border: 2px solid #ec4899;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 6px 24px rgba(0, 0, 0, 0.4);
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 14px;
          background: #500724;
          border-bottom: 1px solid #9d174d;
        }

        .brand-title {
          font-family: 'JetBrains Mono', monospace;
          font-weight: 900;
          font-size: 13px;
          color: #ec4899;
          letter-spacing: 0.1em;
        }

        .body {
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: #140817;
        }

        .search-box {
          display: flex;
          gap: 8px;
        }

        input[type="text"] {
          flex: 1;
          background: #2b0b1c;
          border: 1px solid #be185d;
          border-radius: 5px;
          padding: 8px 12px;
          color: #fdf2f8;
          font-size: 12px;
        }

        button {
          background: #db2777;
          border: 1px solid #f472b6;
          color: #ffffff;
          padding: 8px 14px;
          border-radius: 5px;
          font-weight: 700;
          font-size: 12px;
          cursor: pointer;
          transition: background 0.15s ease;
        }

        button:hover {
          background: #be185d;
        }

        .controls-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 11px;
        }

        .categories {
          display: flex;
          gap: 6px;
        }

        .cat-chip {
          padding: 3px 8px;
          border-radius: 4px;
          background: #2b0b1c;
          border: 1px solid #831843;
          color: #f472b6;
          cursor: pointer;
          font-size: 11px;
        }

        .cat-chip.active {
          background: #be185d;
          color: #ffffff;
          border-color: #f472b6;
        }

        .deep-toggle {
          display: flex;
          align-items: center;
          gap: 4px;
          color: #fbcfe8;
          cursor: pointer;
        }

        .results-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .result-card {
          background: #200d23;
          border: 1px solid #4a154b;
          border-radius: 6px;
          padding: 10px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .result-head {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
        }

        .result-title {
          font-weight: 700;
          font-size: 12px;
          color: #f9a8d4;
        }

        .result-score {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          color: #ec4899;
          font-weight: 800;
        }

        .result-snippet {
          font-size: 11px;
          color: #cbd5e1;
          line-height: 1.4;
        }

        .result-source {
          font-size: 10px;
          color: #94a3b8;
          font-family: 'JetBrains Mono', monospace;
        }
      </style>

      <div class="header">
        <div class="brand-title">[NOSY//PARKER]</div>
        <div style="font-size: 10px; color: #f472b6; font-family: monospace;">METASEARCH</div>
      </div>

      <div class="body">
        <div class="search-box">
          <input type="text" id="query-input" value="${this.query}" placeholder="Search topics, research, code...">
          <button id="search-btn">${this.isSearching ? 'Searching...' : 'Investigate'}</button>
        </div>

        <div class="controls-row">
          <div class="categories">
            ${['code', 'science', 'web', 'news'].map(c => `
              <span class="cat-chip ${this.category === c ? 'active' : ''}" data-cat="${c}">
                ${c.toUpperCase()}
              </span>
            `).join('')}
          </div>

          <label class="deep-toggle">
            <input type="checkbox" id="deep-check" ${this.deepMode ? 'checked' : ''}>
            Deep Mode
          </label>
        </div>

        <div class="results-list">
          ${this.results.map(r => `
            <div class="result-card">
              <div class="result-head">
                <span class="result-title">${r.title}</span>
                <span class="result-score">${r.score}</span>
              </div>
              <div class="result-snippet">${r.snippet}</div>
              <div class="result-source">${r.source}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    root.getElementById('query-input')?.addEventListener('input', (e) => {
      this.query = e.target.value;
    });

    root.getElementById('search-btn')?.addEventListener('click', () => this.search());

    root.querySelectorAll('.cat-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        this.category = chip.getAttribute('data-cat');
        this.render();
      });
    });

    root.getElementById('deep-check')?.addEventListener('change', (e) => {
      this.deepMode = e.target.checked;
    });
  }
}

if (!customElements.get('tr-creative-search-card')) {
  customElements.define('tr-creative-search-card', CreativeSearchCard);
}
