---
name: linkedin-profile-auditor
description: >-
  Audits a user-supplied LinkedIn profile (headline, About, education, experience,
  projects, skills, featured section, and completeness) against quantitative finance,
  financial mathematics, investment banking, and software engineering hiring standards.
  Use when evaluating an existing LinkedIn profile and producing a prioritized audit report.
---

# Skill 01 — LinkedIn Profile Auditor

## Purpose and Activation Conditions
Audit the user's current LinkedIn profile for completeness, signal clarity, quantitative/technical specificity, and recruiter discoverability. Activate when the user requests a LinkedIn audit, supplies a LinkedIn profile export or pasted sections, or runs `career-agent linkedin audit`.

## Required Inputs
- Observed LinkedIn profile text (`templates/linkedin/profile-input.md` or user-provided export) OR permitted visible profile inspection.
- Local identity store (`identity/verified-facts.md`, `identity/career-objectives.md`).
- Optional target role or job description for domain calibration.

## Step-by-Step Workflow
1. Confirm permission mode is `READ_ONLY` (or `PROPOSE` if drafting follow-ups).
2. Read the observed profile content and record every section actually present; mark absent sections explicitly as `UNKNOWN`.
3. Cross-check observed claims against `identity/verified-facts.md` to spot inconsistencies or unsupported wording.
4. Evaluate each section:
   - **Headline:** role clarity, domain focus, scannable keywords without buzzword stuffing.
   - **About:** coherent narrative connecting quantitative/technical work to target roles.
   - **Education:** accurate degree, relevant quantitative coursework, thesis/research (only if verified).
   - **Experience & Projects:** action-method-evidence structure; flag unquantified or vague bullets.
   - **Skills & Featured:** alignment with quantitative finance, Python, statistics, and pinned repositories/reports.
5. Rank findings by severity (`HIGH`, `MEDIUM`, `LOW`, `INFO`) with concrete evidence from the observed text.
6. Save the structured audit report to `workspace/audits/linkedin-audit-YYYY-MM-DD.md`.

## Tools and Dependencies
- `career-agent linkedin audit --input <file>`
- Local file read tools (`identity/`, `templates/linkedin/profile-input.md`, `workspace/audits/`)
- Optional visible user-controlled browser session only if explicitly requested and permitted

## Output Format
Markdown audit report containing:
1. Metadata (source, date, completeness score)
2. Observed Content Summary (with `UNKNOWN` explicitly flagged)
3. Prioritized Findings Table (`Severity | Section | Observed Issue | Recommended Action`)
4. Observed vs. Unmatched Domain Keywords (explicitly prohibiting adding unverified skills)

## Safety and Approval Requirements
- Default mode: `READ_ONLY`.
- Never bypass LinkedIn login walls, CAPTCHA, MFA, or rate limits.
- Never scrape private profiles or extract cookies/passwords.
- Never assume or fabricate user qualifications, grades, internships, or awards.

## Quality Checklist
- [ ] Every finding quotes or cites observed profile text (or marks `UNKNOWN`).
- [ ] Zero fabricated credentials or metrics.
- [ ] Report saved to `workspace/audits/`.
- [ ] Clear separation between observed facts and suggested improvements.

## Example Task
"Audit my current LinkedIn profile saved in `templates/linkedin/profile-input.md` for Quantitative Research and Financial Engineering internships."

## Evaluation Criteria
- Accuracy of observed section parsing and completeness scoring.
- Specificity and prioritization of actionable recommendations.
- Strict adherence to provenance rules and read-only safety constraints.
