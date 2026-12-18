# CREATIVE_SEARCH_CARD — Development Plan

> **Project Prefix**: `CREATIVE_SEARCH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-11-05
> **Based on Architecture**: `CREATIVE_SEARCH_CARD_ARCHITECTURE.md`

---

## Phase 0: Audit & First Principles
- [x] Complete comprehensive audit identifying cutesy branding ("Prism Scout"), terminal dump deck, and mock data fallbacks in `CREATIVE_SEARCH_CARD_AUDIT.md`.
- [x] Complete PRD and Architecture specifications.

## Capability verification before card acceptance

1. Reconcile manifest, CLI help and JSON. Normalize query items, empty results and unavailable engines; separate current instance health from full engine coverage.
2. Propagate memory writer and all-failed stats failures. Exercise success/failure/timeout with fixtures and confirm SSSS configuration readback.
3. Return deduplicated deep-search results and citations from both passes. In a clean host install, run query, unavailable-instance and config replay checks; verify the host receives the context contribution and the selected-node task records its actual outcome.
4. Verify that the functional card and settings mount, render the same data and failures, and persist configuration through the owner path.

### FLEET-01 authorized backend execution

1. Preserve the existing card and unrelated edits; record the passing 5-test owner baseline and locked-auth runtime limitation in the audit.
2. Add shared option/output/error handling in `cli.mjs`. Return real query/category items, engine degradation and explicit empty/error states; make help side-effect-free.
3. Repair child-memory status handling and aggregate failure semantics in health, stats and engines. Return deep research's report and deduplicated follow-up citations. Align owner CLI declarations/help and README with the implemented behavior without changing card code.
4. Add `cli.spec.mjs` with mocked fetch/configuration and a fail-closed subprocess stub. Exercise JSON parseability, flag placement, empty/partial/all-failed responses, transport/format/timeout errors, memory exit/signal/spawn outcomes and deep follow-ups without real saves.
5. Run the complete owner source suite in place on the Mac mini with one worker and no cache. Inspect raw results, source syntax and manifest consistency; append exact evidence and outstanding live gates to the tracker. Do not treat fixtures as installed-host or live-provider acceptance.

## Phase 1: Card Implementation (`ui/card.js`)
- [ ] Implement `CreativeSearchCard` extending `HTMLElement`.
- [ ] Connect `this.host.run('health')` on mount; parse authentic latency and engine counts.
- [ ] Implement category selection chips (`general`, `it`, `science`, `news`).
- [ ] Implement query submission dispatches; parse and render structured result items with clickable links.
- [ ] Remove all legacy terminal `<pre id="card-out">` blocks and pseudo-equalizers.

## Phase 2: Testing & Syntax Validation
- [ ] Validate card JavaScript syntax and Web Component registration.
- [ ] Verify `csearch health` and `csearch query` integration through `this.host.run`.
- Verify the normal owner suite after excluding generated skill fixtures. Cover clean empty results and empty results with upstream failures, then run the installed read-only query with structured output.

## Phase 3: Live Visual Inspection
- [ ] Rebuild frontend if necessary and trigger browser reload on `http://localhost:3000/plugins`.
- [ ] Verify card displays authentic title "Creative Search", real latency (e.g. 1051ms), real engines list, and live search results.

## Native Home replacement

1. Declare appropriate browser operation limits and retire the card. Keep all eight owner CLI operations.
2. Hand-author the Source Desk, root design and semantic search, research, diagnostics and storage blocks.
3. Verify the owner suite, installed read-only command data with a disposable loopback search service, the mounted Home, candidate creator and npm pack.

### CS-AUTH

1. Wire and test explicit endpoint precedence, Auth fallback and endpoint redaction.
2. Surface endpoint source and readiness in the settings workflow.
3. Run a real installed search and provider health read and record returned result and failure status without credential values.

## DOCS-QS-01 — Quick-start verification plan

1. Read the manifest, command help, and owner implementation.
2. Run the selected local CLI or isolated fixture and record its output and exit status.
3. Link the quick start and one shared capture, then verify all added relative links and whitespace. The [Quick start and screenshot](../../../QUICKSTART.md#local-verification) carries the outcome.

## Infallibility hardening — 2026-12-18

1. Make `config set|apply|engines|reset` honor `--json`, reject unknown options and extra positional arguments, and report unknown subcommands with a structured error and exit 1.
2. Type `config set` values from the declared settings; keep string settings strings and validate booleans.
3. Exclude already-queried words from deep-research follow-up keywords.
4. Add `cli.spec.mjs` (isolated, mocked fetch and memory writer) and extend `config.spec.mjs`; run the full owner gate.

Outcome: implemented and verified; `total-recall code-quality run --tier full` 0 findings, 23/23 tests. Live gates completed 2026-12-18: memory receipt (`remember --json` saved:true, node `facts-768f657d.md`), config readback, compiler `Active Plugin: Creative Search` block, dashboard `/plugins` and `/api/plugins` 200 with active creative-search entry, owner chunk coverage 8/8. The shipped per-node half-hour `health` task is unchanged (recorded success receipts this node 2026-12-15T17:30Z, cloud 2026-12-10T00:00Z); an intermediate selected-node experiment was reverted (`bb0ea20`). Deploy: required — origin pushed and cloud checkout pulled to match. Project moved to `docs/projects/completed/CREATIVE_SEARCH_CARD`; `project-manager plan` reports state complete, 30/30 tasks, 0 gaps. Pixel-level visual confirmation remains a manual operator check.
