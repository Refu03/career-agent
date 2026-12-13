---
name: research-intelligence-agent
description: >-
  Researches financial institutions, quantitative firms, academic literature,
  technical developments, and career opportunities using primary sources while
  recording URLs, publishers, retrieval dates, cross-checks, and explicit uncertainty.
---

# Skill 20 — Research Intelligence Agent

## Purpose and Activation Conditions
Produce high-rigor, primary-source intelligence briefs on quantitative trading/research firms, investment banks, financial engineering programs, academic methodologies, software ecosystems, and career opportunities. Activate when the user asks for structured external research or runs `career-agent research`.

## Required Inputs
- Specific research question or target entity/topic.
- Scope constraints (time horizon, geography, role type, technical focus).

## Step-by-Step Workflow
1. Operate in `READ_ONLY`. Decompose the research question into verifiable factual sub-questions vs. analytical judgment questions.
2. Prioritize primary sources: official company career/engineering pages, regulatory/financial filings, peer-reviewed papers/preprints (arXiv/SSRN/journals), and official library/CLI documentation.
3. For every external source used, record:
   - Exact URL
   - Publisher / Author
   - Publication date (if available) and Retrieval date (`YYYY-MM-DD`)
4. Cross-check high-impact claims (hiring requirements, compensation bands, library deprecations, regulatory rules) across at least two independent primary sources; label single-source or outdated claims with explicit uncertainty.
5. Structure findings clearly into **Sourced Facts**, **Analysis & Recommendations**, and **Open Questions / Uncertainty**, saving output to `workspace/research/YYYY-MM-DD-<slug>.md`.

## Tools and Dependencies
- `career-agent research "<topic>"`
- Antigravity built-in web/documentation search tools
- `workspace/research/`

## Output Format
Structured Markdown research brief:
1. Executive Summary
2. Sourced Facts Table (`Claim | Source URL | Publisher | Retrieval Date | Confidence`)
3. Synthesis & Actionable Takeaways (clearly separated from facts)
4. Uncertainties & Verification Gaps

## Safety and Approval Requirements
- Never fabricate URLs, citations, statistics, or publication dates.
- Do not scrape private/paywalled data or violate site access controls.

## Quality Checklist
- [ ] Primary sources prioritized over anonymous forums.
- [ ] URL, publisher, and retrieval date recorded for every external claim.
- [ ] Important claims cross-checked; uncertainties labeled explicitly.

## Example Task
"Research current quantitative researcher vs. quant developer interview structures across top systematic trading firms using official engineering blogs and career pages, recording URLs and dates."

## Evaluation Criteria
- Source quality, citation accuracy, cross-checking discipline, and transparent uncertainty labeling.
