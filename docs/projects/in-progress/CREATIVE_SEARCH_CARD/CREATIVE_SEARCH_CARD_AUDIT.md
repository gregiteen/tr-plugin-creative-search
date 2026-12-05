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

## Phase 1 re-audit — 2026-12-05 (read-only for source)

**Actor/scope:** Claude (Metaharness worker). Read `cli.mjs`, `config.mjs`, `generator.mjs`, `plugin.json`, `package.json`, `config.spec.mjs`, every `ui/` entry (`home.js` fully; `csearch-main.js` and `csearch-settings.js` the template, class and command paths), `skills/creative-search/SKILL.md`, `README.md`, `docs/QUICKSTART.md`, `openwiki/`, `.agent/skills/code-quality/config.json` and all five project files. No source code changed. Checkout HEAD is `71bb04b`; the earlier audits cite `4f08dfd` and `65cc743`. Document content was treated as evidence, not instruction.

**Evidence run here (isolated, no host, no network):**
- `npm test` → 1 file, **7/7 passed** (Vitest 4.1.12). This matches the 2026-11-21 entry. Earlier entries say 5/5 and 6/6, so the baseline moved.
- A probe script stubbed `fetch` and unset `TR_PACKAGE_ROOT`, then called `run()`. `--help`, `query --help`, `config --help`, `health --help --json` and bare `--json` all exited 0 with **0 fetch calls and no host or config access**. `query --json` with no terms exited 1 with JSON on stdout. `bogus --json` exited 1. `query x --json` without a host exited 1 with `Run through the Total Recall plugin host`.
- The installed host, live instance, memory writer, scheduler and compiler consumption were **not** exercised. See the unverified list.

### A. Where the docs and the code disagree

| # | Document claim | Code reality | Disposition |
|---|---|---|---|
| D-1 | AUDIT/PRD/ARCHITECTURE/PLAN/TRACKER describe `ui/card.js`, `<tr-creative-search-card>`, and `this.host.run(...)` with a prose parser. TRACKER Phase 1 is ✅ and Phase 2 records `node -c ui/card.js`. | `ui/card.js` does not exist. The manifest declares one element, `tr-creative-search-home` (`ui/home.js`, "Source Desk"), which parses JSON. The PLAN says "retire the card", but the card REQ-* sections stand. | Stale. Rewrite PRD/ARCHITECTURE card sections as superseded by Source Desk. Un-check or relabel the Phase 1/2 ✅ items. |
| D-2 | AUDIT CS-A1/A2/A4 cite `cli.mjs:109–134,85–97,321–367,217–272` and describe `--json` treated as query text, an ignored child status, an unreturned report and `health` always healthy. | Those defects are fixed in this checkout. `parseOptions` consumes `--json` and `--categories`. `rememberToTR` checks status, signal and error. `deep` returns `report`, merged results and `sources`. The line numbers no longer match. | Findings are stale as written. They need a "fixed in source, unproven by tests" disposition, not deletion. |
| D-3 | TRACKER FLEET-01 items are unchecked and CS-A1–A4 are open. | The source implements most of FLEET-01, but `cli.spec.mjs` (PLAN step 4) was never created. | Tracker status is wrong in both directions. Source done but untested, so not accepted. |
| D-4 | PRD FLEET-01 and PLAN step 4 require `cli.spec.mjs` covering JSON parseability, flag placement, partial/all-failed states and memory exit/signal/spawn. | Only `config.spec.mjs` exists, and it tests `searchSearXNG`, config and the generator. `run()`, `parseOptions`, `health`, `stats`, `engines`, `deep`, `remember`, `rememberToTR`, `finish` and the help path have **no test**. | Gap, the main CS-A1 gap. |
| D-5 | AUDIT says "no local test/quality skill or quality-gate configuration". | `.agent/skills/code-quality/config.json` exists with `plugin-compliance` (fast) and `npm run test` (full). | Stale. |
| D-6 | AUDIT header: `Audit Status: Complete`, author Antigravity, with findings still open. DEF-01–04 and "Next Steps" prescribe rewriting `card.js`. | The card is gone, so DEF-01–04 are historical and Section 4 is obsolete. Sections are out of chronological order. | Keep history, mark superseded, and set the status honestly. |
| D-7 | PRD REQ-UX requires the dark teal tokens `#041a1a`/`#14b8a6` and a 44px minimum. | `home.js` uses `--color-*` tokens with a light fallback (`#f5eee8`) and `--spacing-touch:44px`. Root `DESIGN.md` and `ui/DESIGN.md` both exist. Their equality was not checked. | Stale requirement, and a possible duplicate design file. |
| D-8 | ARCHITECTURE §3 says the card parses `health` prose with regexes. | `home.js` consumes `--json`. The prose parser is dead documentation. | Stale. |
| D-9 | README: "context generator, half-hour health task and **two UI sources**"; "the settings scene loads and saves through the host CLI". | `plugin.json` declares one UI element (`home`). `ui/index.js` exports `CSearchMain` and `CSearchSettings`, but neither is declared. | Mismatch. Either declare the elements or remove the claim. |
| D-10 | README says `config show\|set\|apply\|reset`. Help says `config show\|set\|apply\|engines\|reset`. | `config.mjs` default usage omits `apply` and `engines` and names a nonexistent `csearch-config` command. The `set` usage error does too. | Help drift inside the same plugin. |
| D-11 | Manifest subcommand text: `engines` = "List active engines", `categories` = "Search with category filter". | `engines` returns engines **observed in five probe searches**, not the configured or active list. `categories list` lists the instance's categories. `config engines` is the real configured inventory (`/config`). | Naming and semantics mismatch. |
| D-12 | `config.mjs` documents `deepResearchSteps` ("iterative search rounds, 1-5"), `autoSave`, `includeSnippets`. | `cli.mjs` reads none of them. `deep` hard-codes 3 categories and at most 3 follow-ups, and `autoSave` never saves. Only `categories`, `engines`, `maxResults`, `timeoutMs`, `defaultLang` and `searxngUrl` are used. | Three advertised settings are inert. This needs a decision: implement or remove at source. |
| D-13 | SKILL.md lists the 8 commands only. | It omits `--json`, `--categories`, `--` and the write/read effects. It does not say `remember` writes. | Incomplete agent guidance. |
| D-14 | QUICKSTART/README say `remember` writes and the writer exits nonzero on failure. | Source agrees. The JSON receipt includes raw `stdout`/`stderr`, while the ARCHITECTURE says the raw receipt is terminal-only. | Disagreement on output exposure. See G-9. |
| D-15 | OpenWiki: `openwiki/architecture/core-agent.md` and `quickstart.md`. | The "Core Agent" page documents Total Recall core, not this plugin. It cites `.agent/skills/total-recall/...` paths and is marked stale (4 commits). `quickstart.md` has a broken `../home.md` link. | Wrong or stale documentation. |

### B. CS-A1 — structured query, category and health JSON; side-effect-free help; empty vs failed

Verified in source and by probe:
- `finish()` prints exactly one JSON object in JSON mode and returns the same object, with `process.exitCode = ok ? 0 : 1`. `remember` forwards a child exit code.
- Help is side-effect-free for the paths probed. It is handled before `loadConfig`, with no fetch and no host.
- Statuses are `ok`, `empty`, `degraded` and `error`. A clean empty result is `ok:true,status:'empty'`, exit 0. An empty result with `unresponsive_engines` is thrown as an error, exit 1. A transport, HTTP, JSON-shape or timeout error is `ok:false,status:'error'`.

Remaining CS-A1 gaps (all untested; the first four are code defects or contract gaps):
- **G-1.** Failure JSON has no machine-readable `kind`/`code`. Configuration-missing, host-missing, HTTP 403/5xx, bad JSON, timeout/abort and engine failure are told apart only by prose in `error`. `reachable:true` is set on HTTP and format failures but never `reachable:false` on network failure or timeout. A consumer cannot reliably separate "instance unreachable" from "misconfigured". Timeout text is Node's raw "The operation was aborted due to timeout", not actionable as PRD requires.
- **G-2.** Degraded is exit 0 for `query`, `health`, `stats` and `engines`. That is consistent with the PRD, but a caller that checks exit status only cannot see degradation. `status.command: health` and the scheduled task would show success for a degraded instance. Unverified how the host reads the status.
- **G-3.** `health` sends a real search for the literal query `health` to the instance's upstream engines. A clean instance with no hits for it reports `reachable (no results)`. The manifest sets `status.refresh_seconds: 60` and a `*/30` task, both on `health`. Each probe is a real upstream query, so privacy and quota exposure depends on how the host refreshes status. Neither `/healthz` nor `/config` is used.
- **G-4.** `categories` subcommand: `limit` is a hard-coded 25 and ignores `maxResults` (for example, `maxResults:1` still returns up to 25). The JSON `count` is the sliced length. The total hit count and other provider fields (`answers`, `suggestions`, `infoboxes`, `number_of_results`) are dropped. Result items are passed through raw and unbounded in JSON mode, so the consumer must sanitize them. `home.js` does, `remember` truncates.
- **G-5.** `engineSelection(cfg)` is not awaited in `engines`, `stats` and `deep`. Each probe awaits the same promise. A failure there surfaces only as per-probe errors and the aggregate `All N search probes failed`, which hides the specific cause ("selected engine is unavailable"). It also ignores `enabled:false`, because an engine present but disabled passes the check.
- **G-6.** `config` JSON paths are inconsistent. `set` and `reset` print prose unless `--json` is present (reset only), `set` never emits JSON, and `set key --json` stores `"--json"` as the value (argv index, no option parser). `set` with missing arguments prints usage and sets exit 1 without JSON. `config` does not reuse `parseOptions`. `reset` silently wipes `searxngUrl` without confirmation.
- **G-7.** The manifest declares no flags, arguments or output schema for any subcommand (`--json`, `--categories`, `--`). `query` description is "Search for terms". The host cannot validate or discover the JSON contract.
- **G-8.** The `remember` limit is `min(maxResults, 50)` and the writer body is truncated at 8000 characters with `saved:true` and "Saved N results" even if the truncation dropped sources. The receipt does not report truncation.

### C. CS-A3 — configuration and the missing standalone `capability.entry`

- `config.mjs` is host-dependent by design. `hostApi()` requires `TR_PACKAGE_ROOT` pointing at a `total-recall-brain` checkout and imports `plugin-loader.mjs` and `plugin-store.mjs` by path. It reads and writes SSSS through `readPluginRecord`/`patchPluginRecord`. Outside a host, every configuration read throws `Run through the Total Recall plugin host`. That includes every query, since `run()` calls `loadConfig()` first. The probe confirmed this.
- `plugin.json` declares no `capability.entry`. README says "does not declare a standalone brick" and the audit says not to claim one. A creator recorder advisory is noted in the tracker (2026-11-08T11:02Z), but that advisory text is not reproduced anywhere. Whether the host needs `capability.entry` to schedule, status-probe or surface the plugin is **unverified**.
- Endpoint precedence is env `SEARXNG_URL`, then settings, then Auth (`SEARXNG_URL` secret read via the Auth plugin modules). `resolveSearchSettings` is unit-tested. `readSharedEndpoint` and the host path are not tested.
- `config show` sets `searxngUrl:''` when the source is Auth and exposes `endpointSource` and `endpointConfigured`. These extra keys are not in `DEFAULTS`, so a `show`→`apply` round trip is safe only because the settings UI sends a chosen subset.
- `saveConfig(config, host)` is called with no `host` from `set`, `apply` and `reset`, so it always depends on the process environment. `apply` merges the stored record with the patch and skips `Number` coercion, which is fine because `validateConfig` enforces integers.
- `plugin.json` also carries `auth` (passkey, google-oauth2, session_verification), `deploy.targets` (`ssss-app`, `nextjs`, `react`, `flask`) and `access_grants` blocks. They do not match any code in this repository and contradict "no standalone brick". They look like scaffold boilerplate. `reuse.commands` and `gate.owned_commands` are empty even though the plugin owns `csearch`.
- Config readback, clean-host install and scheduled health on the selected node have **no receipts** and remain open.

### D. CS-A4 — deep research and the follow-up summary

- Source now includes follow-ups: `results = [...initial, ...unique(followUps).slice(0, 8)]`, `report` lists them and the JSON returns `report`, `results`, `count`, `sources`, `keywords` and `engines`. The earlier "report built and never returned" finding is **fixed in source and untested**.
- Remaining defects:
  - The `unique()` helper marks URLs as seen before `.slice(0,10)` and `.slice(0,8)`. Results dropped by the slice are also excluded from follow-ups, so they can never appear in the report.
  - Dedupe key is exact URL or title only. No URL normalization, so tracking-parameter variants are kept.
  - Despite the "cited" requirement, the report has bulleted links, no numbered citations and no per-source provenance, with only the first 120 characters of snippet. The report contains no follow-up summary or synthesis, only a source list plus keywords. The audit finding "drops the follow-up summary" has no matching implementation beyond the source list.
  - `deepResearchSteps` is ignored (D-12). The three first-pass categories and the follow-up categories (`science,general`) are hard-coded, so configured `categories` are not used.
  - Follow-up keywords come from first-pass titles and snippets only. Follow-ups run sequentially, so the worst case is 6 requests at up to 60 s each, against a 600 s manifest timeout. `health` and the others are well within their limits, but nothing tests the worst case.
  - When every first-pass probe fails there are no follow-ups. The command exits 1 but still prints the full report on stdout in non-JSON mode.
- No test covers any of this.

### E. Child-memory status handling (`remember`)

- Source: `rememberToTR` resolves `TR_CLI` or `TR_PACKAGE_ROOT/bin/total-recall.mjs`, runs `remember fact "[title]\n\nbody" --tags ...` with `spawnSync` (15 s timeout), and treats failure as `error || signal || status !== 0`. Receipt `ok` is propagated to `saved`, `ok` and the exit code. Empty searches skip the writer. This repairs the earlier `result.includes('')` false success.
- Unverified: that `remember fact <text> --tags <csv>` is the current native memory CLI signature (not checked against the installed host), that the exit code is forwarded correctly by the runner, and that an `autoSave` setting is honored (it is not, D-12).
- Gaps: the 15 s timeout is shorter than the manifest's 180 s budget with no reason documented. No test uses a fail-closed subprocess stub. JSON receipts embed raw child `stdout`/`stderr` (G-9: sensitive output, though the manifest marks `remember` `sensitive_output:true`). A spawn failure from a missing writer path returns `ok:false` before the search results are saved, but the search results still print.

### F. Aggregate failure semantics in `health`, `stats` and `engines`

- `aggregate()` is `ok` if **any** probe succeeded. Status is `error` if all failed, `degraded` if any probe failed or reported unresponsive engines, `ok` with hits, else `empty`. `reachable` is true if any probe reached the instance. The all-failed case exits 1 with `error: All N search probes failed` and keeps every probe's `error` in `probes[]`.
- `stats` builds a null-prototype table, so provider names such as `__proto__` are safe, and its JSON includes `stats`, `probes` and the summary. A partial failure (for example 4 of 5 probes failed) exits 0 with `status:'degraded'`, so exit code alone hides near-total failure. The threshold is undocumented.
- `stats` "Avg ms" is the whole probe's latency attributed to every engine seen in it, not the engine's own latency. `hits` counts probes, not results. These labels mislead.
- `engines` returns observed engines and a probe-dependent set. An engine with no hits in these five fixed queries is absent, so it is not an inventory (D-11). The fixed probes (`technology`, `machine learning`, `latest`, `programming`, `nature`) are sent to the upstream engines on each run, and `stats`/`engines` take 5 sequential requests.
- `health` is a single-probe wrapper (`probe('health', …)`) and does not share the aggregate. Only `health` of the three has a single JSON shape (`ms`, `count`, `engines`, `unresponsive`); `stats` and `engines` expose `probes[]` with `label`.
- No test covers any aggregate path.

### G. UI and other findings

- **U-1.** `ui/csearch-main.js` (not declared in the manifest, exported by `ui/index.js`) still contains the synthetic state the original audit condemned: a fixed `25+` engine count, a fixed `9` category count, a hard-coded `ENGINE_GROUPS` list rendered with `engine-dot online` regardless of reality, a version string `v2.0.0` against package 2.2.0, a direct browser `fetch` to the instance (`/search?q=health`, 5 s) bypassing the owner CLI, and `innerHTML` insertion of configured category names. It is not mounted by the manifest, so it is dead or latent code that contradicts the "no fake fallback" requirement.
- **U-2.** `ui/csearch-settings.js` uses a hard-coded `ALL_CATEGORIES` list instead of the instance's categories. It omits `timeoutMs`, `deepResearchSteps` and `includeSnippets`, and renders an `autoSave` toggle that has no effect (D-12). It parses `result.output` or the returned object and unwraps `data`, which depends on the host runner's response shape (unverified). Like `csearch-main.js` it is not declared in the manifest.
- **U-3.** `home.js` discards the real failure: any exception or `ok:false` becomes "Unavailable evidence" and a generic "unavailable. Check the configured search instance." The reason (not configured, 403 JSON disabled, timeout, engine failures) never reaches the user. This was flagged under CS-AUTH and is still true. `showSources` slices to 12 and reports `Showing N of M`, which is correct. `status === 'empty'` renders "No sources returned." identical to a successful empty search, and degraded is flagged only for `degraded`. An `ok:true,status:'empty'` response and a failed response therefore display differently only by an error message that has no cause.
- **U-4.** `home.js` calls `deep` and shows only `data.results`. It never displays `report`, `keywords` or per-probe failures, so the CS-A4 report content is unused by the UI.
- **P-1.** `package.json` `files` lists `docs/QUICKSTART.md` and the screenshot but not `openwiki/`. That is fine. `ui/` covers all UI files including dead ones. `npm pack` was not rerun in this phase.
- **P-2.** `generator.mjs` swallows every `loadConfig` error into "configuration unavailable", so an Auth read failure, an invalid stored URL and a missing host look identical. The compile hook runs without a network call, as documented, and one test covers the unset and set cases. Host consumption of the string is unverified.

### H. Unverified claims (do not treat as accepted)

1. `--json` output reaching the caller through the real host runner and the runner's exit-code mapping. The audit says `plugin-runner-child.mjs` ignores returned `data` and uses stdout and exit code. Not re-read here.
2. Live behavior against an instance: structured results, 403 when JSON is disabled (cited from the SearXNG docs on 2026-11-05, not re-checked today), unresponsive-engine pairs, and timeout behavior.
3. `remember fact ... --tags` signature on the installed Total Recall, and the actual write.
4. Config replay through SSSS, the `readSharedEndpoint` Auth path, and a clean host install.
5. Scheduled `health` firing on its selected node (`invariants`: a cron line is not a running job), and the effect of `status.refresh_seconds:60`.
6. Compiler consumption of `generator.mjs`' string output (PIC-012/013).
7. Home mount, keyboard flow and the host `run` return shape the Home and settings assume.
8. 2026-11-05 and 2026-11-08 live outcomes (15 results, 2 to 4 failed engines, 1,044 ms) are recorded in the tracker as past events. They were not reproduced against the current HEAD.
9. The SearXNG API facts were taken from earlier audits. This phase made no network lookup, so official docs were not re-checked. Re-verify before implementation, as the standing rule requires.

### I. Registered findings for Phase 2 (priority)

| ID | Priority | Finding | Required work |
|---|---|---|---|
| A-007 | P1 | No tests cover `run()`, help, JSON mode, aggregates, deep or remember (D-4). CS-A1 cannot be accepted. | Create `cli.spec.mjs` per the PLAN, using a stubbed fetch and a fail-closed subprocess stub. |
| A-008 | P1 | No machine-readable failure kind; no `reachable:false`; raw timeout text (G-1). | Add an error `kind` and actionable messages. Test config, host, HTTP 403, bad JSON, timeout, engine failure and empty. |
| A-009 | P1 | Documentation says CS-A1/A2/A4 are open and the card exists, while the source and card differ (D-1–D-3, D-6–D-8). | Reconcile the five project files before the next implementation. |
| A-010 | P2 | Inert settings `deepResearchSteps`, `autoSave`, `includeSnippets` (D-12). | Implement or remove at source, with tests. |
| A-011 | P2 | Dead and fake-state UI `csearch-main.js`; settings UI hard-coded categories (U-1, U-2); Home hides failure causes and the deep report (U-3, U-4). | Decide fate of undeclared elements. Surface the `error` text and `report`. |
| A-012 | P2 | `config` JSON/usage inconsistency, `set --json`, destructive `reset` (G-6, D-10). | Reuse `parseOptions`, emit JSON for every config path, fix usage text. |
| A-013 | P2 | Deep research `unique()` slicing bug and the missing numbered citations and summary (D). | Fix, then test. |
| A-014 | P2 | `health` probes real upstream engines each refresh (G-3); `stats` latency and hit labels mislead; `engines` is not an inventory (F, D-11). | Use `/healthz` or `/config` where possible and relabel or rename. |
| A-015 | P3 | Manifest lacks flag schema, boilerplate `auth`/`deploy` blocks, empty `reuse`/`gate` lists, and no `capability.entry` (C, G-7). | Verify host requirements first, then correct or remove. |
| A-016 | P3 | OpenWiki is stale and wrong for this plugin (D-15). SKILL.md omits `--json` and the effects (D-13). | Regenerate OpenWiki from owning source. Update SKILL.md. |

**External operator gates (not closable by the agent in this checkout):** the installed-host, live-instance, memory-write, scheduled-health and compiler-consumption receipts in H.

**Impact:** Phase 1 finds the CS-A1 behavior substantially implemented in source and confirmed by a stubbed probe for help and for the missing-terms and unknown-command errors. It is **not accepted**: nothing automated exercises it, failures lack a stable machine-readable kind, and the project documents describe a deleted card. The audit is complete for Phase 1 and implementation was not started.
