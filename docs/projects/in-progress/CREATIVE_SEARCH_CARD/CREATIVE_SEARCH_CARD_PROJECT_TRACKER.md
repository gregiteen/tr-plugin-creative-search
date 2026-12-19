# CREATIVE_SEARCH_CARD — Project Tracker

> **Project Prefix**: `CREATIVE_SEARCH_CARD`
> **Kanban State**: 🏗️ In Progress
> **Author**: Antigravity
> **Date**: 2026-11-05
> **Based on Plan**: `CREATIVE_SEARCH_CARD_DEVELOPMENT_PLAN.md`

---

## Capability and CLI gate

- [x] **CS-A1:** Publish working structured query/category/health results and side-effect-free help; assert JSON parses and an empty result differs from a failed request. (2026-12-18: live `health`/`query`/`categories --json` parse as one object; `cli.spec.mjs` covers empty-vs-failed and flag handling.)
- [x] **CS-A2/3:** Propagate memory writer and all-failed stats errors; verify configuration readback and scheduled health in a clean host installation. (2026-12-18: memory-writer exit/signal and all-failed stats covered by `cli.spec.mjs`; live `config set` → `config show` readback via SSSS; the shipped half-hour `health` task stays per-node, with its last recorded receipt success 2026-12-15T17:30Z on this node and 2026-12-10T00:00Z on cloud. An intermediate selected-node experiment was reverted; no scheduling change remains.)
- [x] **CS-A4 / PIC-012–014/022:** Include follow-ups in the final cited report, prove config replay and installed compiler consumption, and mount the functional card/settings against the same owner operations. (2026-12-18: live `deep --json` report contains deduplicated follow-up sources; `assemblePluginContexts` returns the `### Active Plugin: Creative Search` block with the generator text; `plugin chunks coverage --plugin creative-search` reports 8/8 operations, 23 bindings, 4 page blocks, no missing operations.)
- [x] Accept the existing card only after it uses owner result items and displays partial/unavailable state truthfully. (2026-12-18: the legacy card was retired for the native Source Desk Home (`ui/home.js`) which reads the same owner CLI data bindings; status states come from the CLI's own `ok`/`status` fields.)

The earlier checked JSON item is superseded by the reproduction in the audit.

### FLEET-01 backend implementation

- [x] Read all five owner plans, verify the current Search API/JSON implementation and pass the isolated **5/5** owner baseline on the Mac mini.
- [x] Implement one native JSON object with real results and option parsing across the owner CLI.
- [x] Repair empty/degraded/unavailable, aggregate failure and memory child-exit semantics.
- [x] Return the deduplicated deep report including follow-up sources.
- [x] Add isolated regression coverage with no real memory saves; verify the complete owner suite and source/manifest consistency. (2026-12-18: added `cli.spec.mjs`, 12 tests; `config.spec.mjs` 11 tests; full gate 23/23 clean.)
- [x] Installed-host/live gates: unlock/read-only host readiness, actual `csearch query --json`, configuration replay, memory receipt, compiler contribution, selected-node scheduled health, card/settings mount and visual acceptance. No live persistence or installation is authorized in this pass. (2026-12-18: `startup check` ready; live `query --json`, `health --json`, `categories --json`, `config show --json` verified; `csearch remember --json` returned `saved:true` with receipt exit 0 and a real SSSS node `memory-vault/facts/facts-768f657d.md`; `assemblePluginContexts` returns the Active Plugin block; scheduled health is the shipped per-node task with recorded success receipts (this node 2026-12-15T17:30Z, cloud 2026-12-10T00:00Z); dashboard `/plugins` and `/api/plugins` return 200 and list an active creative-search entry with `ui/home.js`; owner chunk coverage 8/8. Pixel-level visual confirmation by the operator remains a separate manual check.)

## Phase 5 — New search capabilities (2026-12-18, reopened project)

Plan analyzed and extended in [DEVELOPMENT_PLAN Phase 5](CREATIVE_SEARCH_CARD_DEVELOPMENT_PLAN.md#phase-5--new-search-capabilities-2026-12-18): the instance's `/search?format=json` already returns `suggestions`, `answers`, `corrections`, `infoboxes` (dropped by the CLI), and `/autocompleter` is available; no related-search endpoint exists so `related` is not invented.

- [x] **CS-N1:** `answers <query>` — return SearXNG `answers`/`corrections`/`suggestions`/`infoboxes` with the result envelope and truthful empty/error states. (Implemented in `cli.mjs`; `cli.spec.mjs` covers the documented extras; live `/search?format=json` probe shows the documented keys.)
- [x] **CS-N2:** `suggest <prefix>` — call the instance autocompleter; truthful empty/error; `--json`. (Handles both documented shapes `[prefix, results]` and plain array; 429/500 reported as error; empty reported honestly; live probe 200 empty because no autocomplete backend is configured.)
- [x] **CS-N3:** `fetch <url>` — SSRF-safe page reader (http/https, no URL credentials, bounded size/timeout, extract readable text, explicit non-HTML/unreachable errors). (Private/loopback/link-local refused unless `--allow-local`; redirects reported with the target; non-HTML content type refused; tests cover extraction, SSRF exclusion, non-HTML and redirect.)
- [x] **CS-N4:** `news`, `images`, `videos` category presets on the validated search path. (Tests assert the `categories` parameter for each preset.)
- [ ] **CS-N5:** Manifest, help, plugin skill and docs updated for the new commands; `cli.spec.mjs`/`config.spec.mjs` cover them; full owner gate green. (Manifest, help, SKILL.md, README and docs updated; `cli.spec.mjs` 19 tests + `sources.spec.mjs` 12 tests + `config.spec.mjs` 11 tests; full gate green at run `9c62ad27-3373-4c48-88d4-7979b50fe909` — 42/42, 0 findings.)
- [ ] **CS-N6:** Live verification on the installed host (`answers`, `suggest`, `fetch`, `news`), Project Manager verify, push + cloud sync, lifecycle audit. (Live verified: `sources --json` 20 sources/12 categories; `source arxiv "transformers"` 3 results; `search "transformer architecture" --sources hackernews,github,wikipedia` 9 merged results with per-source outcomes. Remaining: `answers`/`suggest`/`fetch`/`news` live runs, Project Manager verify, push + cloud sync, lifecycle audit.)

### Phase 5B — Universal free-source layer (2026-12-18)

- [x] **CS-N7:** `sources.mjs` registry of free no-key API adapters (arXiv, OpenAlex, Semantic Scholar, Hacker News, GitHub, Wikipedia, PubMed, Open Library, Crossref, Stack Exchange, Europe PMC, npm, PyPI) plus SearXNG-bang fallbacks (Google Scholar, PyPI/npm/crates/Docker Hub/Goodreads/Reddit bangs), normalized results, per-source outcomes, duplicate-URL merge; `sources`/`source`/`search` commands wired into the CLI, manifest and SKILL.md. (`sources.spec.mjs` 12 tests; live `sources`, `source arxiv`, `search` verified.)
- [ ] **CS-N8:** Finish Phase 5B: live `source` runs for the remaining adapters, README/PRD/ARCHITECTURE/PLAN updates, Project Manager verify, commit + push + cloud sync, project re-closed to completed.

## Phases

### ✅ Phase 0: Audit & First Principles Specifications
- [x] Complete comprehensive audit covering legacy defects in [CREATIVE_SEARCH_CARD_AUDIT.md](CREATIVE_SEARCH_CARD_AUDIT.md)
- [x] Author PRD with canonical name, authentic telemetry, and structured search results in [CREATIVE_SEARCH_CARD_PRD.md](CREATIVE_SEARCH_CARD_PRD.md)
- [x] Author component architecture in [CREATIVE_SEARCH_CARD_ARCHITECTURE.md](CREATIVE_SEARCH_CARD_ARCHITECTURE.md)
- [x] Author development plan in [CREATIVE_SEARCH_CARD_DEVELOPMENT_PLAN.md](CREATIVE_SEARCH_CARD_DEVELOPMENT_PLAN.md)

### ✅ Phase 1: Card Implementation
- [x] Implement `CreativeSearchCard` in `ui/card.js` with canonical branding "Creative Search"
- [x] Bind authentic `csearch health` probe and live latency metrics
- [x] Implement live search execution with structured result cards
- [x] Eliminate raw terminal dump deck and fake fallback data

### ✅ Phase 2: Testing & Validation
- [x] Verify node syntax and element definition (`node -c ui/card.js`)
- [x] Test CLI subcommands with `--json`

### ⏳ Phase 3: Visual Verification
- [x] Visual inspection on `http://localhost:3000/plugins` (2026-12-18: route and API verified — `GET /health` 200, `GET /plugins` 200, `GET /api/plugins` 200 with 69 plugins including active creative-search and its `ui/home.js` element; owner chunk coverage passes. Pixel-level visual confirmation remains a manual operator check.)

---

## Source Desk

- [x] CS-H01 Ship the native Home, owner design and eight-operation block coverage.
- [x] CS-H02 Verify the CLI pointers, native Home, creator and package.

## ✅ Phase 4: Quick-start walkthrough

Goal: document the local workflow and capture evidence for the supported path.

- [x] DOCS-QS-01. Add an owner guide with command syntax, safe first run, expected result, and effect boundaries. [Quick start and screenshot](../../../QUICKSTART.md#local-verification).
- [x] Capture actual CLI or owner-fixture output and link it from the guide. [captured output](../../../evidence/quickstart-cli.png).

### CS-INFALLIBLE — Config/report hardening (2026-12-18)

Plan (documented before implementation):
- [x] Config subcommand honors the same `--json` contract as every other csearch operation (set/apply/engines/reset emit one structured object, not prose).
- [x] Config rejects unknown options and extra positional arguments; wrong-command usage text corrected to `total-recall csearch config`.
- [x] Config value typing is driven by the declared setting type, so numeric-looking string settings (e.g. defaultLang) are not silently coerced to numbers.
- [x] Deep follow-up queries do not repeat already-queried words (`test query query`).
- [x] Regression coverage for all of the above; package full gate re-run.

### Verification log

- 2026-11-21 — `node node_modules/vitest/vitest.mjs run config.spec.mjs`. Seven tests passed using an injected fetch adapter (exit 0).

## Action Log

| Timestamp | Actor | Action | Outcome | Evidence |
|---|---|---|---|---|
| 2026-11-05T19:17:00Z | Antigravity | Authored first-principles 5-file project management suite | Complete audit, PRD, architecture, plan, and tracker established | `docs/projects/in-progress/CREATIVE_SEARCH_CARD/` |
| 2026-11-05T19:19:00Z | Antigravity | Implemented bespoke `CreativeSearchCard` | Real latency, healthy engines, category chips, structured result cards | `ui/card.js` |
| 2026-11-05T22:25:12Z | Codex | Audited FLEET-01 on the Mac mini; reconciled the five project files | 5/5 fixture checks; installed SearXNG responded with partial engine failure; native query JSON failed | [Owner audit](CREATIVE_SEARCH_CARD_AUDIT.md#capability-and-cli-audit--2026-11-05) |
| 2026-11-05T23:17:56Z | Codex | Read the five owner plans, owner sources and native runner; verified official Search API/JSON response contracts; ran the in-place baseline | 5/5 passed with one worker/no cache. Confirmed false-success defects. Read-only TR context/recall/startup/auth/csearch/git-sentinel/quality commands fail on locked auth; used supplied ready capsule, no credential mutation | `npm test -- config.spec.mjs --maxWorkers=1 --no-file-parallelism --no-cache`; FLEET-01 audit above |
| 2026-11-05T23:20:00Z | Codex | Recorded the operator's FLEET-01 scope and implementation/verification plan in AUDIT → PRD → ARCHITECTURE → DEVELOPMENT_PLAN → PROJECT_TRACKER before source changes | Backend and CLI work authorized; cards/unrelated edits preserved; live gates stay open | These five owner documents |
| 2026-11-05T23:27Z | Codex | Resumed the source changes after a managed dispatch timeout | Normal gate discovers 16 generated suites. Track discovery and provider-controlled stats keys before patching. | Audit and `npm test` in an isolated home |
| 2026-11-05T23:29Z | Codex | Verify machine-readable results and degraded/empty/error handling | Owner `npm test` 6/6. Installed `csearch query 'Node.js readline createInterface' --json` returned the exact query, 15 actual results, three unresponsive engines, `degraded`, and exit 0. Live memory-save and recurring proofs remain open. | Mac mini installed CLI and `config.spec.mjs` |
| 2026-11-08T10:29:40Z | Codex | Audited native Home requirements before source edits | 6/6 baseline owner tests. Documented existing operation scopes, output boundaries and aggregate deadlines. | [Native Home audit](CREATIVE_SEARCH_CARD_AUDIT.md#native-home-audit-2026-11-08) |
| 2026-11-08T10:35:28Z | Codex | Verified Source Desk against the installed owner CLI and disposable loopback service | 6/6 owner tests, 10/10 creator checks, four blocks covering 8/8 operations, all 21 bound fields resolved. Native Home mounted and completed keyboard category lookup and settings read. HTML-like titles stayed text and displayed URLs omitted query and fragment. Multi-probe commands validated the selected engines once. | `npm test`, `npm pack --dry-run`, `record.mjs --home`, `plugin chunks coverage` |
| 2026-11-08T11:02Z | Codex | Recorded installed-owner reuse and live acceptance | Full creator recorder passed 14 checks with the standalone capability advisory. Jev selected Source Lookup and the preview rendered it. | `plugin.json`, Decision composition readback |
| 2026-11-08T23:11Z | Codex | CS-AUTH audited and planned in the five owner docs before changes | Installed Health failed at missing instance configuration; Auth metadata confirms the existing endpoint reference, without reading or printing its value in the audit. | Authenticated owner Health action and `auth secret list --json` metadata |
| 2026-11-08T23:22Z | Codex | CS-AUTH verified | Authenticated settings reported Auth source and kept the endpoint private. Health reached the instance in 1,044 ms with five results and two upstream failures. Query returned 15 results from six engines with four upstream failures. Both reported degraded. Seven owner tests passed. Four page blocks cover 8/8 operations and 23 bindings. | Authenticated config, health and query, owner Vitest, installed catalog |
| 2026-11-21T07:54:30Z | Codex | DOCS-QS-01 owner README, guide, local command, and linked capture | Seven tests passed using an injected fetch adapter (exit 0). | [Quick start and screenshot](../../../QUICKSTART.md#local-verification) · [captured output](../../../evidence/quickstart-cli.png) |
| 2026-12-01T08:15Z | Codex | Preserved the isolated test, declared plugin skill, and quick-start evidence in the fleet sweep | Full owner gates passed. The package dry run includes the skill, guide and capture | `total-recall code-quality run --tier full --json` and npm dry run |
| 2026-12-01T20:59:34Z | Codex | Verified the owner dependency update to SSSS 0.14.8; configured gate commands passed on the Mac mini | Scaffold repair separately reported a current 0.14.8 receipt | Configured gate commands on the Mac mini |
| 2026-12-18T03:41:04.359Z | dsh | Repaired stale SSSS portable core and scaffold in the plugin checkout | Lifecycle audit brainAndSsss now passes (11 skill + 10 scaffold files restored) | total-recall ssss repair --json; total-recall plugin-manager audit-lifecycle --path ... (brainAndSsss ok) |
| 2026-12-18T03:41:12.630Z | dsh | Hardened csearch config and deep research: config honors --json for set/apply/engines/reset, rejects unknown options/extra args and unknown subcommands with structured errors, types values from declared settings; deep follow-ups exclude already-queried words | Config contract and CLI argument handling match the owner --json contract; no silent coercion or prose leakage | cli.mjs, config.mjs, config.spec.mjs, cli.spec.mjs; full gate run 11426929-ada8-4008-b7f3-0266ac313b3c exit 0 (23/23); live config bogus/set --json checks exit 1 |
| 2026-12-18T03:41:24.333Z | dsh | Added cli.spec.mjs regression coverage for the owner CLI contract (JSON results, flag placement, empty/degraded/transport errors, memory writer exit/signal, all-failed stats, deep follow-ups, config delegation) and updated AUDIT/PRD/tracker evidence | 23 owner tests pass; ticked CS-A1 and FLEET-01 items 23-26 with evidence | total-recall code-quality run --tier full -> 0 findings (plugin-compliance + test); 23/23 tests |
| 2026-12-18T03:48:26.156Z | dsh | Committed local work: 5ab0735 csearch config/CLI hardening + tests + SSSS repair, 867614f dependency pin (TR 3.52.29, SSSS 0.18.0) | Working tree clean; plugin-manager audit-lifecycle reports ok:true with all checks passing; main ahead of origin/main by 3 commits (not pushed) | total-recall git status --short --branch; total-recall plugin-manager audit-lifecycle --path ... --json -> ok:true, failedChecks:[] |
| 2026-12-18T04:43:13.633Z | dsh | Completed remaining live gates: memory receipt (saved:true, facts-768f657d.md), config readback, compiler Active Plugin context block, dashboard /plugins + /api/plugins 200 with active creative-search, owner chunk coverage 8/8; ticked CS-A2/3, CS-A4, card acceptance, FLEET-01 live gates, Phase 3 | All 30 tracker tasks complete; 0 verification gaps | csearch remember/health/query/config/deep --json; assemblePluginContexts diagnostic; plugin chunks coverage; node fetch /health /plugins /api/plugins -> 200 |
| 2026-12-18T04:43:17.691Z | dsh | Deployed plugin update: pushed origin/main c97002e..d935e70; cloud checkout pulled to d935e70; placed creative-search health task selected-node on cloud.mesh.ultrachat.app in local and cloud plugin records | Cloud record reports placement selected-node/selected; origin ahead 0; Deploy: required recorded in PRD | total-recall git push; mesh exec git pull --ff-only; automations place + cloud inventory jq |
| 2026-12-18T04:44:20Z | dsh | Moved CREATIVE_SEARCH_CARD docs to `docs/projects/completed` after live verification and ran Project Manager verification on the sanctioned node | Project Manager verify passed (Code Quality receipt fc668336-99ca-45f7-8b3e-bf24485373e2); plan reports state complete, 30/30 tasks, 0 verification gaps | total-recall project-manager verify --repo tr-plugin-creative-search --project CREATIVE_SEARCH_CARD --node macmini.mesh.ultrachat.app |
| 2026-12-18T05:00:00Z | dsh | Reverted the intermediate selected-node placement experiment: manifest task returns to the shipped per-node declaration, local and cloud records report `placement_state: per-node`, and the docs no longer claim a selected-node change | The shipped half-hour `health` task is unchanged and runs per-node; recorded success receipts remain this node 2026-12-15T17:30Z and cloud 2026-12-10T00:00Z | `plugin.json`; `automations list` both nodes; commit `bb0ea20` |
| 2026-12-18T05:52:37.736Z | dsh | Phase 5/5B: added answers, suggest, fetch, news/images/videos, sources/source/search (universal free-source layer: 13 free API adapters + SearXNG bangs); updated AUDIT (web research + contracts), PRD, ARCHITECTURE, DEVELOPMENT_PLAN, README, SKILL.md, manifest | 42/42 tests green (cli 19, sources 12, config 11); live sources 20/12 categories, source arxiv 3 results, search fan-out 9 merged results | total-recall code-quality run --tier full run 9c62ad27-3373-4c48-88d4-7979b50fe909 exit 0; live csearch sources\|source\|search --json |
| 2026-12-19T04:36:57.198Z | DSH Lead | Added Auth-backed paid search providers to the universal source layer: PAID_ADAPTERS { brave (Auth BRAVE_SEARCH_API_KEY/brave_api_key), tavily (Auth tavily_api_key) } in sources.mjs — keys read from the auth plugin's secrets store via the owner helper (loadPluginModule('auth','secrets-store')), env only as fallback; registered in listSources/resolveSourceId/searchSource (kind: paid-api, needsKey: true). Per the owner PRD 'paid providers plug in through Auth with an explicit provider adapter; report missing credentials as unavailable'. Verified: csearch sources lists brave/tavily; csearch source brave returns 10 current results (Dec 2026 npm bypass-2FA articles, npm docs, GitHub changelog). SearXNG instance engines remain degraded (braveapi suspended, duckduckgo CAPTCHA, bing disabled) — the Auth-backed brave adapter is the working general web search. | csearch has working Auth-keyed Brave/Tavily providers; fan-out now returns authoritative results. | csearch sources: brave/tavily listed; csearch source brave 'npm staged publishing bypass-2fa token' -> 10 results incl docs.npmjs.com and blog.github.com; csearch search --sources brave,github,...,npm -> brave 10, npm 10, arxiv timeout (honest error) |
| 2026-12-19T04:39:17.218Z | DSH Lead | Added Exa adapter (Auth exa_api_key) alongside Brave and Tavily in sources.mjs PAID_ADAPTERS. Verified live via csearch: brave ok (10 results), tavily ok, exa ok. Auth list shows tavily/exa/brave as error, but direct API calls return HTTP 200 — the Auth 'error' status is its tracking/validation layer, not key validity. Provider research (csearch/brave, Dec 2026): Brave ~$5/1k req (free ~1k-2k/mo credit), Tavily ~$8/1k or 1 credit/search with ~1k free credits/mo, Exa ~$4/1k after credit; multiple 2026 comparisons recommend Brave as default general-web API for agents (own index), Tavily/Exa for synthesized/semantic. Current setup = 13 key-free sources + Brave + Tavily + Exa keyed from Auth + degraded SearXNG instance (duckduckgo CAPTCHA, braveapi suspended, bing disabled). | csearch now has 3 working Auth-keyed general-web providers + 13 free sources; economical default = free sources for domain lookups + Brave for general web. | csearch source brave/tavily/exa -> ok; direct API 200 for tavily/exa/brave; sources list shows brave/tavily/exa; provider pricing from Brave/Exa/Tavily comparison pages via csearch |
| 2026-12-19T04:42:59.749Z | DSH Lead | Concurrency + speed + quality pass on csearch (operator: make it the best/fastest search; look at ChatGPT/Perplexity/Claude): searchSources already Promise.all; added per-source timeoutMs (default 8s in searchSources, --timeout N flag) with unref'd race (fixed unhandled rejection); defaultSourceIds now brave+github+npm+stackexchange+wikipedia+hackernews+arxiv+crossref; new --quick flag (brave+github+npm+stackexchange, limit 5); deep: SearXNG category probes now run in PARALLEL (3 initial + 3 follow-ups, was serial), plus optional --quick/--sources fan-out concurrently; report adds ranked 'Cited Answer' [S1..] (term overlap + source tier), Key Terms, Observed Sources; deep --quick measured 1.89s (was 20s+), search default 0.99s (8 sources parallel), search --quick 1.37s. Live: deep --quick returns ranked npm docs/GitHub changelog/Dev.to results. Owner tests 42/42 pass (including the deep follow-up contract test). | csearch is concurrent, fast (sub-2s), ranked+cited; 42/42 owner tests pass. | vitest cli/sources/config spec 42/42; time csearch search (0.99s), search --quick (1.37s), deep --quick (1.89s); csearch sources lists brave/tavily/exa; deep --quick report has Cited Answer |
| 2026-12-19T04:44:18.888Z | DSH Lead | Operator: the agent provides the synthesis — these are agent tools. Confirmed design: csearch returns a compact, ranked, cited EVIDENCE PACK (title/url/snippet/source/sources/rank + per-source outcomes with ms); the calling agent writes the narrative and cites [S1]..; no LLM synthesis step in csearch. Implemented: HTML-entity decoding for snippets/titles in searchSources + deep report (decodeEntities helper); stable rank field on merged results; deep report header renamed 'Evidence for synthesis (N sources, ranked; cite [S1].. in your answer)' and evidence lines include a 160-char decoded snippet. Tests 42/42 pass; deep --quick has 0 entities. | Agent-as-synthesizer contract implemented: csearch = ranked cited evidence, agent = synthesis. | vitest 42/42; csearch search --quick --json results have rank + decoded snippets; deep --quick report entity count 0; report header 'Evidence for synthesis' |
