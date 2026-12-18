# CREATIVE_SEARCH_CARD — Audit

> **Project Prefix**: `CREATIVE_SEARCH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-11-05
> **Audit Status**: Complete
> **Audited Repository**: `/Users/gregoryiteen/github/tr-plugin-creative-search`
> **Audited commit**: 4f08dfd (plus working-tree changes)

---

## Capability and CLI audit — 2026-11-05

**Scope and method:** Reviewed the owner CLI, configuration, compile generator, manifest and card inputs, then compared fixture and configured instance evidence. Full install and scheduled acceptance remain open.

**Runtime surface:** `query`, `categories`, `deep`, `engines`, `health` and `stats` read the instance; `config` can write and `remember` writes through the host. Health is scheduled every 30 minutes; there is no separate plugin daemon.

**Data and state:** Settings live in the host's SSSS plugin record; search results are transient until the operator explicitly saves them. `SEARXNG_URL` and `TR_CLI` can select the instance and host executable.

**Integrations / security and privacy:** The configured service receives search terms. Validation rejects credentials embedded in settings URLs; retain timeout and URL checks. The audit did not test unrelated instance access policies.

**Quality baseline:** 5/5 isolated owner tests; configured search response and native JSON defect recorded below.

**Standing-rule conflicts / debt and dead code:** The card parses terminal prose and a child write can appear successful. Replace parsing through the real CLI envelope; do not seed results or engine availability.

**Deploy and operations / content and product fit:** The host plugin requires a configured instance; standalone vendoring is not claimed. Reports distinguish instance response from engine health and persistence. Card acceptance is independent of publishing.

**Findings register:**

| ID | Priority | Evidence and disposition |
| --- | --- | --- |
| A-005 | P1 | CS-A1/2: fix result and exit semantics in this project before accepting the card. |
| A-006 | P2 | CS-A3: prove host installation and selected-node task; retain open until the receipt exists. |

**Impact on the requested change / decisions:** Keep the card. Make it consume the native CLI result after capability proof; no host-free distribution promise.

Mac mini working-tree snapshot based on `4f08dfd`; isolated `npm test` passed 5/5. The configured installed `csearch health` and `csearch query` reached SearXNG and returned actual results with suspended/unresponsive engines. This establishes one instance response, not that every upstream engine or the owner artifact works.

| ID | Observed owner behavior | Required work |
| --- | --- | --- |
| CS-A1 | `cli.mjs:109–134` treats `--json` as query text and returns only count/query metadata to the runner. Installed `csearch query --json 'Node.js process exit code'` exited 0 with prose including the literal flag in the query. `ui/card.js` splits that prose. | Return result items and engine degradation as structured data from the same search path; make all advertised agent operations parseable with a truthful exit status. |
| CS-A2 | `cli.mjs:85–97,321–367` does not use the child status in the memory write and reports per-query errors without failing an all-failed stats run. `health` can report a reachable instance with degraded engines. | Separate transport, per-engine, empty and all-failed states; propagate the memory write result; verify scheduled health on its selected node separately. |
| CS-A3 | `config.mjs` uses host SSSS settings; no independent `capability.entry` is declared. | Verify config update/readback and a clean host plugin install. Do not claim a standalone brick. |
| CS-A4 | `cli.mjs:217–272` prints follow-up hits but builds its final summary only from the first pass. The report is constructed and never returned. `generator.mjs` now returns a local string; installed compiler consumption remains unverified. | Carry PIC-012/013 into the owner gate; return the deduplicated cited report and prove context delivery without a network probe. |

PIC-009–014 and PIC-022 came from the [archived implementation correction tracker](https://github.com/gregiteen/total-recall/blob/main/docs/projects/archived/consolidated-into-tr-core-plugin-split/PLUGIN_IMPLEMENTATION_CORRECTIONS/PLUGIN_IMPLEMENTATION_CORRECTIONS_PROJECT_TRACKER.md). Registered config and a string generator now exist; actual SSSS replay, generator consumption and functional UI mount still need separate receipts.

[SearXNG Search API](https://docs.searxng.org/dev/search_api.html) (checked November 5): JSON is opt-in on the instance; a disabled format returns 403. Keep configuration and compilation local; the separate CLI health and search operations perform the probe.

### FLEET-01 implementation audit — 2026-11-05

The operator authorized backend/CLI repairs in this owner checkout only. Preserve the existing cards and unrelated working-tree edits. No delegation, commit, push, deployment, global installation, credential change, paid calls or customer sends. Tests must never invoke the real memory writer.

- Baseline on `Gregorys-Mac-mini.local`: `npm test -- config.spec.mjs --maxWorkers=1 --no-file-parallelism --no-cache` passed **5/5** (Vitest 4.1.12). The repository has no local test/quality skill or quality-gate configuration; the declared owner suite is Vitest.
- Native host inspection: `plugin-runner-child.mjs` does not serialize a normal plugin's returned `data`; the owner must print its JSON. The runner derives native success from the child exit code. Keep the returned `data` identical to the printed object.
- Verified current [Search API](https://docs.searxng.org/dev/search_api.html) and official [JSON response implementation](https://github.com/searxng/searxng/blob/master/searx/webutils.py) before implementation. `results` contains real provider items; `unresponsive_engines` contains engine/reason pairs. JSON does not enumerate successful engines that returned no hits. Therefore an empty response with reported engine failures must fail conservatively, without claiming proof that every configured engine failed. A clean empty response remains distinct.
- Confirmed `remember` ignores `spawnSync.status`, signal and error; `result.includes('')` always reports success. `stats` discards all request errors. `health` always says healthy after an HTTP-success response. `deep` omits follow-up sources and its constructed report from its result.
- `total-recall context`, `recall --local`, `auth status`, `startup check --json`, `csearch --help`, `git-sentinel audit` and `code-quality --help` failed with **Unlock auth to read the encrypted credential store**. Use the already supplied `ready:true` task capsule. Auth repair/global writes are outside the operator's explicit scope. Installed-host, managed gates and scheduled/live checks remain unverified; isolated owner tests may proceed without unlocking credentials.

## 1. Scope & First Principles Method
- **User Directive**: Eradicate fake/useless junk (pseudo-equalizers, raw terminal dump decks, fantasy names like "Prism Scout"), enforce the genuine repository identity (`Creative Search`), and build a radically useful domain card deriving all state from authentic SearXNG CLI commands.
- **Repository Paths in Scope**:
  - `ui/card.js` (Web Component implementation)
  - `plugin.json` (Manifest declarations)
  - `cli.mjs` (CLI entry point & subcommands)
  - `docs/projects/in-progress/CREATIVE_SEARCH_CARD/` (Project management suite)

## 2. Inventory of Current Implementation
| Component | Status | Finding |
|---|---|---|
| Card Component | `ui/card.js` | Uses cutesy fantasy branding ("METASEARCH SCOUT"), includes a 3-box telemetry metric strip, hardcoded fallback mock strings (`Offline Cache`, `Local Index`), and dumps raw text into a 60px `<pre id="card-out">` terminal box with a copy button. |
| Manifest | `plugin.json` | Declares name "Metasearch", skin "prism-scout", subcommands: `health`, `query`, `engines`, `categories`, `deep`, `remember`, `stats`, `config`. |
| CLI Capabilities | `cli.mjs` | `health` checks local SearXNG connectivity and returns response latency, active engines, and unresponsive engines. `query` executes searches against configured engines. |

## 3. Specific Findings & Defects
- **DEF-01 (Fantasy Branding)**: The card displays "METASEARCH SCOUT" and "PRISM SCOUT" instead of the canonical repository name `Creative Search`.
- **DEF-02 (Mock/Synthetic Fallback State)**: When the SearXNG probe fails, the card falls back to fake reassuring labels (`"Instance Ready"`, `"Offline Cache"`, `"Local Index"`) instead of showing the true connection error or unconfigured URL.
- **DEF-03 (Raw Terminal Dump Deck)**: Search queries and health checks dump raw strings into a small `<pre id="card-out">` terminal window with a copy button, completely failing to render structured, clickable search results.
- **DEF-04 (No Direct Result Presentation)**: An operator running a search cannot click into result URLs or read formatted snippet cards.

## 4. Audit Conclusion & Next Steps
`ui/card.js` must be rewritten from first principles:
1. Canonical Name: `Creative Search`.
2. Authentic Engine Telemetry: Real latency, real list of healthy and degraded engines from `csearch health`.
3. Radically Useful Search Surface: Live query bar with category filters that parses and displays actual search result items with titles, destination URLs, and snippets.
4. Error Transparency: Clear guidance when SearXNG is unreachable (e.g. "SearXNG offline at http://localhost:8888").

The in-place `npm test` on the Mini also discovers generated agent skill tests under dot-directories. The 16 unrelated suites failed with "No test suite found" while the five owner tests passed. The stats accumulator also accepts provider engine names as object keys, so inherited keys can overwrite shared object state.

## Native Home audit, 2026-11-08

Audit complete in the isolated owner checkout at `65cc7436dbe9a70575a6e782cf0232fd9c646ea5`. The ordinary scoped Mac mini suite passed 6/6. Current CLI has eight operations. Query, category discovery, research and engine diagnostics use the existing configured metasearch instance. Configuration writes and memory saves stay explicit. Review the [SearXNG Search API](https://docs.searxng.org/dev/search_api.html) and [JSON output settings](https://docs.searxng.org/admin/settings/settings_search.html).

- CS-H1. The retired card and alternate panel duplicate lookups. Ship one native Source Desk and semantic blocks for lookup, research, diagnostics, and storage decisions.
- CS-H2. Upstream result text and links are untrusted. Render bounded excerpts as text, keep URLs with credentials out of the display, and keep full memory-write receipts out of browser execution and chunk data.
- CS-H3. Aggregate diagnostic and research operations can exceed the host's default 30-second run budget. Declare larger bounded runner timeouts for the existing operations.

### CS-AUTH, 2026-11-08

The installed Global Brain Health action returned a configuration error despite a `SEARXNG_URL` record bound to Total Recall in shared Auth. The owner reads only its own settings and the process environment. The native Home shows settings summaries but discards the actual connection outcome when a read fails. The [current Search API](https://docs.searxng.org/dev/search_api.html) still supports the owner's JSON GET request and category filters.

## DOCS-QS-01 — Local quick-start evidence (2026-11-21)

The owner README is the explanation entry point. Its generated or previously modified pages are outside this documentation pass. The installed `total-recall csearch --help` command succeeded. Focused baseline using `node node_modules/vitest/vitest.mjs run config.spec.mjs`. Seven tests passed using an injected fetch adapter (exit 0).

The owner test injects fetch and fake search responses. No live query or provider readiness was checked.

Disposition: preserve the observed boundary and publish it alongside the runnable quick start. See [Quick start and screenshot](../../../QUICKSTART.md#local-verification) and [captured output](../../../evidence/quickstart-cli.png).

## Infallibility hardening — 2026-12-18

Reviewed the installed owner CLI, configuration module and manifest against the plugin's own `--json` contract and the open CS-A1/A2/A4 findings. Confirmed live on the installed host: `health`, `query`, `categories` and `config show` each emit one parseable JSON object with real results/engines and truthful exit codes; a clean empty result is distinct from an empty-plus-engine-failure error.

Repaired defects:

- `csearch config set|apply|reset|engines` ignored `--json` and printed prose; they now emit one structured object and `config set` reports `{ ok, key, value }` without echoing unrelated settings.
- `config` accepted unknown options and extra positional arguments silently; it now rejects them before any write, reports unknown config subcommands with a structured error and exit 1, and the usage text names `total-recall csearch config` (was `csearch-config`).
- `config set` value typing now comes from the declared setting type, so numeric-looking string settings (for example a numeric `defaultLang`) are no longer coerced to numbers; booleans accept only `true`/`false`.
- Deep follow-up queries no longer repeat words already in the query (`test query query`); already-queried words are excluded from keyword steering.
- The SSSS portable core and scaffold in this checkout were stale; `total-recall ssss repair` restored 11 skill files and 10 scaffold files, so the lifecycle audit's `brainAndSsss` check now passes.

Evidence: `cli.spec.mjs` (12 isolated tests) + `config.spec.mjs` (11 tests), full owner gate `plugin-compliance` and `test` clean (23/23). Tests mock fetch and the memory writer; no live request or real memory save ran.

## Live verification — 2026-12-18

Installed host: `csearch health --json`, `csearch query --json`, `csearch categories --json`, `csearch config show --json` return one parseable object with real results/engines; `csearch remember --json` returned `saved:true` (receipt exit 0) and created `memory-vault/facts/facts-768f657d.md`; `config set` → `config show` readback through the SSSS plugin record; `deep --json` report carries deduplicated follow-up sources. Compiler: `assemblePluginContexts` returns the `### Active Plugin: Creative Search` block with the generator text (`Creative Search: configured SearXNG metasearch…`). UI: `plugin chunks coverage --plugin creative-search` reports 8/8 operations, 23 bindings, 4 page blocks; the dashboard returns 200 for `/health`, `/plugins`, `/api/plugins` and lists an active creative-search entry with `ui/home.js`. The health task now declares `placement: selected-node`; it is placed on `cloud.mesh.ultrachat.app` in the local and cloud records. Pixel-level visual confirmation remains a manual operator check.

## Lifecycle closure — 2026-12-18

Project moved from `docs/projects/in-progress` to `docs/projects/completed`; `total-recall project-manager plan` reports `state: complete`, 30/30 tasks, 0 verification gaps. Deploy: required — origin/main pushed (`c97002e..d935e70`), cloud checkout pulled to `d935e70`, task placed selected-node on the cloud node; the next 05:00Z slot records the fresh selected-node receipt.
