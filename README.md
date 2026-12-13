# career-agent

Personal AI career strategy, software engineering, and quantitative-finance workspace built for **Google Antigravity CLI (`agy 1.5.30`)** on **Windows 11 (PowerShell)**.

> **Safety & Provenance First:** `career-agent` defaults to `READ_ONLY` mode, enforces explicit current-session approval before any external LinkedIn or GitHub write action, tracks personal facts with strict provenance tags (`VERIFIED`, `USER-PROVIDED`, `SUGGESTED`, `UNKNOWN`), and includes educational quantitative models only (not investment advice).

## Core Capabilities

- **Strict TypeScript CLI (`src/`)**: Validated YAML/JSON configuration (`zod`), structured secret-redacting logger, single-use preview-bound approval gate, orchestrator routing, LinkedIn audit/draft workflows, GitHub local/remote read-only audits, verified README generation, MCP diagnostics, and local code review.
- **20 Native Antigravity Specialist Skills (`skills/` + `.agents/skills.json`)**: Discoverable automatically by `agy` via `.agents/skills.json`, covering LinkedIn, resume engineering, recruiter keywords, career strategy, GitHub, Python, quantitative finance, financial mathematics, statistics, visualization, architecture, code review, QA, docs, and research intelligence.
- **6 Specialist Agent Definitions (`agents/`)**: Career Orchestrator, LinkedIn Agent, GitHub Agent, Quantitative Development Agent, Research Agent, and Quality Assurance Agent.
- **Tested Python Quantitative Library (`python/quant_lab/`)**: Black-Scholes-Merton pricing & analytical Greeks + implied volatility, CRR European/American binomial trees, antithetic Monte Carlo GBM simulation, portfolio risk/minimum-variance analytics, time-series AR(1)/EWMA/Jarque-Bera/Ljung-Box diagnostics, and headless Matplotlib plots.
- **Native Antigravity Safety Guard (`.agents/hooks.json`)**: `PreToolUse` command hook (`scripts/agy-safety-hook.mjs`) blocking force-push, repository deletion, and credential extraction while forcing explicit confirmation on external write commands.

## Quick Start (Windows PowerShell)

```powershell
# 1. Check prerequisites (non-destructive)
.\scripts\check-prerequisites.ps1

# 2. Install local Node & isolated Python 3.11 dependencies and build CLI
.\scripts\setup-windows.ps1

# 3. Validate configs, 20 skills, types, Python lint, and Antigravity plugin
.\scripts\validate-project.ps1

# 4. Run full Vitest + pytest suites
.\scripts\run-tests.ps1
```

## Common CLI Commands

```powershell
node dist/cli.js status
node dist/cli.js skills list
node dist/cli.js mcp status
node dist/cli.js linkedin audit --input templates/linkedin/profile-input.md
node dist/cli.js --mode PROPOSE linkedin draft --field headline --original "Current headline"
node dist/cli.js github audit --path .
node dist/cli.js --mode PROPOSE github readme --path . --preview-push
node dist/cli.js github profile --user <github-username>
node dist/cli.js projects audit
node dist/cli.js research "Quantitative Research Recruiting"
node dist/cli.js review --path .
```

## Documentation Map

- [AGENTS.md](AGENTS.md) — Antigravity CLI workspace rules (always active in workspace scope)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — System architecture, module boundaries, and design trade-offs
- [docs/INSTALLATION-WINDOWS.md](docs/INSTALLATION-WINDOWS.md) — Windows 11 & PowerShell setup, including `uv` Python setup
- [docs/MCP-SETUP.md](docs/MCP-SETUP.md) — Verified `agy mcp` schema, disabled-by-default servers, and connection tests
- [docs/SECURITY.md](docs/SECURITY.md) — Threat model, secret redaction, hook enforcement, and prohibited actions
- [docs/PERMISSIONS.md](docs/PERMISSIONS.md) — `READ_ONLY`, `PROPOSE`, and `EXECUTE_WITH_APPROVAL` model
- [docs/WORKFLOWS.md](docs/WORKFLOWS.md) — End-to-end LinkedIn, GitHub, and quantitative research workflows
- [docs/COMMANDS.md](docs/COMMANDS.md) — Complete CLI reference and exit codes
- [docs/SKILLS.md](docs/SKILLS.md) — Inventory of all 20 specialist skills and Antigravity discovery details
- [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) — Windows-specific fixes (including broken system Python and PowerShell 5.1 notes)
- [mcp/README.md](mcp/README.md) — Quick reference for verified MCP servers

## Disclaimer

Quantitative models in `python/quant_lab/` are educational and research implementations designed to demonstrate financial mathematics and software engineering rigor. They are **not** financial or investment advice and do not guarantee returns.
