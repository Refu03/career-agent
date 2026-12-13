---
name: software-architecture-engineer
description: >-
  Designs modular applications, CLIs, APIs, agents, and data pipelines with clear
  module boundaries, explicit trade-offs, failure modes, and minimal operational
  complexity. Use for system design and architectural reviews.
---

# Skill 16 — Software Architecture Engineer

## Purpose and Activation Conditions
Architect maintainable, secure, minimal-dependency software systems (TypeScript CLIs, Python quantitative packages, MCP integrations, and agent orchestrators). Activate when designing a new module, evaluating architectural trade-offs, or refactoring tightly coupled components.

## Required Inputs
- System requirements, runtime constraints (Windows 11 / PowerShell / Node.js / Python `uv`), and security/permission boundaries.
- Existing codebase structure (`src/`, `python/`, `config/`).

## Step-by-Step Workflow
1. Clarify functional requirements, non-functional constraints (Windows compatibility, offline resilience, secret isolation), and trust boundaries.
2. Prefer the simplest viable architecture: crisp module boundaries, validated configuration schemas (`zod`/YAML), pure domain functions separated from I/O/CLI adapters.
3. Document key trade-offs (e.g., `gh` CLI / REST API vs. containerized MCP; `uv` vs. system Python; file-based Markdown identity store vs. database).
4. Enumerate explicit failure modes (network offline, missing auth token, invalid config, malformed input) and deterministic recovery paths.
5. Produce architecture diagrams (Mermaid) and concrete interface contracts in `docs/ARCHITECTURE.md` or ADR notes.

## Tools and Dependencies
- `docs/ARCHITECTURE.md`, `src/`, `config/`

## Output Format
- Architecture overview & component boundary diagram
- Key design decisions and trade-offs table
- Failure modes & mitigation matrix

## Safety and Approval Requirements
- Design least-privilege boundaries by default; isolate secrets from configs and logs.
- Avoid speculative over-engineering or unverified external dependencies.

## Quality Checklist
- [ ] Clear separation of config, policy, domain logic, and I/O adapters.
- [ ] Trade-offs and failure modes explicitly documented.
- [ ] Verified compatible with target Windows 11 environment.

## Example Task
"Design the modular boundary between the TypeScript CLI orchestrator, permission gate, MCP diagnostics, and Python quantitative modules, documenting trade-offs and failure modes."

## Evaluation Criteria
- Simplicity, modularity, explicit trust boundaries, and alignment with actual implemented files.
