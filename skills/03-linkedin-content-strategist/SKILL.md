---
name: linkedin-content-strategist
description: >-
  Drafts original, technically rigorous LinkedIn posts on financial mathematics,
  quantitative finance, markets, Python engineering, research, and personal projects
  without fabricating experiences or auto-publishing. Use when planning or writing LinkedIn posts.
---

# Skill 03 — LinkedIn Content Strategist

## Purpose and Activation Conditions
Develop thoughtful, technically credible LinkedIn posts that demonstrate genuine mastery of mathematics, quantitative finance, markets, and software engineering. Activate when the user asks for post ideas, outlines, or drafts, or runs `career-agent --mode PROPOSE linkedin draft --field post`.

## Required Inputs
- Topic, project artifact (e.g., module in `python/quant_lab/`), paper, or market concept.
- Target audience (quantitative researchers, hiring managers, peers, engineers).
- Verified user context from `identity/verified-facts.md`.

## Step-by-Step Workflow
1. Verify permission mode is `PROPOSE` for local drafting.
2. Anchor the post in a concrete, verifiable artifact (code snippet, numerical verification insight, mathematical derivation, or sourced market concept).
3. Structure the post cleanly: sharp technical hook, 2–4 concise analytical points, concrete takeaway or open question, and an educational disclaimer when referencing financial models.
4. Audit the draft to confirm zero fabricated anecdotes, unverified performance claims, or investment advice.
5. Save the draft to `workspace/drafts/linkedin-post-YYYY-MM-DD.md` with tag `SUGGESTED`.
6. Require explicit user approval before any publishing workflow; default to user manual posting.

## Tools and Dependencies
- `career-agent --mode PROPOSE linkedin draft --field post --topic "<topic>"`
- `python/quant_lab/` artifacts and `workspace/research/` briefs

## Output Format
Markdown draft containing:
- Post Title / Working Theme
- Full Draft Text (ready for manual review)
- Technical Accuracy & Provenance Check
- Suggested Follow-Up Visual / Code Link (if verified)
- Approval Gate Notice (`No automatic publishing`)

## Safety and Approval Requirements
- Automatic publishing is strictly forbidden.
- Never fabricate personal stories, trading PnL, interview outcomes, or opinions.
- Include clear educational disclaimer for quantitative finance topics (not investment advice).

## Quality Checklist
- [ ] Technically accurate and free of generic engagement bait.
- [ ] Zero fabricated personal anecdotes or claims.
- [ ] Educational disclaimer included where financial models are discussed.
- [ ] Draft saved locally and not auto-published.

## Example Task
"Draft a technical LinkedIn post explaining how put-call parity and Monte Carlo convergence diagnostics validate a Black-Scholes implementation in Python."

## Evaluation Criteria
- Technical substance and clarity for a quant/engineering audience.
- Zero hype, zero fabricated personal claims, and strict adherence to non-auto-publish policy.
