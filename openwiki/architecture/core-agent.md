---
title: Creative Search plugin runtime
description: Creative Search delegates host services to Total Recall and implements metasearch through its own command handler.
type: architecture
tags: [creative-search, total-recall, cli, configuration]
---

# Creative Search plugin runtime

The former core agent page described an OpenWiki kernel. This repository contains no OpenWiki core agent implementation. Its [package](../../package.json) and [plugin manifest](../../plugin.json) define a Creative Search plugin for Total Recall.

- **Command dispatch.** The host namespace is `csearch`, and the manifest points to `./cli.mjs`. Its eight registered operations include six reads and two writes, `config` and `remember`. The handler processes help before loading settings. Search commands resolve the configured endpoint and use shared request and result handling. `config` delegates to `config.mjs`. [Plugin manifest](../../plugin.json), [CLI](../../cli.mjs), [configuration source](../../config.mjs)
- **Settings and Auth.** The configuration module reads and patches `search_config` through the native host's plugin store for `creative-search`. It consults shared Auth for `SEARXNG_URL` when the environment and stored settings supply no endpoint. `config show` reports whether the endpoint is configured and redacts its value when it came from Auth. [Configuration source](../../config.mjs)
- **Compilation.** The manifest declares `./generator.mjs` with `auto: true`. `generateContext(host)` loads settings and returns text for a configured endpoint, an unset endpoint, or unavailable configuration. It does not issue a SearXNG request. [Plugin manifest](../../plugin.json), [generator](../../generator.mjs)
- **Health.** The manifest declares a task named `Creative Search health check` that runs `health` on the schedule `*/30 * * * *`. It also declares a 60-second status refresh for the same command. The command is a search probe with query `health`, category `general`, and a five-result cap. [Plugin manifest](../../plugin.json), [CLI](../../cli.mjs)
- **Memory.** `remember` calls the native Total Recall memory CLI after a search returns results. The child process result determines whether the save succeeded. The manifest marks this operation as a write with sensitive output. [CLI](../../cli.mjs), [plugin manifest](../../plugin.json)
- **UI.** The manifest registers one Home panel, `tr-creative-search-home`. Its controls run commands on the host bridge. The manifest also declares Auth session verification with `passkey` and `google-oauth2`. [Plugin manifest](../../plugin.json), [Home source](../../ui/home.js), [Source Desk UI](ui.md)
- **Agent skill.** The manifest declares the `creative-search` skill, which lists the eight `csearch` commands. [Plugin manifest](../../plugin.json), [packaged skill](../../skills/creative-search/SKILL.md)

See [search settings](../concepts/search-settings.md) and [search commands and results](../concepts/search-operations.md) for defaults and output details.
