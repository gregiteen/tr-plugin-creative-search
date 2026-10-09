// Creative Search — Bespoke Integration Console
// Real functional Web Component connected via host.run to underlying CLI

export class CreativeSearchCard extends HTMLElement {
  constructor() {
    super();
    this.status = 'READY';
    this.output = '';
    this.busyCmd = null;
    this.lastData = null;
  }

  connectedCallback() {
    this.render();
    if (this.host && typeof this.host.run === 'function') {
      this.execute('health', []);
    }
  }

  async execute(subcommand, args = []) {
    if (!this.host) {
      this.output = 'Host interface unavailable in current context';
      this.render();
      return;
    }

    this.busyCmd = subcommand;
    this.status = 'BUSY';
    this.render();

    try {
      const res = await this.host.run(subcommand, args);
      this.lastData = res;
      this.status = 'ONLINE';
      this.output = typeof res === 'string' ? res : JSON.stringify(res, null, 2);
    } catch (err) {
      this.status = 'ERROR';
      this.output = err.message || 'Operation failed';
    } finally {
      this.busyCmd = null;
      this.render();
    }
  }

  render() {
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const styles = "\n      :host {\n        display: block;\n        font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"JetBrains Mono\", monospace;\n        color: #f8fafc;\n        background: radial-gradient(ellipse at 80% 20%, #2e1065 0%, #090514 85%);\n        border: 2px solid #fbbf24;\n        border-radius: 12px;\n        overflow: hidden;\n        box-shadow: 0 8px 30px rgba(251, 191, 36, 0.25);\n      }\n      .search-top {\n        display: flex;\n        justify-content: space-between;\n        align-items: center;\n        padding: 10px 14px;\n        background: rgba(0, 0, 0, 0.4);\n        border-bottom: 1px solid #fbbf2444;\n      }\n      .search-brand {\n        display: flex;\n        align-items: center;\n        gap: 8px;\n      }\n      .search-brand h3 {\n        margin: 0;\n        font-size: 13px;\n        font-weight: 900;\n        color: #fbbf24;\n        font-family: 'JetBrains Mono', monospace;\n      }\n      .query-deck {\n        padding: 12px 14px;\n        display: flex;\n        flex-direction: column;\n        gap: 8px;\n      }\n      .input-wrap {\n        display: flex;\n        gap: 6px;\n      }\n      .search-input {\n        flex: 1;\n        background: rgba(0, 0, 0, 0.6);\n        border: 1px solid #fbbf2466;\n        border-radius: 6px;\n        padding: 6px 10px;\n        color: #f8fafc;\n        font-size: 11px;\n        font-family: 'JetBrains Mono', monospace;\n        outline: none;\n      }\n      .search-input:focus {\n        border-color: #fbbf24;\n        box-shadow: 0 0 10px rgba(251, 191, 36, 0.4);\n      }\n      .btn-query {\n        background: #fbbf24;\n        border: none;\n        border-radius: 6px;\n        color: #090514;\n        font-size: 10px;\n        font-weight: 800;\n        padding: 6px 12px;\n        cursor: pointer;\n        font-family: 'JetBrains Mono', monospace;\n      }\n      .category-pills {\n        display: flex;\n        gap: 6px;\n      }\n      .cat-pill {\n        font-size: 9px;\n        font-weight: 700;\n        padding: 3px 8px;\n        border-radius: 12px;\n        background: #7c3aed33;\n        color: #c084fc;\n        border: 1px solid #7c3aed66;\n        cursor: pointer;\n      }\n      .cat-pill.active {\n        background: #fbbf2433;\n        color: #fbbf24;\n        border-color: #fbbf24;\n      }\n      .results-stream {\n        padding: 8px 14px;\n        background: #020108;\n        font-family: 'JetBrains Mono', monospace;\n        font-size: 10px;\n        color: #fbbf24;\n        max-height: 85px;\n        overflow-y: auto;\n        white-space: pre-wrap;\n      }\n    ";
    const body = ((self) => `
      <div class="search-top">
        <div class="search-brand">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <line x1="11" y1="8" x2="11" y2="14"/>
            <line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
          <h3>[DEEP//SEARCH]</h3>
        </div>
        <span style="font-size: 9px; color: #c084fc; font-weight: 800;">METASEARCH ENGINE</span>
      </div>
      <div class="query-deck">
        <div class="input-wrap">
          <input class="search-input" type="text" placeholder="Query deep research indices..." value="total recall architecture" />
          <button class="btn-query">SEARCH</button>
        </div>
        <div class="category-pills">
          <span class="cat-pill active">GENERAL</span>
          <span class="cat-pill">CODE</span>
          <span class="cat-pill">SCIENCE</span>
          <span class="cat-pill">NEWS</span>
        </div>
      </div>
      <div class="results-stream">${self.output || 'Metasearch gateway ready. Enter research query to inspect indices.'}</div>
    `)(this);
    root.innerHTML = '<style>' + styles + '</style>' + body;

    
      const input = root.querySelector('.search-input');
      const btn = root.querySelector('.btn-query');
      btn.addEventListener('click', () => {
        const q = input.value.trim() || 'architecture';
        this.execute('query', [q]);
      });
    
  }
}

if (!customElements.get('tr-creative-search-card')) {
  customElements.define('tr-creative-search-card', CreativeSearchCard);
}
