---
name: linkedin-profile-optimization
description: >-
  Drafts improved LinkedIn headline, About, experience, education, skills, and featured
  sections while strictly preserving factual meaning and presenting original vs. proposed
  text side by side. Use when optimizing LinkedIn copy after an audit or user request.
---

# Skill 02 — LinkedIn Profile Optimization

## Purpose and Activation Conditions
Produce high-signal, recruiter-readable LinkedIn profile revisions grounded strictly in verified user facts. Activate when the user requests rewrites for any LinkedIn section or runs `career-agent --mode PROPOSE linkedin draft`.

## Required Inputs
- Observed original text for the exact target LinkedIn field (`Headline`, `About`, `Experience`, `Education`, `Projects`, `Skills`, or `Featured`).
- Verified user facts from `identity/verified-facts.md` and `identity/*.md`.
- Target career focus from `identity/career-objectives.md`.

## Step-by-Step Workflow
1. Verify mode is `PROPOSE` (for local drafts). Do not attempt online edits in `READ_ONLY` or `PROPOSE`.
2. Load the original field text and verify every factual detail against `identity/verified-facts.md`.
3. Draft concise, ATS/recruiter-scannable proposed copy tailored to quantitative finance, financial mathematics, investment banking, or software engineering.
4. Place `[VERIFIED: ...]` placeholders wherever concrete user confirmation is missing rather than inventing metrics or titles.
5. Present original text and proposed text side by side along with a factual-delta audit and rationale.
6. Save the draft to `workspace/drafts/linkedin-<field>-YYYY-MM-DD.md`.
7. Wait for explicit, field-specific, current-session approval (`EXECUTE_WITH_APPROVAL`) before attempting any online update; always provide manual copy-paste instructions as fallback.

## Tools and Dependencies
- `career-agent --mode PROPOSE linkedin draft --field <field>`
- `templates/linkedin/proposed-edit.md`
- `identity/verified-facts.md`

## Output Format
Side-by-side Markdown document showing:
- Target Field
- Original Text
- Proposed Text (`SUGGESTED`)
- Factual Changes & Verification Check
- Rationale & Approval Gate Notice

## Safety and Approval Requirements
- Local drafting requires `PROPOSE`.
- Online profile modification requires `EXECUTE_WITH_APPROVAL` for the exact field and exact previewed text, plus post-save verification.
- Stop and fall back to manual copy-paste if LinkedIn blocks automation or requires MFA/CAPTCHA.

## Quality Checklist
- [ ] Original and proposed text shown side by side.
- [ ] Factual meaning preserved with zero fabricated claims.
- [ ] Missing details bracketed as `UNKNOWN` / `[VERIFIED: ...]`.
- [ ] Explicit approval gate included before any external edit.

## Example Task
"Rewrite my LinkedIn About section to emphasize Financial Mathematics and Python engineering based only on my verified facts, and save a side-by-side draft."

## Evaluation Criteria
- Fidelity to verified facts (zero hallucinated credentials).
- Clarity, conciseness, and alignment with target domain terminology.
- Correct side-by-side formatting and approval-gate enforcement.
