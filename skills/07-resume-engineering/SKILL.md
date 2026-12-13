---
name: resume-engineering
description: >-
  Creates ATS-readable, role-specific resumes strictly from verified identity facts,
  quantifying outcomes only when supporting evidence exists and flagging missing facts
  rather than inventing them. Use when creating or tailoring a resume/CV.
---

# Skill 07 — Resume Engineering

## Purpose and Activation Conditions
Construct clean, ATS-parsable, role-tailored resumes for quantitative research, financial engineering, investment banking, or software engineering applications using strictly verified facts. Activate when the user requests a new resume draft, bullet refinement, or role-specific tailoring.

## Required Inputs
- `identity/personal-profile.md`, `identity/education.md`, `identity/experience.md`, `identity/achievements.md`, `identity/verified-facts.md`.
- Target role or job description (ideally paired with Skill 05 keyword map).

## Step-by-Step Workflow
1. Confirm permission mode is `PROPOSE` for local draft creation.
2. Audit `identity/*.md` and list all `UNKNOWN` fields required for a complete resume (e.g., institution, dates, degree, project links, verified metrics).
3. Structure the resume for clean ATS parsing: single-column hierarchy, standard section headings (`Education`, `Experience`, `Projects`, `Technical Skills`), reverse-chronological ordering, zero tables/graphics that break parsers.
4. Draft each bullet using `Action + Technical Method + Verified Outcome`. If a metric is missing, insert `[MISSING METRIC — user to confirm]` instead of inventing numbers.
5. Align verified technical terms to the target role without adding unverified skills.
6. Save the draft to `workspace/drafts/resume-<role>-YYYY-MM-DD.md` along with a Missing Facts Verification Checklist.

## Tools and Dependencies
- `identity/*.md`
- Skill `05-recruiter-keyword-intelligence` output (if available)
- `workspace/drafts/`

## Output Format
1. ATS-Readable Markdown Resume Draft (marked `SUGGESTED`)
2. Fact Traceability Table (mapping each bullet to its source in `identity/`)
3. Missing Facts & Verification Questions List

## Safety and Approval Requirements
- Never invent grades, GPAs, employers, dates, certifications, or quantified performance figures.
- Never submit applications automatically to external portals.

## Quality Checklist
- [ ] Single-column, ATS-safe structure.
- [ ] 100% of factual claims traced to `VERIFIED` or `USER-PROVIDED` records.
- [ ] All gaps flagged explicitly for user confirmation.

## Example Task
"Draft a one-page ATS-readable resume tailored for a Junior Quantitative Developer role using only verified facts in `identity/`, and list every missing detail I need to fill in."

## Evaluation Criteria
- Strict factual fidelity and transparent gap flagging.
- High-signal technical phrasing and clean ATS structure.
