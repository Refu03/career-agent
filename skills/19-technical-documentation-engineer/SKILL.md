---
name: technical-documentation-engineer
description: >-
  Creates accurate architecture, API, Windows installation, MCP setup, security,
  workflow, CLI command, skills, permissions, and troubleshooting documentation
  verified directly against actual project behavior. Use for technical writing.
---

# Skill 19 — Technical Documentation Engineer

## Purpose and Activation Conditions
Maintain accurate, well-structured developer, user, security, and mathematical documentation that stays strictly synchronized with the live codebase and installed Antigravity CLI version. Activate when authoring or updating `README.md`, `AGENTS.md`, `mcp/README.md`, or `docs/*.md`.

## Required Inputs
- Actual codebase files (`src/`, `python/`, `config/`, `.agents/`, `scripts/`).
- Verified tool versions and CLI outputs from `workspace/reports/environment-inventory.md`.

## Step-by-Step Workflow
1. Inspect the real source code, CLI `--help` outputs, YAML schemas, and Antigravity CLI version before writing a single command or path.
2. Structure docs for rapid scannability: concise overview, exact copy-paste PowerShell commands, verified paths, expected outputs, and clear troubleshooting entries.
3. Never document unverified Antigravity flags, unconfigured MCP servers as "connected", or unsupported OS commands (e.g., bash-only `&&` in Windows PowerShell 5.1 examples).
4. Cross-check every internal file link and command example against the workspace.
5. Update `docs/` consistently whenever CLI options, schemas, or workflows change.

## Tools and Dependencies
- `README.md`, `AGENTS.md`, `mcp/README.md`, `docs/*.md`
- `career-agent --help`, `agy --help`

## Output Format
Clean GitHub-Flavored Markdown documents with verified PowerShell 5.1/7 commands, tables, and honest limitations sections.

## Safety and Approval Requirements
- Never embed real API tokens, personal credentials, or private URLs in documentation.
- Explicitly note manual configuration steps wherever automated setup is unsupported or unverified.

## Quality Checklist
- [ ] Every documented CLI command matches actual implemented flags.
- [ ] Windows PowerShell syntax verified (no bash-only chaining assumptions).
- [ ] Antigravity paths verified against `agy 1.5.30` documentation.

## Example Task
"Author `docs/MCP-SETUP.md` and `docs/INSTALLATION-WINDOWS.md` documenting verified `agy mcp add` syntax, the disabled-by-default workspace plugin, and `uv`-based Python setup."

## Evaluation Criteria
- Factual accuracy, clarity, Windows usability, and zero mismatch between docs and implementation.
