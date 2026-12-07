---
title: Source Desk UI
description: Source Desk uses the Total Recall host bridge for searches and diagnostics, with SSSS chunks that describe four workflows.
type: architecture
tags: [creative-search, ui, source-desk, ssss]
---

# Source Desk UI

The manifest registers `home` as a panel with tag `tr-creative-search-home`, module `ui/home.js`, and design tokens in the root `DESIGN.md`. The component builds its controls on mount. Search and diagnostics run in response to user actions through `this.host.run(command, args)` with `--json`. The panel allows one pending request at a time and disables the buttons while it runs. [Plugin manifest](../../plugin.json), [Source Desk design](../../DESIGN.md), [Home source](../../ui/home.js)

| Source Desk action | Command passed to the host |
| --- | --- |
| Search or Enter | `query --json -- <terms>` with the initial “Instance defaults” option, or `categories --json -- <category> <terms>` with a selected category |
| Load categories | `categories list --json` |
| Run deeper research | `deep --json -- <terms>` |
| Check connection | `health --json` |
| Observed engines | `engines --json` |
| Engine statistics | `stats --json` |
| Read settings | `config show --json` |

Source Desk uses the CLI's configured category defaults when the selector is left at “Instance defaults.” Deeper research uses the CLI's own probe categories. The query input permits up to 500 characters. The category selector accepts up to 40 distinct strings of at most 100 characters and discards blank entries. [Home source](../../ui/home.js), [CLI](../../cli.mjs)

The panel displays up to 12 results in response order, with titles capped at 240 characters and excerpts capped at 320. Source addresses are plain text, capped at 240 characters, and use the origin and path of credential-free HTTP(S) URLs. The panel shows an empty message, a warning when displayed results are degraded, or an unavailable message on failure. Read settings displays the endpoint source or absence, language, result limit, and timeout. Diagnostics display up to 16 entries. The footer sends operators to the terminal for `total-recall csearch remember`. [Home source](../../ui/home.js)

## SSSS workflow chunks

All four files declare `type: ui-chunk:chunk`, `plugin: creative-search`, and `surfaces: [page, right]`. Their operation and data declarations are as follows.

| Chunk | Panel field | Declared operations and data |
| --- | --- | --- |
| [Source lookup](../../ui/chunks/source-lookup.md) | `home` | `query` binds status, count, and observed engines. `categories` binds categories and count. |
| [Research trail](../../ui/chunks/research-trail.md) | `home` | `deep` binds status, source count, observed engines, and the first probe's categories. |
| [Engine evidence](../../ui/chunks/engine-evidence.md) | `home` | `health` binds status, reachability, and duration. `engines` binds count and observed engines. `stats` binds status and the first probe's label and duration. |
| [Search memory](../../ui/chunks/search-memory.md) | Omitted | Declares `config` and `remember`. Its data binds only `config` fields for language, result limit, timeout, categories, endpoint readiness, and endpoint source. |

The lookup chunk declares `categories:/count`. The category **search** response includes `count`, and the category **list** response has `ok`, `status`, and `categories`. The research chunk's `deep:/sources` value is a count. [Source lookup chunk](../../ui/chunks/source-lookup.md), [research trail chunk](../../ui/chunks/research-trail.md), [CLI](../../cli.mjs)

## Separately exported components

The package also contains `ui/index.js`, which exports `CSearchMain` and `CSearchSettings`. The separately exported `csearch-main` overview builds a static engine-group display and, if given an instance URL, directly fetches `/search?q=health&format=json&categories=general` with a five-second timeout. [UI exports](../../ui/index.js), [overview component](../../ui/csearch-main.js)

The `csearch-settings` component calls `this.host.run('config', args)`. It loads `show --json` and requests `engines --json` only when the returned `searxngUrl` is nonempty. An Auth-resolved endpoint is redacted in that response, so it does not trigger a catalog load in this component. The controls cover a fixed category list, the loaded engine catalog, instance URL, language, an auto-save setting, and a result slider from 5 to 50 in steps of 5. Saving calls `apply <JSON> --json`. Resetting calls `reset --json` and clears the displayed engine catalog. Both emit `settings-changed` after a response with a categories array and show a notice for errors. The auto-save control persists a setting, while the CLI invokes the memory writer only through `remember`. [Settings component](../../ui/csearch-settings.js), [configuration source](../../config.mjs), [CLI](../../cli.mjs)

See [plugin runtime](core-agent.md) and [search settings](../concepts/search-settings.md).
