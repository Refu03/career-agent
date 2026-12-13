---
name: recruiter-keyword-intelligence
description: >-
  Analyzes supplied job descriptions to extract technical, mathematical, financial,
  and industry keywords and maps requirements against verified user evidence, gaps,
  or learning objectives without claiming unsupported skills. Use for JD analysis and gap mapping.
---

# Skill 05 — Recruiter Keyword Intelligence

## Purpose and Activation Conditions
Extract structured hiring requirements from user-supplied job descriptions (JDs) and map each requirement transparently against `identity/verified-facts.md`. Activate when the user provides one or more job descriptions for quant, financial engineering, investment banking, risk, or software roles.

## Required Inputs
- One or more job descriptions (pasted text or local file).
- `identity/verified-facts.md`, `identity/education.md`, `identity/experience.md`.

## Step-by-Step Workflow
1. Operate in `READ_ONLY` (or `PROPOSE` to save reports).
2. Parse the supplied JD(s) and categorize extracted keywords into:
   - Mathematical & Quantitative (e.g., stochastic calculus, PDEs, probability, linear algebra, optimization)
   - Financial & Markets (e.g., derivatives pricing, fixed income, portfolio risk, valuation)
   - Programming & Systems (e.g., Python, C++, SQL, Git, testing, Linux/Windows tooling)
   - Statistical & Econometric (e.g., time series, regression, Bayesian inference, hypothesis testing)
3. Map each keyword to one of three explicit states using `identity/verified-facts.md`:
   - `VERIFIED MATCH` (cite exact evidence)
   - `GAP / LEARNING OBJECTIVE` (not yet verified — do NOT add to resume/LinkedIn)
   - `UNKNOWN` (ask user whether verified evidence exists)
4. Prioritize top recurring requirements and suggest concrete portfolio projects or coursework to close high-value gaps.
5. Save analysis to `workspace/research/jd-keyword-map-YYYY-MM-DD.md`.

## Tools and Dependencies
- Local file read tools (`identity/*.md`, supplied JD text)
- `workspace/research/` output directory

## Output Format
Structured Markdown matrix:
- `Keyword / Requirement | Category | JD Frequency | User Status (VERIFIED MATCH / GAP / UNKNOWN) | Evidence or Next Step`
- Prioritized Gap-Closure Plan

## Safety and Approval Requirements
- Never claim or suggest inserting an unsupported skill into a resume or LinkedIn profile.
- Never silently promote `UNKNOWN` or `SUGGESTED` skills into `VERIFIED`.

## Quality Checklist
- [ ] Every keyword traced directly to the supplied JD text.
- [ ] Every match cites an entry in `identity/`.
- [ ] Gaps explicitly separated from verified skills.

## Example Task
"Analyze this Quantitative Research Analyst job description and map every required skill against my `identity/verified-facts.md`."

## Evaluation Criteria
- Completeness and taxonomy accuracy of keyword extraction.
- Zero false skill claims; clear, honest gap identification.
