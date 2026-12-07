# CREATIVE_SEARCH_CARD — PRD

> **Project Prefix**: `CREATIVE_SEARCH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-11-05
> **Based on Audit**: `CREATIVE_SEARCH_CARD_AUDIT.md` (Complete)

---

## Capability and CLI acceptance

The CLI and capability are acceptance prerequisites for this card. A configured SearXNG instance must return structured search results, categories, an explicit empty result, reachable/degraded status and actionable errors. `query --json` must consume the flag and return the same titles, URLs and snippets the card presents. Engine inventory and unresponsive entries must reflect observations. Saving results is an explicit write, with a successful memory receipt or a nonzero error.

### FLEET-01 backend acceptance

- `query --json` prints exactly one parseable object containing the actual result items, query, categories, count, observed engines and engine failures. Consume options separately from search terms; reject missing option values and empty queries before any request.
- Share structured results and truthful exit semantics across category search, health, engines, stats, deep and remember. Clean empty results are successful and explicit; results with failed engines are degraded; no results with failed engines and failed transports are errors. Preserve engine/reason pairs.
- A failed, signalled, timed-out or unlaunchable memory writer must produce `saved:false` and a nonzero command result. Never infer persistence from output text. Empty searches do not call the writer.
- Deep research returns a deduplicated cited report including follow-up sources, with failed probes disclosed. An entirely failed probe set fails the command.
- Help must not load settings, search or write memory. Cover these contracts with isolated fixtures on the Mac mini; do not perform live saves during tests. Keep card code intact and leave installed-host/live acceptance open until separately proven.

## 1. Product Objective
Deep search returns one deduplicated report including follow-up sources. Verify the installed configuration, context contribution and card mount as independent paths.
Deliver a purpose-built, radically useful card interface for `tr-plugin-creative-search` (Creative Search). Replace the legacy terminal dump deck and fantasy branding with authentic SearXNG search execution, structured result rendering, and real engine health diagnostics.

## 2. First Principles Requirements

### REQ-ID: Canonical Identity
- Title must be `Creative Search` (from repository identity).
- Subtitle must reflect the real role: `Private SearXNG Metasearch & Research`.
- Zero fantasy names ("Prism Scout", "ZoneCraft", etc.).

### REQ-STATUS: Authentic Engine & Service Health
- On mount, invoke `health` via `this.host.run('health', [])`.
- Display real SearXNG health status (Healthy / Degraded / Offline) and authentic latency in milliseconds.
- Display active search engines (e.g. Google CSE, DuckDuckGo) and clearly flag any unresponsive or rate-limited engines.
- If SearXNG is offline or unreachable, show the true error with actionable guidance (never display fake fallback text like "Offline Cache").

### REQ-SEARCH: Interactive Query & Structured Result Rendering
- Provide a clean query input field with category selector chips: `General`, `IT / Code`, `Science`, `News`.
- When the user presses Enter or clicks "Search", execute `query` via `this.host.run('query', [selectedCategory, queryText])` (or `this.host.run('query', [queryText])`).
- Parse search results and render structured result cards:
  - Document Title (linked to target URL)
  - Clean URL hostname pill
  - Excerpt / snippet text
- Zero unformatted terminal dump decks or copy-button textareas.

### REQ-ACTIONS: Actionable Controls
- Primary Action 1: "Search" (dispatches query).
- Primary Action 2: "Probe Health" (refreshes engine telemetry and latency).
- Primary Action 3: "Categories" (toggles active search domain).

### REQ-UX: Ergonomics & Theme Alignment
- Fully bound to standard workbench dark theme tokens (`#041a1a`, `#14b8a6`, `#0f766e`, `#f0fdfa`).
- Minimum 44px touch targets on primary interactive buttons.
- Responsive layout adapting cleanly from 320px to 800px card width.

The ordinary owner test command must find the plugin tests without generated agent fixtures. Provider engine names are data, including names that collide with JavaScript object properties.

## Source Desk

Provide a query input, deliberate category discovery, a cited source list and optional deeper research. Put instance and engine diagnostics behind explicit controls. Separate empty, degraded and unavailable states. Keep full configuration edits and memory receipt handling in the existing terminal workflow.

### CS-AUTH

Use the existing shared Auth endpoint when no explicit search instance is configured. Show whether an endpoint is ready and where the choice came from without exposing the Auth value. Keep search and diagnostics on the native host bridge.

## DOCS-QS-01 — Quick-start acceptance

Link the owner explanation to a repeatable first workflow and a useful next workflow. Describe prerequisites, output, and the boundary between local reads, writes, and provider use. The evidence must say which behavior was actually exercised. See [Quick start and screenshot](../../../QUICKSTART.md#local-verification).

## Reconciliation requirements (2026-12-07)

- **UI surface alignment:** `ui/card.js` is superseded by the native Source Desk (`ui/home.js`, `<tr-creative-search-home>`, `DESIGN.md`, and `ui/chunks/*`). Requirements in Section 2 targeting `ui/card.js` and the dark `#041a1a` card theme are historical; active UI acceptance is governed by Source Desk and its SSSS chunks.
- **CLI & config fidelity (CS-D1–CS-D3):**
  - `config` usage output must reference `total-recall csearch config`, not `csearch-config`.
  - `config set searxngUrl ""` must preserve an empty string so operators can clear an explicit URL override cleanly.
  - `deep` must honor `cfg.deepResearchSteps` (1–5, default 3) when capping follow-up keyword probes.
- **Automated CLI regression gate:** An isolated `cli.spec.mjs` suite must verify `run(argv)` across all eight subcommands (`query`, `categories`, `deep`, `remember`, `stats`, `health`, `engines`, `config`) plus side-effect-free help and SSSS config round-trip without contacting live providers or invoking the real Total Recall memory writer.
- **Docs accuracy:** `README.md` must describe the current Source Desk (`ui/home.js`) and `ui/chunks/` surface accurately without claiming unmounted legacy UI sources.
