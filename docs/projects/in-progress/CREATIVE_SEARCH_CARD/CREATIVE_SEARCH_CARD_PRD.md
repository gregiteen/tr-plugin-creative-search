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

## Live verification and deployment — 2026-12-18

Live evidence on the installed host: `csearch health --json`, `csearch query --json`, `csearch categories --json`, `csearch config show --json` each return one parseable object with real results/engines and truthful exit codes; `csearch remember --json` returned `saved:true` with a receipt (exit 0) and created a real SSSS memory node (`memory-vault/facts/facts-768f657d.md`); `config set maxResults` → `config show` readback through the SSSS plugin record; `assemblePluginContexts` returns the `### Active Plugin: Creative Search` block from `generator.mjs`; `plugin chunks coverage --plugin creative-search` reports 8/8 operations, 23 bindings and 4 page blocks; the dashboard returns 200 for `/health`, `/plugins` and `/api/plugins`, which lists the active creative-search plugin with `ui/home.js`.

Deploy: required — source commits pushed to `origin/main` and pulled on the cloud checkout; the shipped half-hour `health` task remains per-node with recorded success receipts (this node 2026-12-15T17:30Z, cloud 2026-12-10T00:00Z). Store publish/share and mesh-wide release remain separate release actions.

## Infallibility hardening — 2026-12-18

Every `csearch` operation, including all `config` subcommands, must honor the shared `--json` contract and reject malformed input before writing. Configuration values are typed by the declared setting schema (not by JavaScript coercion of the entered text), so a numeric-looking string setting remains a string and booleans accept only `true`/`false`. `config set <key>` echoes only the setting it wrote. Deep-research follow-up queries exclude words already present in the query so repeated terms do not skew results.

## Universal free-source search — 2026-12-18

The plugin must answer "search anything, any source, free by default" for an agent:

- `csearch sources [list|<category>]` lists every source the plugin can reach, with categories and whether it needs a key.
- `csearch source <name> <terms>` searches one named source.
- `csearch search <terms> [--sources a,b] [--limit N]` fans out across several sources, keeps each source's outcome (ok / empty / error with reason), merges duplicate URLs with their source list, and reports honest degraded/error states.
- Free key-free API adapters: arXiv, OpenAlex, Semantic Scholar (429 reported honestly; optional `SEMANTIC_SCHOLAR_API_KEY`), Hacker News, GitHub, Wikipedia, PubMed, Open Library, Crossref, Stack Exchange, Europe PMC, npm, PyPI.
- SearXNG-bang sources for everything else on the configured instance (Google Scholar `!gos`, PyPI `!pypi`, npm `!npm`, crates.io `!crates`, Docker Hub `!dh`, Goodreads `!good`, Reddit `!reddit`), since the instance already carries 261 engines across 33 categories.
- Plus: `answers` (SearXNG answers/corrections/suggestions/infoboxes), `suggest` (instance autocompleter), `fetch` (SSRF-safe page reader), and category presets `news`, `images`, `videos`.
- No paid API is required. If the operator later wants paid providers (e.g. Tavily/Exa/Brave), they plug in through Auth with an explicit provider adapter; the plugin reports missing credentials as unavailable.

`Deploy: required` — the universal source layer, `answers`, `suggest`, `fetch` and presets are implemented and locally verified (sources 20 / categories 12 live; arXiv 3 results; fan-out 9 merged results); commit, push and cloud sync complete the deployment.
