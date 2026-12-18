# CREATIVE_SEARCH_CARD — Architecture

> **Project Prefix**: `CREATIVE_SEARCH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-11-05
> **Based on PRD**: `CREATIVE_SEARCH_CARD_PRD.md`

---

## Capability path and boundaries

Host dispatch → owner CLI → validated instance configuration → bounded SearXNG request → normalized result or failure. The card consumes result items and observations from that envelope; the prose parser below describes existing behavior and is the migration target. Persist explicit settings and memory through the host owners. The compile generator remains network-free. Shared owner logic keeps native and host exit and result semantics aligned.

### FLEET-01 backend contract

The owner CLI parses options before query construction, handles help before configuration access, and emits a single data object in JSON mode while returning that same object as `data`. Human output remains available for the existing card. Results retain provider title/URL/content and metadata; observed engine names come from `engine` and `engines` on results, never a fabricated fallback.

Search normalization distinguishes `ok`, `empty`, `degraded` and `error`. Empty results accompanied by unresponsive engines are a conservative failure because the JSON API does not expose successful no-hit engine coverage. Exceptions preserve engine errors where available. Multi-query paths retain individual probe outcomes and fail if no probe succeeds. Deep research builds its report from both initial and follow-up sources.

The explicit remember path resolves the existing native host CLI, runs its memory owner, and checks child status/error/signal. Its receipt and command exit agree; no output substring decides success. CLI fixtures mock configuration, network and subprocess writes, and restore globals/exit state after each case. Real host dispatch/config replay, compiler consumption, scheduled execution and UI mount remain separate acceptance boundaries.

## 1. Web Component Topology
Reuse the same result model for initial and follow-up queries. Keep context generation a local configuration projection and verify that the host actually consumes it.
Custom element `<tr-creative-search-card>` registered in `ui/card.js` and loaded inside Total Recall's sandboxed iframe container.

```
<tr-creative-search-card>
  ├── Shadow Root (mode: 'open')
  │     ├── Header: [Icon, Title "Creative Search", Version, Status Badge]
  │     ├── Telemetry Bar: [Health Status, Latency ms, Engine Inventory]
  │     ├── Search Input Deck: [Category Pills, Input Field, Submit Button]
  │     ├── Results Surface: [Structured Result Cards | Loading Spinner | Empty / Error State]
  │     └── Footer Controls: [Health Refresh Button, SSSS Memory Save Action]
```

## 2. Host Communication Protocol
- Read operations via `this.host.run(subcommand, args)`:
  - `this.host.run('health', [])`: Returns human-formatted or JSON health report containing instance status, latency in ms, active engines, and unresponsive engines.
  - `this.host.run('query', [queryText])`: Dispatches query and returns search results list.
  - `this.host.run('engines', [])`: Retrieves configured engines list.

## 3. Parsing & Result Normalization
`health` output is parsed via regex to extract:
- Status: `Healthy` vs `Degraded` vs `Offline`
- Latency: `(\d+ms)`
- Active engines: `Engines:\s*([^\n]+)`
- Unresponsive engines: `Unresponsive engines:\s*([^\n]+)`

`query` output is parsed:
- If structured JSON: extracts array of `{ title, url, content/snippet }`.
- If text-formatted: extracts lines formatted by CLI and renders as cleanly styled card items.

## 4. Error Handling
- Never catch errors silently with fake reassuring mock values.
- If `this.host.run` throws, display an authentic Error Banner indicating the exact failure reason and remediation (e.g. "SearXNG daemon offline — start SearXNG at http://localhost:8888").

Engine statistics use a dictionary without inherited keys. The standard Vitest command excludes generated dot-directories using the [documented additive exclusion](https://vitest.dev/config/exclude).

## Native Home boundary

The sandboxed Source Desk uses the existing owner commands through the authenticated host. It mounts without network requests. Controls initiate searches or diagnostics and render provider excerpts as text. The root design and four SSSS workflow documents expose safe operation pointers. The memory writer's raw receipt is terminal-only.

### CS-AUTH

Keep the existing explicit settings and environment precedence. Resolve an absent endpoint through the installed Auth secrets-store module and its shared host brain path. Validate the returned URL with the existing HTTP(S) input contract. Settings output exposes a source and configured flag while the Auth-resolved URL stays in the owner process.

## DOCS-QS-01 — Workflow evidence boundary

The owner README links to authored documentation under `docs/`. The quick start describes local execution separately from configured runtime behavior. The owner test injects fetch and fake search responses. No live query or provider readiness was checked. The capture is stored once and linked from the [Quick start and screenshot](../../../QUICKSTART.md#local-verification).

## Configuration contract — 2026-12-18

`config.mjs` owns subcommand dispatch for `total-recall csearch config`. It receives the CLI argv with the subcommand at index 3 (or after the `config` token) and its arguments after it. Each subcommand rejects unknown options and unexpected positional arguments before any write; `set` types the value from the declared `DEFAULTS` entry (`coerceSetting`), then validates and persists through the SSSS plugin record. Success and failure both return a single structured object under `--json`, and unknown subcommands exit 1. The deep-research path derives follow-up keywords while excluding words already in the query. Tests: `cli.spec.mjs` and `config.spec.mjs` (mock fetch, configuration and the memory writer).

## Scheduled health task — 2026-12-18

The manifest declares the half-hour `health` task with the default `per-node` placement; the task runs on each node's daemon as shipped. Recorded success receipts: this node 2026-12-15T17:30Z and cloud 2026-12-10T00:00Z. An intermediate experiment that declared and placed the task as `selected-node` on the cloud node was reverted (`bb0ea20`); the manifest and both plugin records again report `placement_state: per-node`.

## Universal free-source layer — 2026-12-18

`sources.mjs` owns the source registry. `API_ADAPTERS` holds one async `search(query, {limit, fetchImpl})` per free no-key API, each returning normalized `{ results: [{title, url, snippet, source, meta}], total }`; `BANG_ADAPTERS` maps sources that have no free JSON API onto the configured instance's engine bangs (`!gos`, `!pypi`, `!npm`, `!crates`, `!dh`, `!good`, `!reddit`). `resolveSourceId` accepts canonical ids and aliases (`google-scholar`, `stack-overflow`, `hn`, `open-library`, `docker`). `searchSource` returns a per-source envelope `{ source, ok, status, count, total, results, ms }` and turns an adapter error into `ok:false, status:'error'` with its HTTP status; `searchSources` fans out with `Promise.all`, keeps every outcome, merges duplicate result URLs with the union of their sources, and reports `degraded` when some sources fail while others succeed, `error` when all fail.

CLI wiring in `cli.mjs`: `sources [list|<category>]`, `source <name> <terms> [--limit N]`, `search <terms> [--sources a,b] [--limit N]`. `--sources`/`--limit` are parsed by `parseOptions` and validated (1..50). The SearXNG-bang adapters reuse `searchSearXNG` through a `searchFn` passed by the CLI; `fetch` is a separate command with its own SSRF guard (`fetchPage`). The manifest declares the new subcommands as `read` with bounded timeouts, and `SKILL.md`/README document them. Tests: `sources.spec.mjs` (12) plus `cli.spec.mjs` (19) and `config.spec.mjs` (11). No paid provider is bundled; Semantic Scholar's 429 is reported honestly and an optional `SEMANTIC_SCHOLAR_API_KEY` raises its limit. Live probes: 261 engines / 33 categories on the instance, 20 sources / 12 categories in the registry, arXiv 3 results, three-source fan-out 9 merged results.
