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

## Phase 1–3: Legacy Card (`ui/card.js`) — Retired
Superseded on 2026-11-08 by Native Home replacement (`ui/home.js` Source Desk, `DESIGN.md`, `ui/chunks/`). Do not recreate `ui/card.js`.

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

## Phase 5: CLI Defect Fixes & Isolated Regression Suite (`cli.spec.mjs`) — 2026-12-07

1. Add backward-compatible optional `host` injection to `cli.mjs` `run(argv, { host } = {})` and `config.mjs` `run(argv, host)`, and make `deep` honor `cfg.deepResearchSteps`.
2. Fix `config.mjs` `set` type parsing (preserve strings including `""`, filter blank comma-separated items, support `--json`, fix usage string `total-recall csearch config`).
3. Add `cli.spec.mjs` covering:
   - Side-effect-free `help` / `--help` / `-h` / `--json` (no config read, no fetch, no subprocess).
   - `query` and `categories` option parsing (`--json`, `--categories`, `--`, unknown/missing option errors, empty query errors) and `ok` / `empty` / `degraded` / `error` / HTTP 403 / invalid JSON states.
   - `health`, `engines`, and `stats` (ok, degraded, all-failed exit 1, prototype-colliding engine names such as `constructor` and `toString`).
   - `remember` (empty search skips writer; disposable `TR_CLI` subprocess stub exercising exit 0, nonzero exit code propagation, signal termination, and missing CLI error — zero real memory saves).
   - `deep` (deduplicated initial + follow-up sources in returned `report`, `deepResearchSteps` bound, failed probe disclosures, all-failed exit 1).
   - `config` (`show --json` Auth redaction and `endpointSource`/`endpointConfigured`, `set` including clearing `searxngUrl`, `apply`, `reset`, and SSSS readback in a temporary brain).
4. Run `npm test`, `node -c` across all JS/MJS sources, and `npm pack --dry-run`. Record exact commands, outputs, and remaining external host gates (`GATE-01`, `GATE-02`) in the tracker Action Log.
