---
title: Search commands and results
description: This reference explains search syntax, result states, research probes, and memory receipts.
type: reference
tags: [creative-search, csearch, searxng, memory]
---

# Search commands and results

Use `total-recall csearch <subcommand>`. Search and diagnostic commands accept `--json` for one structured object. Put flags before `--` to pass subsequent tokens, including tokens that begin with a dash, as literal terms. `query` accepts both `--categories <cats>` and `--categories=<cats>` with comma-separated categories. See the [config commands](search-settings.md#commands) for their individual output formats. [CLI](../../cli.mjs)

| Command after `total-recall csearch` | Behavior |
| --- | --- |
| `query [--categories <cats>] <terms>` | Searches using the selected or configured categories. The cap comes from `maxResults`, which defaults to 15. |
| `categories [list]` | Reads categories from the instance's `/config` endpoint. |
| `categories <cat1,cat2> <terms>` | Searches the selected categories with a 25-result cap. |
| `deep <topic>` | Runs initial and follow-up probes and returns a cited report. |
| `health` | Runs a `health` search in `general` with a five-result cap and reports elapsed milliseconds. |
| `engines`, `stats` | Run the five probes below with up to 10 results per probe. `engines` reports names observed in the result items. `stats` groups observations and failures by engine. Both include their probe records and timings in JSON. |
| `remember <terms>` | Searches using configured categories with a cap of the smaller of `maxResults` and 50, then saves the resulting citations if there are hits. |
| `config` | Inspects or changes [search settings](search-settings.md) and reads the configured engine catalog. |

The search handler sends a GET to `<instance>/search` with `q`, `format=json`, `language`, and a `categories` parameter when nonempty. It applies the configured timeout and slices the returned results to the command's cap. An HTTP 403 adds guidance to check `search.formats` and instance access. [CLI](../../cli.mjs), [configuration source](../../config.mjs)

## Result states and evidence

| Status | Meaning |
| --- | --- |
| `ok` | Results arrived without reported engine failures. For category listing, the instance supplied at least one category. |
| `empty` | A search or aggregate had no results and no reported failures, or the category list was empty. |
| `degraded` | A search returned results and reported engine failures, or a multi-probe command had at least one successful probe along with a failed or degraded probe. |
| `error` | The request or response failed validation, zero results arrived with reported engine failures, or every probe failed. An explicit memory write can also fail after a successful search. |

The response collects observed engine names from the returned result items and retains reported failures in `unresponsive`. A no-hit response with a failure report cannot establish that every configured engine failed. The `reachable` field can be true on an HTTP or response-validation error because the instance still responded. The `ok`, `empty`, and `degraded` statuses exit 0. Errors exit 1 by default, and `remember` propagates a memory writer exit code from 1 to 255. [CLI](../../cli.mjs)

## Engine diagnostics

`engines` and `stats` run the following probes sequentially. When engines are selected, the command checks the configured inventory once and shares the selection across probes. Use `config engines` to retrieve the configured inventory itself. [CLI](../../cli.mjs), [configuration source](../../config.mjs)

| Category | Query | Probe label |
| --- | --- | --- |
| `general` | `technology` | General Web |
| `science` | `machine learning` | Science |
| `news` | `latest` | News |
| `it` | `programming` | Development |
| `images` | `nature` | Images |

In `stats`, each probe contributes one hit per observed engine and one error per engine with a reported failure. Each hit adds that probe's full duration to the engine's `totalMs`. The text view divides that total by hits and rounds to the nearest millisecond. [CLI](../../cli.mjs)

## Deep research and memory

`deep` first searches `general`, `science`, and `news` separately with up to 10 results per probe. It records every initial source key, using the URL or the title if the URL is missing, then retains up to 10 unique initial sources. It extracts up to five frequent terms from the retained titles and snippets and appends up to three of those terms to the original query in separate `science,general` searches with five results per probe. It adds up to eight follow-up sources whose keys are new across both passes. The JSON includes the source count, results, keywords, observed engines, individual probes, and a Markdown report that includes failed probes and reported engine failures. [CLI](../../cli.mjs)

`remember` formats results as citations and runs the native `remember fact` command with tags `csearch,<query-slug>`. It submits up to 8,000 characters of citation text. It uses `TR_CLI` if provided, otherwise `bin/total-recall.mjs` under `TR_PACKAGE_ROOT`, and gives the child process 15 seconds. A clean empty search returns `saved: false` without invoking the writer. With hits, the JSON contains `saved` and the child receipt, including its exit code, signal, and captured output when available. A zero exit code without a spawn error or signal confirms the save. The manifest marks the operation's output sensitive. [CLI](../../cli.mjs), [plugin manifest](../../plugin.json)

See the [quickstart](../quickstart.md) for a first query and [Source Desk](../architecture/ui.md) for the host panel.
