---
title: Creative Search quickstart
description: Run a first search through a configured SearXNG instance and interpret the result.
type: guide
tags: [creative-search, csearch, quickstart]
---

# Creative Search quickstart

Creative Search runs as a Total Recall plugin. The installed command namespace is `csearch`. Start by listing the commands. Help returns before the CLI reads settings or sends a request. [Plugin manifest](../plugin.json), [CLI](../cli.mjs)

```sh
total-recall csearch --help
```

Creative Search has no default instance. To set an instance in the host plugin record, replace the example URL below with your approved endpoint. The runtime also accepts `SEARXNG_URL` and can fall back to the shared Auth record. [Configuration source](../config.mjs)

```sh
total-recall csearch config set searxngUrl https://search.example.org
total-recall csearch config show --json
```

The next command sends the terms to SearXNG, which may contact its search engines. Use a non-sensitive query for this first search. The endpoint must serve JSON search results. The command reports `ok` for results without reported engine failures, `empty` for a clean no-hit response, `degraded` for results with engine failures, or `error` when the request fails or a no-hit response reports engine failures. [Owner quickstart](../docs/QUICKSTART.md), [CLI](../cli.mjs)

```sh
total-recall csearch query --categories science "public example query" --json
```

Use `total-recall csearch remember <terms>` when you intend to run a search and save its results to Total Recall memory. The [owner quickstart](../docs/QUICKSTART.md#local-verification) includes a captured run of the local test fixture, which uses simulated SearXNG responses. [CLI](../cli.mjs), [configuration tests](../config.spec.mjs)

- [Search commands and results](concepts/search-operations.md) explains categories, research, diagnostics, and save receipts.
- [Search settings](concepts/search-settings.md) lists the accepted values and endpoint precedence.
- [Source Desk UI](architecture/ui.md) describes the host panel and workflow chunks.
- [Development and verification](architecture/development.md) covers the shipped skill, tests, and package pins.
- [Wiki index](index.md) links to all sections.
