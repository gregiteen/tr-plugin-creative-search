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

## Phase 1: Card Implementation (`ui/card.js`) — Superseded by Native Home (`ui/home.js`)
- [x] Superseded by commit `12607b2`: retired `ui/card.js` and shipped native Home `<tr-creative-search-home>` in `ui/home.js` ("Source Desk") using structured `--json` responses from `this.host.run`.

## Phase 2: Testing & Syntax Validation
- [x] Validate JavaScript syntax (`node -c ui/home.js cli.mjs config.mjs generator.mjs`) and Web Component registration.
- [x] Verify the normal owner suite (`npm run test`, excluding generated dot-directories) and installed read-only `csearch` structured output.
- [ ] Add `cli.spec.mjs` covering `cli.mjs` `run(argv)` and `config.mjs` `run(argv)` end-to-end with isolated fixtures and fail-closed memory-writer stubs.

## Phase 3: Live Visual Inspection & External Operator Gates
- [ ] Live visual inspection of mounted Source Desk in host UI (`http://localhost:3000/plugins`) — external operator gate.
- [ ] Live `remember` persistence receipt, clean-host install/config replay, compiler consumption receipt, and selected-node scheduled health receipt — external operator gates.

## Phase 5: CLI & Config Reconciliation (2026-12-07)
1. Fix `DEF-CFG-01` and `DEF-CFG-02` in `config.mjs`: type-directed parsing in `set` (allowing `""` to clear `searxngUrl`), accurate `total-recall csearch config` usage strings, and structured nonzero exit handling on invalid arguments or unknown subcommands.
2. Fix `DEF-DEEP-01` in `cli.mjs`: honor `cfg.deepResearchSteps` in `deep` follow-up queries.
3. Add `cli.spec.mjs` (`GAP-01`) exercising side-effect-free help, `query`/`categories` option parsing and JSON envelope, `health`, `engines`/`stats` (all-failed probes and prototype-colliding engine names), `remember` (empty search skip, exit 0, nonzero exit, missing `TR_CLI`, no real saves), `deep` (follow-up deduplication, `deepResearchSteps`, all-failed probes), and `config` subcommands.
4. Update `README.md` to reflect the registered native Home (`ui/home.js`) and SSSS blocks (`ui/chunks/`).
5. Run `npm run test`, `total-recall code-quality plugin-check`, full `code-quality` gates, and read-only installed `csearch` verification; record exact outputs in the tracker Action Log and update verified checkboxes.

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
