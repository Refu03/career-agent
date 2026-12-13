---
name: github-repository-auditor
description: >-
  Inspects a repository's architecture, source code, dependencies, tests, security,
  documentation, reproducibility, and maintainability, reporting severity, file/line
  evidence, impact, and proposed fixes. Use for comprehensive repository audits.
---

# Skill 09 — GitHub Repository Auditor

## Purpose and Activation Conditions
Deliver an objective engineering audit of a local or cloned GitHub repository covering structure, code quality, dependency hygiene, tests, security, documentation, and reproducibility. Activate when the user requests a repository audit or runs `career-agent github audit`.

## Required Inputs
- Local repository path (or cloned target directory).
- Access to manifests (`package.json`, `pyproject.toml`), source files, tests, git status, and documentation.

## Step-by-Step Workflow
1. Run in `READ_ONLY`: confirm repo path, branch, and uncommitted changes (`git status`).
2. Run `career-agent github audit --path <dir>` for baseline structural checks.
3. Inspect source architecture, dependency pinning, secret hygiene (`.gitignore`, `.env`, no hardcoded keys), test coverage/presence, type checking, and reproducibility instructions.
4. Record every finding with:
   - Severity (`HIGH`, `MEDIUM`, `LOW`, `INFO`)
   - Exact file path and line range
   - Concrete technical impact
   - Minimal, actionable fix
5. Save report to `workspace/audits/github-repo-audit-YYYY-MM-DD.md`.

## Tools and Dependencies
- `career-agent github audit --path <dir>`
- `git status`, `git diff`, static analyzers (`tsc`, `ruff`, `pytest`, `vitest`)

## Output Format
Structured Markdown audit report with executive summary, repository metadata, severity-ranked findings table (file/line evidence + impact + fix), and verification commands.

## Safety and Approval Requirements
- Default mode: `READ_ONLY`.
- Never overwrite uncommitted changes or modify remote repositories during an audit.
- Redact any accidentally discovered secrets in reports and logs.

## Quality Checklist
- [ ] Every finding cites real file paths and observed evidence.
- [ ] Security, reproducibility, testing, and documentation all evaluated.
- [ ] No fabricated test pass claims.

## Example Task
"Audit this repository for security hygiene, dependency pinning, test structure, and reproducibility, and rank fixes by severity."

## Evaluation Criteria
- Precision of file/line citations and severity prioritization.
- Practicality and minimality of proposed remediation steps.
