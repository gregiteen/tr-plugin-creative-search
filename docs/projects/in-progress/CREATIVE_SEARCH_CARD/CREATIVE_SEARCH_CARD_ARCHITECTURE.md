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

## Reconciliation notes (2026-12-07)

- **Active UI topology:** Sections 1–4 above describe the retired `<tr-creative-search-card>` (`ui/card.js`) design and regex prose parser. The active runtime registers `<tr-creative-search-home>` in `ui/home.js` (`plugin.json` `ui.home: "home"`) consuming `--json` envelopes from `this.host.run(command, options)` with warm editorial tokens from `DESIGN.md` and four SSSS chunks in `ui/chunks/`.
- **Config value coercion:** `config.mjs` `set` must parse numeric keys (`deepResearchSteps`, `maxResults`, `timeoutMs`) and boolean keys (`autoSave`, `includeSnippets`) explicitly by key type and treat string keys (`searxngUrl`, `defaultLang`) as strings without coercing `""` to `0`.
- **Deep research step bound:** `cli.mjs` `deep` slices extracted follow-up keywords by `cfg.deepResearchSteps` rather than a hardcoded `3`.
- **Isolated CLI test architecture:** `cli.spec.mjs` exercises `run(argv)` directly with mocked `fetch`, isolated temp SSSS brain hosts (`total-recall-brain` from `node_modules`), and disposable Node stub scripts via `TR_CLI` for `remember` exit/signal/error testing, restoring `process.exitCode`, stdout/stderr spies, env vars, and globals in `afterEach`.
