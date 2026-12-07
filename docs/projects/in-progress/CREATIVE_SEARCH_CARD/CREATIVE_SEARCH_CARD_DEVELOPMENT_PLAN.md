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

## Phase 5: Reconciliation, minor CLI fixes, and isolated CLI regression suite (2026-12-07)

1. Reconcile all five project documents so superseded `ui/card.js` items are clearly marked as superseded by Source Desk (`ui/home.js`, CS-H01/CS-H02) and remaining isolated vs. host/live gates are explicit.
2. Fix CS-D1 (`config.mjs` usage text `csearch-config` → `csearch config`), CS-D2 (`config.mjs` `set` empty-string coercion for string keys like `searxngUrl`), and CS-D3 (`cli.mjs` `deep` honoring `cfg.deepResearchSteps`).
3. Update `README.md` to accurately describe the current `ui/home.js` + `ui/chunks/` UI surface.
4. Add `cli.spec.mjs` covering `run(argv)` end-to-end with isolated fixtures and fail-closed `TR_CLI` subprocess stubs:
   - Side-effect-free help (`help`, `--help`, `-h`, `query --help`, `--json`)
   - Option parsing (`--json`, `--categories`, `--categories=`, `--` literal tokens, invalid options/missing values/empty query/extra args)
   - `query --json` and `categories --json` (list & search, ok/empty/degraded/error, HTTP 403, invalid JSON)
   - `health --json`, `engines --json`, and `stats --json` (partial failure, all-failed exit 1, prototype-colliding engine names)
   - `deep --json` (deduplicated initial + follow-up sources, `deepResearchSteps` bound, failed probe disclosures, all-failed exit 1)
   - `remember --json` (empty search skips writer, exit 0 `saved:true`, nonzero exit / missing `TR_CLI` `saved:false` + nonzero exit)
   - SSSS `config` round-trip (`saveConfig`/`loadConfig`, `config show --json` Auth redaction, `config set searxngUrl ""`, `config apply`, `config reset`) and `generateContext` readback in an isolated temp brain.
5. Run `npm test`, `node --check` on owner source modules, and `npm pack --dry-run --cache /tmp/npm-cache`, then record exact results and remaining external host/live blockers in `PROJECT_TRACKER.md`.
