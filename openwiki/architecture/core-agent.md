---
type: architecture
title: Core Agent Architecture
description: Describes the architecture and main components of the core agent system that powers OpenWiki's capabilities.
tags: [architecture, agent, core]
sources:
  - id: openwiki-source-8dda55a0f4da9e07d191ada0
    resource: repo://.agent/skills/total-recall/memory-derived/local-search.json
  - id: openwiki-source-25748c9da88d951927bd5ee5
    resource: repo://.agent/skills/total-recall/memory-derived/plugin-inventory.json
  - id: openwiki-source-1fd0b1e5aa8e7baac745b33d
    resource: repo://.agent/skills/total-recall/memory-vault/invariants/operating-instructions.md
  - id: openwiki-source-ae62a82f89498ba1590ad802
    resource: repo://.agent/skills/total-recall/modules/skill-deploy/scripts/scan-skill.mjs
  - id: openwiki-source-a00654b7900cc6deeb67d2ce
    resource: repo://.agent/skills/total-recall/references/memory.md
  - id: openwiki-source-126087a2e2d0b8f445409320
    resource: repo://.agent/skills/total-recall/references/security.md
  - id: openwiki-source-a097875261e4e39b415ccf74
    resource: repo://.agent/skills/total-recall/scaffolds/.ssss-install-uv4Gyc/previous/node_modules/%40gregiteen/ssss-cli/docs/ssss-spec.md
  - id: openwiki-source-b9b989c7472192e80a4482fb
    resource: repo://.agent/skills/total-recall/scaffolds/.ssss-install-uv4Gyc/previous/node_modules/%40gregiteen/ssss-cli/scripts/cmd-new.mjs
  - id: openwiki-source-073709678df3cb2f746eaf81
    resource: repo://.agent/skills/total-recall/scaffolds/.ssss-install-uv4Gyc/previous/node_modules/%40gregiteen/ssss-cli/scripts/conformance.mjs
  - id: openwiki-source-5230580e195f725de1f82e0d
    resource: repo://.agent/skills/total-recall/scaffolds/.ssss-install-uv4Gyc/previous/node_modules/%40gregiteen/ssss-cli/src/authorization.mjs
  - id: openwiki-source-a65cfe1837707f652307c7b7
    resource: repo://.agent/skills/total-recall/scaffolds/.ssss-install-uv4Gyc/previous/node_modules/%40gregiteen/ssss-cli/src/engine.mjs
  - id: openwiki-source-6604d463a198c4e0acaaf9db
    resource: repo://.agent/skills/total-recall/scaffolds/.ssss-install-uv4Gyc/previous/node_modules/%40gregiteen/ssss-cli/src/kernel.mjs
  - id: openwiki-source-6e6e0516c7e2cc93dd718b69
    resource: repo://cli.mjs
  - id: openwiki-source-6db485ff6e7acb007fcebcae
    resource: repo://config.mjs
generated: { by: "openwiki/0.7.3", at: "2026-11-08T04:30:56.968Z" }
verified:
  - by: openwiki/0.7.3
    at: 2026-11-12T22:32:12.445Z
---

# Core Agent Architecture

The core agent system is the foundation of OpenWiki's autonomous capabilities, providing the runtime environment for skills execution, memory management, and task coordination.

## Key Components

### 1. Agent Kernel
The kernel serves as the central execution environment, managing:
- Skill lifecycle and execution
- Memory access and persistence
- Security boundaries and permissions
- Event processing and coordination

Evidence: 
- `repo://.agent/skills/total-recall/scaffolds/.ssss-install-uv4Gyc/previous/node_modules/@gregiteen/ssss-cli/src/kernel.mjs`
- `repo://.agent/skills/total-recall/scaffolds/.ssss-install-uv4Gyc/previous/node_modules/@gregiteen/ssss-cli/docs/ssss-spec.md`

### 2. Skills System
The modular capabilities system that includes:
- Built-in core skills (project management, research, etc.)
- Skill discovery and loading mechanisms
- Skill execution sandboxing

Evidence:
- `repo://.agent/skills/total-recall/modules/skill-deploy/scripts/scan-skill.mjs`
- `repo://.agent/skills/total-recall/memory-derived/plugin-inventory.json`

### 3. Memory System
Persistent storage and retrieval capabilities including:
- Short-term working memory
- Long-term knowledge storage
- Memory indexing and search

Evidence:
- `repo://.agent/skills/total-recall/memory-derived/local-search.json`
- `repo://.agent/skills/total-recall/references/memory.md`

### 4. Execution Engine
Handles:
- Task scheduling
- Concurrency management
- Error handling and recovery

Evidence:
- `repo://.agent/skills/total-recall/scaffolds/.ssss-install-uv4Gyc/previous/node_modules/@gregiteen/ssss-cli/src/engine.mjs`
- `repo://.agent/skills/total-recall/scaffolds/.ssss-install-uv4Gyc/previous/node_modules/@gregiteen/ssss-cli/scripts/conformance.mjs`

## Architectural Flow

```mermaid
graph TD
    A[User Request] --> B[Agent Kernel]
    B --> C[Skill Selection]
    C --> D[Execution Engine]
    D --> E[Memory Access]
    E --> F[Result Generation]
    F --> G[User Response]
```

## Security Model
The core agent implements:
- Skill sandboxing
- Memory access controls
- Operation auditing

Evidence:
- `repo://.agent/skills/total-recall/scaffolds/.ssss-install-uv4Gyc/previous/node_modules/@gregiteen/ssss-cli/src/authorization.mjs`
- `repo://.agent/skills/total-recall/references/security.md`

## Lifecycle Management
The agent manages:
- Startup and initialization
- Skill hot-loading
- Graceful shutdown

Evidence:
- `repo://.agent/skills/total-recall/scaffolds/.ssss-install-uv4Gyc/previous/node_modules/@gregiteen/ssss-cli/scripts/cmd-new.mjs`
- `repo://.agent/skills/total-recall/memory-vault/invariants/operating-instructions.md`
