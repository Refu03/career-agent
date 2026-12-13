---
name: python-engineering
description: >-
  Builds modular, maintainable Python 3.11+ code with strict type hints, clear error
  handling, structured logging, reproducible uv-managed dependencies, PEP 8 formatting,
  and pytest coverage. Use for Python architecture, implementation, and refactoring.
---

# Skill 11 — Python Engineering

## Purpose and Activation Conditions
Engineer clean, testable, reproducible Python 3.11+ packages and utilities with minimal pinned dependencies. Activate when designing, implementing, debugging, or refactoring Python modules under `python/` or `workspace/projects/`.

## Required Inputs
- Functional specification, mathematical/API contract, and target module path.
- `pyproject.toml` and `uv` environment configuration.

## Step-by-Step Workflow
1. Verify `PROPOSE` mode before editing local Python files.
2. Design small, cohesive modules with explicit dataclasses/TypedDicts, PEP 484 type annotations, and clear input validation raising descriptive `ValueError`/`TypeError`.
3. Keep third-party dependencies minimal, maintained, and pinned in `pyproject.toml` (managed via `uv`, never global `pip install`).
4. Add structured logging (never logging secrets) and concise docstrings describing parameters, return types, units, and exceptions.
5. Write corresponding `pytest` unit tests under `tests/python/`.
6. Run `uv run --python 3.11 ruff check python tests/python` and `uv run --python 3.11 pytest` and report actual results.

## Tools and Dependencies
- `uv` (`uv sync --python 3.11`, `uv run --python 3.11 pytest`, `uv run --python 3.11 ruff check`)
- `pyproject.toml`

## Output Format
- Modular Python source files (`python/...`)
- Matching `pytest` test files (`tests/python/...`)
- Verification log showing exact lint and test outputs

## Safety and Approval Requirements
- Local development operates in `PROPOSE` mode.
- Never install packages globally or hardcode API keys/credentials in Python source.

## Quality Checklist
- [ ] Full PEP 484 type hints and PEP 8 compliance (`ruff check` passes).
- [ ] Input validation with explicit error messages.
- [ ] Reproducible execution via `uv` and passing `pytest` suite.

## Example Task
"Refactor `python/quant_lab/monte_carlo.py` to support antithetic variates with strict type hints, input validation, deterministic RNG seeding, and unit tests."

## Evaluation Criteria
- Code clarity, modularity, type safety, and edge-case handling.
- Actual verified `ruff` and `pytest` pass results.
