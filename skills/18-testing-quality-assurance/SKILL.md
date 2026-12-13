---
name: testing-quality-assurance
description: >-
  Authors and runs unit, integration, regression, permission-gate, and mocked
  external-integration tests in Vitest and pytest, reporting actual executed results
  without fabricating coverage or pass claims. Use for QA and test engineering.
---

# Skill 18 — Testing and Quality Assurance

## Purpose and Activation Conditions
Ensure software reliability and safety guarantees through automated TypeScript (`vitest`) and Python (`pytest`) tests, static type checking, config schema validation, and mocked integration tests. Activate when adding tests, debugging failures, or verifying release readiness.

## Required Inputs
- Target TypeScript (`src/`) or Python (`python/`) modules and expected behavioral invariants.
- Mock fixtures for external systems (GitHub API, browser/LinkedIn workflows) — never live user accounts.

## Step-by-Step Workflow
1. Identify critical test categories:
   - Unit tests for pure domain logic (quant math invariants, secret redaction, Markdown parsing)
   - Policy tests for `PermissionGate` and `agy-safety-hook.mjs` (default `READ_ONLY`, forbidden action denials, single-use preview-bound approval tickets)
   - Configuration validation tests (valid & malformed YAML/JSON)
   - Mocked GitHub REST API and LinkedIn audit/draft integration tests
2. Implement deterministic, fast tests under `tests/ts/` (Vitest) and `tests/python/` (pytest) with zero dependency on live external accounts.
3. Execute actual commands:
   - `npm run typecheck`
   - `npm test`
   - `uv run --python 3.11 ruff check python tests/python`
   - `uv run --python 3.11 pytest`
4. Report exact command outputs, counts of passed/failed/skipped tests, and any remaining uncovered paths honestly.

## Tools and Dependencies
- `vitest`, `tsc` (`npm test`, `npm run typecheck`)
- `pytest`, `ruff` via `uv`
- `scripts/run-tests.ps1`

## Output Format
- Test files created/updated
- Executed Command Matrix (`Command | Exit Code | Passed/Failed Summary`)
- Known Uncovered Areas / Manual Verification Steps

## Safety and Approval Requirements
- Never use real LinkedIn or GitHub accounts in automated tests unless separately and explicitly authorized.
- Never claim a test passed unless it was actually executed in the current session.

## Quality Checklist
- [ ] External network/account calls mocked in automated tests.
- [ ] Both happy paths and failure/denial paths tested.
- [ ] Exact observed test counts reported.

## Example Task
"Write Vitest tests proving that `PermissionGate` rejects blanket approvals, mismatched targets, modified previews, and all forbidden actions, then execute `npm test`."

## Evaluation Criteria
- Thoroughness of negative/edge-case test coverage and 100% honesty in reported execution results.
