/**
 * Metasearch — SearXNG Metasearch & Multi-Category Deep Research
 * Bespoke Animated Web Component Card Face with Live Metasearch Radar Sweeper.
 *
 * Zero emojis, authentic commercial brand identity, touch-first ergonomics (>=44px).
 */

export class MetasearchMetasearchCard extends HTMLElement {
  constructor() {
    super();
    this.executing = false;
  }

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
    this.initRadarAnimation();
  }

  async execute(action, args = []) {
    const out = this.shadowRoot.querySelector('#card-out');
    const actionLabel = action.toUpperCase();
    if (out) out.textContent = `[FIELDSCOUT] Dispatching ${actionLabel}...`;
    this.executing = true;

    try {
      const res = await this.host.run(action, args);
      let text = '';
      if (typeof res === 'object') {
        text = res.output || JSON.stringify(res, null, 2);
      } else {
        text = String(res);
      }
      if (out) out.textContent = text.trim();
    } catch (err) {
      if (out) out.textContent = `[SEARCH ERROR] ${err.message}`;
    } finally {
      this.executing = false;
    }
  }

  initRadarAnimation() {
    const canvas = this.shadowRoot.querySelector('#radar-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let angle = 0;
    const draw = () => {
      if (!this.isConnected) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = 20;

      // Radar boundary
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(13, 148, 136, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Sweeping line
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Blip
      const blipX = cx + 8;
      const blipY = cy - 6;
      ctx.beginPath();
      ctx.arc(blipX, blipY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#5eead4';
      ctx.fill();

      angle += 0.05;
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  render() {
    const root = this.shadowRoot;
    if (!root) return;

    root.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Bricolage Grotesque', -apple-system, sans-serif;
          background: #021a1d;
          color: #f0fdfa;
          border-radius: 14px;
          border: 1px solid #115e59;
          padding: 16px;
          box-sizing: border-box;
          user-select: none;
        }

        * { box-sizing: border-box; }

        .brand-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(13, 148, 136, 0.2);
        }

        .identity {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .logo-mark {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: linear-gradient(135deg, #0f766e 0%, #042f2e 100%);
          border: 1px solid #14b8a6;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .title-block {
          display: flex;
          flex-direction: column;
        }

        .name {
          font-size: 15px;
          font-weight: 800;
          letter-spacing: -0.01em;
          color: #ffffff;
          line-height: 1.2;
        }

        .tagline {
          font-size: 11px;
          color: #99f6e4;
          font-family: 'JetBrains Mono', monospace;
        }

        .badge-scout {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          background: rgba(13, 148, 136, 0.15);
          color: #2dd4bf;
          border: 1px solid rgba(13, 148, 136, 0.4);
          padding: 3px 8px;
          border-radius: 6px;
        }

        /* Radar Telemetry Deck */
        .radar-deck {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          background: rgba(4, 47, 46, 0.6);
          border: 1px solid rgba(13, 148, 136, 0.25);
          border-radius: 10px;
          padding: 10px 14px;
          margin-bottom: 12px;
        }

        .radar-info {
          display: flex;
          flex-direction: column;
          gap: 3px;
          flex: 1;
        }

        .radar-title {
          font-size: 13.5px;
          font-weight: 700;
          color: #ccfbf1;
          letter-spacing: 0.02em;
        }

        .radar-status {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          color: #99f6e4;
        }

        .canvas-container {
          width: 50px;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* Action Buttons Grid (>=44px touch targets) */
        .actions-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
          margin-bottom: 10px;
        }

        .btn-action {
          min-height: 44px;
          min-width: 44px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(13, 148, 136, 0.25);
          border-radius: 8px;
          color: #f0fdfa;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.02em;
          cursor: pointer;
          touch-action: manipulation;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 4px 6px;
          transition: all 0.15s ease;
        }

        .btn-action:hover {
          background: #0f766e;
          border-color: #2dd4bf;
          color: #ffffff;
        }

        .btn-action.btn-search {
          background: rgba(13, 148, 136, 0.2);
          border-color: #14b8a6;
          color: #2dd4bf;
        }

        .btn-action.btn-search:hover {
          background: #14b8a6;
          color: #021a1d;
        }

        /* Terminal Readout */
        .terminal-readout {
          background: #010f11;
          border: 1px solid rgba(13, 148, 136, 0.2);
          border-radius: 8px;
          padding: 8px 12px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          line-height: 1.4;
          color: #2dd4bf;
          min-height: 42px;
          max-height: 100px;
          overflow-y: auto;
          white-space: pre-wrap;
          word-break: break-all;
        }
      </style>

      <!-- Commercial Brand Identity (Rendered once) -->
      <div class="brand-bar">
        <div class="identity">
          <div class="logo-mark">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </div>
          <div class="title-block">
            <span class="name">Metasearch</span>
            <span class="tagline">SearXNG Metasearch Engine</span>
          </div>
        </div>
        <span class="badge-scout">Metasearch</span>
      </div>

      <!-- Radar Telemetry Deck -->
      <div class="radar-deck">
        <div class="radar-info">
          <span class="radar-title">Private Search Cluster</span>
          <span class="radar-status">Multi-Source Aggregation · No Tracking</span>
        </div>
        <div class="canvas-container">
          <canvas id="radar-canvas" width="50" height="50"></canvas>
        </div>
      </div>

      <!-- Touch-First Actions (>=44px touch targets) -->
      <div class="actions-grid">
        <button class="btn-action btn-search" data-cmd="status">STATUS</button>
        <button class="btn-action" data-cmd="engines">ENGINES</button>
        <button class="btn-action" data-cmd="research">RESEARCH</button>
      </div>

      <!-- Live Terminal Output -->
      <div class="terminal-readout" id="card-out">Metasearch cluster online. Tap an action above to query private search state.</div>
    `;

    const buttons = root.querySelectorAll('.btn-action');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-cmd');
        this.execute(cmd, []);
      });
    });
  }
}

if (!customElements.get('tr-csearch-card')) {
  customElements.define('tr-csearch-card', MetasearchMetasearchCard);
}
if (!customElements.get('tr-creative-search-card')) {
  customElements.define('tr-creative-search-card', MetasearchMetasearchCard);
}
