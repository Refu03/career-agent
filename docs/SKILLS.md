# Specialist Skills Inventory (20/20)

All 20 specialist skills live in `skills/<id>/SKILL.md` with valid Antigravity CLI YAML frontmatter (`name`, `description`) and are automatically discovered by **Google Antigravity CLI (`agy 1.5.30`)** via `.agents/skills.json` (`{"entries": [{"path": "skills"}]}`).

| # | Directory | Antigravity Skill Name | Primary Agent | Focus |
| :--- | :--- | :--- | :--- | :--- |
| 01 | `skills/01-linkedin-profile-auditor/` | `linkedin-profile-auditor` | `linkedin-agent` | Prioritized audit of observed LinkedIn sections |
| 02 | `skills/02-linkedin-profile-optimization/` | `linkedin-profile-optimization` | `linkedin-agent` | Side-by-side profile rewrites preserving factual accuracy |
| 03 | `skills/03-linkedin-content-strategist/` | `linkedin-content-strategist` | `linkedin-agent` | Technical quant/markets/Python LinkedIn posts (no auto-publish) |
| 04 | `skills/04-linkedin-networking-intelligence/` | `linkedin-networking-intelligence` | `linkedin-agent` | Individualized outreach from public context (no scraping/auto-send) |
| 05 | `skills/05-recruiter-keyword-intelligence/` | `recruiter-keyword-intelligence` | `linkedin-agent` / `research-agent` | JD keyword extraction mapped to verified facts vs. gaps |
| 06 | `skills/06-career-strategy-analyst/` | `career-strategy-analyst` | `research-agent` | Quant, financial engineering, IB, risk & data track comparisons |
| 07 | `skills/07-resume-engineering/` | `resume-engineering` | `linkedin-agent` | ATS-readable role-specific resumes grounded in `identity/` |
| 08 | `skills/08-github-profile-optimization/` | `github-profile-optimization` | `github-agent` | GitHub bio, profile README, pinned repos & topics |
| 09 | `skills/09-github-repository-auditor/` | `github-repository-auditor` | `github-agent` | Severity-ranked codebase, security, test & doc audits |
| 10 | `skills/10-github-readme-engineer/` | `github-readme-engineer` | `github-agent` | Code-verified technical README authoring |
| 11 | `skills/11-python-engineering/` | `python-engineering` | `quantitative-agent` | Modular typed Python 3.11+ via `uv`, PEP 8 & pytest |
| 12 | `skills/12-quantitative-finance-researcher/` | `quantitative-finance-researcher` | `quantitative-agent` | Portfolio theory, risk, derivatives, Monte Carlo & assumptions |
| 13 | `skills/13-financial-mathematics-engineer/` | `financial-mathematics-engineer` | `quantitative-agent` | BSM, CRR binomial, stochastic processes, PDEs & invariants |
| 14 | `skills/14-statistical-analysis-engineer/` | `statistical-analysis-engineer` | `quantitative-agent` | Inference, regression, Bayesian, time-series & leakage checks |
| 15 | `skills/15-data-visualization-engineer/` | `data-visualization-engineer` | `quantitative-agent` | Truthful, headless reproducible charts with units & sources |
| 16 | `skills/16-software-architecture-engineer/` | `software-architecture-engineer` | `github-agent` | Modular boundaries, trade-offs, failure modes & CLI design |
| 17 | `skills/17-code-review-engineer/` | `code-review-engineer` | `quality-agent` | File/line diff reviews for bugs, security & maintainability |
| 18 | `skills/18-testing-quality-assurance/` | `testing-quality-assurance` | `quality-agent` | Vitest, pytest, mocked integration & policy gate verification |
| 19 | `skills/19-technical-documentation-engineer/` | `technical-documentation-engineer` | `quality-agent` / `github-agent` | Code-verified architecture, Windows, MCP & workflow docs |
| 20 | `skills/20-research-intelligence-agent/` | `research-intelligence-agent` | `research-agent` | Primary-source firm, academic & career research with citations |

## Verification Command

```powershell
node dist/cli.js skills list
```
