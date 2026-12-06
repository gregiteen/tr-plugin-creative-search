---
name: creative-search
description: "SearXNG-powered creative metasearch with categories, deep research, and memory integration."
version: 2.2.0
repo_scoped: false
---

# Creative Search

SearXNG-powered creative metasearch with categories, deep research, and memory integration.

## When to Use

Use the `creative-search` Total Recall plugin (`total-recall csearch`) instead of ad-hoc scripts or raw commands whenever working on creative search tasks.

## Commands

```bash
total-recall csearch --help
total-recall csearch config  # Validated instance settings in SSSS
total-recall csearch query <terms> [--categories <categories>]  # Search for terms; categories is optional
total-recall csearch health  # Check SearXNG health
total-recall csearch engines  # List active engines
total-recall csearch categories  # Search with category filter
total-recall csearch deep  # Multi-step deep research
total-recall csearch remember  # Search and save to TR memory
total-recall csearch stats  # Engine health stats
```

Pass the search phrase as positional terms; quote multiword phrases. For example:

```bash
total-recall csearch query "local-first search tools" --categories it --json
```
