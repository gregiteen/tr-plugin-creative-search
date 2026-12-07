---
title: Search settings
description: This reference describes how Creative Search validates and stores settings, resolves the endpoint, and selects engines.
type: reference
tags: [creative-search, configuration, searxng, auth]
---

# Search settings

Creative Search stores settings in `search_config` in its Total Recall SSSS plugin record. Reads fill in missing values from the defaults below. [Configuration source](../../config.mjs)

## Endpoint precedence

1. A nonempty `SEARXNG_URL` in the process environment.
2. The stored `searxngUrl` setting.
3. The shared Auth `SEARXNG_URL` record, if present.

The built-in URL is empty. An explicit URL must use HTTP(S) without embedded credentials, a query, or a fragment. Validation removes a final slash. An Auth read error or invalid Auth URL produces a configuration error. `config show --json` returns `endpointConfigured` and `endpointSource` (`environment`, `settings`, `auth`, or `unset`). It emits an empty `searxngUrl` for an Auth-sourced endpoint. [Configuration source](../../config.mjs)

## Defaults and validation

| Setting | Default | Accepted values or behavior |
| --- | --- | --- |
| `searxngUrl` | `""` | Empty or a valid instance URL |
| `defaultLang` | `"en"` | Nonempty string |
| `maxResults` | `15` | Integer from 1 to 100 |
| `categories` | `["general", "science"]` | Array of nonempty category names |
| `engines` | `[]` | Array of engine names starting with an ASCII letter or digit, followed by up to 99 letters, digits, spaces, periods, underscores, or hyphens |
| `timeoutMs` | `10000` | Integer from 100 to 60000 milliseconds |
| `deepResearchSteps` | `3` | Integer from 1 to 5 |
| `autoSave` | `false` | Boolean |
| `includeSnippets` | `true` | Boolean |

The settings store validates and persists `deepResearchSteps`, `autoSave`, and `includeSnippets`. The search handler derives deep research probes from fixed categories and extracted terms, writes to memory only for `remember`, and uses provider `content` for excerpts when present. [Configuration source](../../config.mjs), [CLI](../../cli.mjs)

## Commands

| Command after `total-recall csearch` | Behavior |
| --- | --- |
| `config show [--json]` | Returns effective settings and endpoint metadata. Bare `config` prints the text view. Include the action name to request JSON. |
| `config set <key> <value>` | Updates one stored setting and prints a text confirmation. Pass comma-separated values for `categories` or `engines`. |
| `config apply <JSON>` | Merges a settings object into the stored record, validates it, and prints the updated settings as JSON. |
| `config engines` | Requests `<instance>/config` and returns its categories and configured engines as JSON, including each engine's name, categories, and enabled flag. |
| `config reset [--json]` | Writes the built-in defaults back to the record. With `--json`, prints the stored defaults, before endpoint resolution. |

Read commands use effective settings after endpoint resolution. Setting, applying, and resetting values operate on the stored record. To check which endpoint takes effect after a write, run `config show --json`. [Configuration source](../../config.mjs)

An empty engine selection lets the instance choose its engines. With an explicit selection, search checks each name for an exact match in the instance's configured engine list and prefixes the query with `!<engine>` terms, replacing spaces in each name with underscores. The check accepts matching names regardless of the returned enabled flag. [Configuration source](../../config.mjs), [CLI](../../cli.mjs)

See [search commands and results](search-operations.md) for the caps and defaults used by individual operations.
