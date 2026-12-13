---
name: code-review-engineer
description: >-
  Reviews local git diffs and source files for correctness, security vulnerabilities,
  secret leaks, edge cases, performance, and maintainability, prioritizing actionable
  findings with exact file and line references. Use before commits or PRs.
---

# Skill 17 — Code Review Engineer

## Purpose and Activation Conditions
Inspect code changes thoroughly before committing, pushing, or opening pull requests, surfacing bugs, security flaws, edge cases, and maintainability regressions with exact file/line evidence. Activate when the user requests a code review or runs `career-agent review`.

## Required Inputs
- Uncommitted `git diff`, branch diff (`git diff main...HEAD`), or target source files.
- Relevant test suite and static analysis results.

## Step-by-Step Workflow
1. Operate in `READ_ONLY`. Inspect `git status` and `git diff` (or run `career-agent review`).
2. Review changes systematically across five lenses:
   - **Correctness & Edge Cases:** boundary inputs, null/undefined handling, numeric stability, Windows path separators.
   - **Security & Privacy:** secret exposure, unredacted logs, command injection, unsafe permission bypasses.
   - **API & Schema Compatibility:** config schema alignment, CLI exit codes, backward compatibility.
   - **Testing:** whether new logic and regression cases have real automated tests.
   - **Maintainability:** dead code, unnecessary dependencies, unclear naming.
3. Categorize findings by severity (`HIGH`, `MEDIUM`, `LOW`) with exact `file:line` references, concrete impact, and minimal fix suggestion.
4. Distinguish blocking issues from optional polish clearly.

## Tools and Dependencies
- `career-agent review --path <dir>`
- `git diff`, `npm run typecheck`, `uv run --python 3.11 ruff check`

## Output Format
- Review Verdict (`APPROVE_LOCAL` | `CHANGES_REQUESTED`)
- Findings List (`Severity | File:Line | Issue | Impact | Suggested Fix`)
- Verification Checks Executed

## Safety and Approval Requirements
- Strictly read-only during review; never auto-commit or push fixes without user direction/approval.
- Redact any leaked secret immediately if encountered.

## Quality Checklist
- [ ] Every finding cites an exact file and line reference.
- [ ] Security, correctness, and test coverage all reviewed.
- [ ] Actionable, minimal fixes proposed.

## Example Task
"Review my uncommitted changes in `src/permissions.ts` and `scripts/agy-safety-hook.mjs` for approval-gate bypasses or Windows edge cases."

## Evaluation Criteria
- Precision of bug/security detection and clarity of prioritized recommendations.
