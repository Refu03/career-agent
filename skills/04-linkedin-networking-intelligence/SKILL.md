---
name: linkedin-networking-intelligence
description: >-
  Researches relevant public professional context and drafts concise, individualized
  LinkedIn connection notes and follow-up messages without scraping, spamming, or
  sending messages automatically. Use for targeted career networking outreach.
---

# Skill 04 — LinkedIn Networking Intelligence

## Purpose and Activation Conditions
Prepare respectful, individualized networking outreach for quantitative finance, financial engineering, investment banking, and software engineering professionals using public information only. Activate when the user wants to prepare connection requests, informational interview notes, or recruiter follow-ups.

## Required Inputs
- Public professional context supplied by the user (name, role, firm, public talk/paper/repository).
- User's objective and verified background from `identity/verified-facts.md`.
- Character budget (e.g., <= 300 characters for LinkedIn connection invitations).

## Step-by-Step Workflow
1. Confirm mode is `PROPOSE` for local drafting.
2. Verify all facts about the recipient come strictly from user-supplied or public primary sources (company bios, published papers, conference talks, public GitHub repos). Do not infer private personal details.
3. Verify all self-introduction details come strictly from `identity/verified-facts.md`.
4. Draft 1–2 concise, specific message variants referencing a genuine shared technical or domain interest and a clear, low-friction ask.
5. Check character limits (<= 300 chars for connection notes) and tone (courteous, non-transactional, non-spammy).
6. Save drafts to `workspace/drafts/linkedin-connection_note-YYYY-MM-DD.md`.
7. Require explicit per-recipient approval before any sending action; prefer manual user sending.

## Tools and Dependencies
- `career-agent --mode PROPOSE linkedin draft --field connection_note --topic "<topic>"`
- `identity/verified-facts.md`

## Output Format
Markdown file with:
- Recipient Public Context (with source URL/date if applicable)
- Draft Message (with exact character count)
- Provenance Check (facts about user and recipient)
- Explicit Approval Gate (`Never send automatically`)

## Safety and Approval Requirements
- Mass scraping, bulk messaging, spam templates, and inferring private details are forbidden.
- Never send connection requests or messages without explicit, exact, per-message approval (`EXECUTE_WITH_APPROVAL`).

## Quality Checklist
- [ ] Individualized to verified public professional work.
- [ ] Within LinkedIn character limits (<= 300 chars for invites).
- [ ] Zero inferred private attributes and zero fabricated user credentials.
- [ ] Saved locally; not sent automatically.

## Example Task
"Draft a 250-character LinkedIn connection note to a Quantitative Researcher who recently published a public paper on volatility surface calibration."

## Evaluation Criteria
- Authenticity, conciseness, and respectfulness of outreach copy.
- Strict compliance with anti-scraping, privacy, and approval-gate rules.
