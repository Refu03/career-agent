# career-agent — Antigravity Project Instructions

This file defines mandatory workspace rules for Google Antigravity CLI (`agy`) sessions operating inside `career-agent`.

## 1. Mission & Focus Areas

`career-agent` is a local-first AI career strategy, software engineering, and quantitative-finance workspace targeting:
- Financial Mathematics, Quantitative Finance, Quantitative Research, Financial Engineering
- Investment Banking & Financial Markets
- Python, Statistics & Econometrics, Mathematical Modelling, Data Analysis & Software Engineering

## 2. Provenance & Anti-Fabrication Rules (Mandatory)

Read `identity/` files before making any claims about the user. Every personal claim MUST carry a provenance tag:
- `VERIFIED`: Supported by evidence or explicitly confirmed by the user.
- `USER-PROVIDED`: Stated by the user, not independently verified.
- `SUGGESTED`: Generated recommendation or draft phrasing.
- `UNKNOWN`: Missing information — must be flagged, never guessed.

**Never** assume, invent, or silently promote qualifications, grades, universities, internships, jobs, awards, certifications, metrics, or skills into `VERIFIED` facts.

## 3. Permission Model & Approval Gates

Default mode is **`READ_ONLY`**.

- **`READ_ONLY`**: Read local files, inspect public/authorized remote metadata, run research, generate local reports.
- **`PROPOSE`**: Edit local files, create drafts in `workspace/drafts/`, prepare git branches/diffs, run local tests.
- **`EXECUTE_WITH_APPROVAL`**: Apply a single, exact, previewed external action (LinkedIn edit/post/message, GitHub push/PR/issue/metadata update) **only after** explicit, action-specific, current-session user approval.

### Hard Prohibitions
Never attempt:
- Password or browser cookie extraction or storage
- CAPTCHA, MFA, access-control, or rate-limit bypass
- Unapproved publishing, posting, messaging, or connection requests
- `git push --force`, repository deletion, or rewriting shared history
- Printing or committing secrets/tokens in JSON, code, Markdown, or logs
- Presenting educational quantitative models as financial/investment advice

## 4. Antigravity Discovery Conventions (`agy 1.5.30`)

- **Rules**: This `AGENTS.md` file (always active in workspace scope).
- **Skills**: Registered in `.agents/skills.json` pointing to `skills/` (20 specialist skills, `01-linkedin-profile-auditor` through `20-research-intelligence-agent`).
- **Safety Hook**: `.agents/hooks.json` runs `scripts/agy-safety-hook.mjs` on `PreToolUse` for `run_command`.
- **MCP Servers**: Disabled by default (`.agents/plugins/career-mcp/plugin.json` has `"disabled": true`). Enable only after explicit user review. See `docs/MCP-SETUP.md`.

## 5. Agent & Skill Routing

Consult `config/agent.yaml` and `agents/` specs:
- **Orchestrator** (`agents/orchestrator.md`): Selects skills, coordinates specialists, enforces permission policy.
- **LinkedIn Agent** (`agents/linkedin-agent.md`): Skills 01–05, 07.
- **GitHub Agent** (`agents/github-agent.md`): Skills 08–10, 16, 19.
- **Quantitative Agent** (`agents/quantitative-agent.md`): Skills 11–15.
- **Research Agent** (`agents/research-agent.md`): Skills 05, 06, 20.
- **Quality Agent** (`agents/quality-agent.md`): Skills 17–19.

## 6. Windows Toolchain Note

- Use Node.js / npm (`npm run build`, `npm test`, `npm run dev -- ...`) for the TypeScript CLI.
- Use **`uv`** (`uv sync`, `uv run --python 3.11 pytest`) for all Python quantitative work (bypasses incomplete system Python on Windows).
- Prefer `gh` CLI (if installed) or least-privilege `GITHUB_TOKEN` REST API for GitHub read-only inspection.
