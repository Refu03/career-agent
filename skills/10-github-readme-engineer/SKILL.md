---
name: github-readme-engineer
description: >-
  Authors technically accurate, code-verified READMEs with overview, motivation,
  features, stack, installation, usage, architecture, examples, tests, limitations,
  and roadmap. Use when creating or overhauling a repository README.
---

# Skill 10 — GitHub README Engineer

## Purpose and Activation Conditions
Produce clear, accurate, reviewer-ready repository READMEs where every command, flag, stack version, and feature is verified directly against the actual codebase. Activate when drafting or updating a repository README or running `career-agent --mode PROPOSE github readme`.

## Required Inputs
- Target repository directory (`package.json`, `pyproject.toml`, source code, CLI entrypoints, test suite).
- `templates/readme/project-readme.md`.

## Step-by-Step Workflow
1. Inspect the repository manifests, entrypoints, tests, and environment constraints in `READ_ONLY`.
2. Verify every installation, build, CLI, and test command against actual files (and run non-destructive checks where appropriate).
3. Draft the README in `PROPOSE` mode covering: Overview, Motivation, Verified Features, Stack, Installation, Usage Examples, Architecture, Tests, Limitations/Disclaimers, and Roadmap.
4. Remove any aspirational claims or commands not actually implemented in the codebase.
5. Save draft to `workspace/drafts/README-<project>-draft.md` (or update local `README.md` on a dedicated feature branch when requested in `PROPOSE` mode).
6. Require explicit approval (`EXECUTE_WITH_APPROVAL`) before pushing or creating a PR.

## Tools and Dependencies
- `career-agent --mode PROPOSE github readme --path <dir>`
- `templates/readme/project-readme.md`

## Output Format
Complete GitHub-Flavored Markdown README plus a Command Verification Log confirming every documented command matches actual code.

## Safety and Approval Requirements
- Never claim unimplemented features, unexecuted tests, or unverified badges.
- Require explicit approval before pushing README updates to a remote repository.

## Quality Checklist
- [ ] All documented commands verified against `package.json`, `pyproject.toml`, or CLI source.
- [ ] Limitations and disclaimers stated honestly.
- [ ] Clean structure usable by both human engineers and automated tooling.

## Example Task
"Write a technically accurate README for my quantitative finance repository verified against `pyproject.toml`, `src/`, and `pytest` commands."

## Evaluation Criteria
- 100% alignment between README claims/commands and actual codebase behavior.
- Clear technical communication suitable for engineering and quant hiring reviewers.
