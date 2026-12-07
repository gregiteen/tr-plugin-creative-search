---
title: Development and verification
description: This reference records the package pins, shipped skill and quickstart, and configured local quality checks.
type: reference
tags: [creative-search, packaging, dependencies, vitest]
---

# Development and verification

## Package and skill

At commit `71bb04b0bdfae300e207ba6cba79ae38c89f45e9`, `tr-plugin-creative-search` is an ES module package at version `2.2.0`. It pins `@gregiteen/ssss-cli` to `0.14.8` and overrides `@ssss/cli` with `npm:@gregiteen/ssss-cli@0.14.8`. The development dependencies declare `total-recall-brain` at `3.52.20` and Vitest at `^4.1.10`. The `ssss` script invokes `ssss`. The committed declaration can be read with `total-recall git show 71bb04b0bdfae300e207ba6cba79ae38c89f45e9:package.json`. [Package manifest](../../package.json)

The plugin manifest registers the `creative-search` skill at `./skills/creative-search/SKILL.md`. The skill lists the eight `csearch` subcommands and declares version `2.2.0` and `repo_scoped: false`. The npm package includes the skill, the owner quickstart and its captured output, the plugin manifest, root design, UI tree, CLI, configuration, and compile generator. The README links to the owner quickstart. [Plugin manifest](../../plugin.json), [skill](../../skills/creative-search/SKILL.md), [package manifest](../../package.json), [README](../../README.md), [owner quickstart](../../docs/QUICKSTART.md), [captured output](../../docs/evidence/quickstart-cli.png)

## Configured checks

| Tier | Check ID | Command |
| --- | --- | --- |
| `fast` | `plugin-compliance` | `total-recall code-quality plugin-check` |
| `full` | `test` | `npm run test` |

The quality configuration uses the JavaScript toolchain, a global lock, and a 45-minute stale-lock threshold. The `test` script runs `vitest run --exclude '**/.*/**'`, excluding suites under dot directories. [Quality gate configuration](../../.agent/skills/code-quality/config.json), [package manifest](../../package.json)

The context-generation test stubs `fetch`, clears `TR_PACKAGE_ROOT` and `SEARXNG_URL` to exercise unavailable configuration, then supplies an example URL and a temporary empty brain using the packaged Total Recall host. It checks that configuration is reported in the second case and that neither call invokes `fetch`. Test cleanup restores the stubbed globals and environment and removes the temporary brain. The other cases cover endpoint precedence and validation, request bounds, result states, and the configured engine catalog with fake responses. [Configuration tests](../../config.spec.mjs), [generator](../../generator.mjs)

The owner quickstart records seven passing tests from `node node_modules/vitest/vitest.mjs run config.spec.mjs` and links the captured output. That run used injected fetch responses, so it supplies evidence for the local code paths without exercising a live SearXNG provider. The project tracks installed-host and live-instance acceptance separately. [Owner quickstart](../../docs/QUICKSTART.md#local-verification), [configuration tests](../../config.spec.mjs), [project tracker](../../docs/projects/in-progress/CREATIVE_SEARCH_CARD/CREATIVE_SEARCH_CARD_PROJECT_TRACKER.md)

## OpenWiki inputs

The managed root `.openwikiignore` lists lockfiles, generated instructions, and copied skills among the exclusions. The repository ignores the local `openwiki/.last-update.json`, `openwiki/.refresh-attempt.json`, and `openwiki/.run.json` files. [OpenWiki ignore configuration](../../.openwikiignore), [Git ignore configuration](../../.gitignore)

See [plugin runtime](core-agent.md) and the [wiki quickstart](../quickstart.md).
