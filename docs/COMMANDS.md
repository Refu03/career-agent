# CLI Command Reference

All commands can be run via compiled Node.js (`node dist/cli.js <command>`) or directly in development (`npm run dev -- <command>`).

## Global Options

| Flag | Default | Description |
| :--- | :--- | :--- |
| `--mode <mode>` | `READ_ONLY` (or `CAREER_AGENT_MODE`) | Active permission mode: `READ_ONLY`, `PROPOSE`, or `EXECUTE_WITH_APPROVAL` |
| `--json` | `false` | Emit structured JSON output for scripting |
| `-V, --version` | — | Print CLI version (`1.0.0`) |
| `-h, --help` | — | Display command help |

## Commands

| Command | Mode Required | Purpose |
| :--- | :--- | :--- |
| `career-agent status` | `READ_ONLY` | Validate YAML/JSON schemas, 20 skills discovery, agent count, and identity provenance counts |
| `career-agent skills list` | `READ_ONLY` | List all 20 specialist skills and verify YAML frontmatter, 9 required sections, and `.agents/skills.json` registration |
| `career-agent mcp status [--probe <server>]` | `READ_ONLY` | Show `agy mcp list` status, disabled-by-default plugin state, server table, and optional live stdio MCP probe |
| `career-agent linkedin audit [-i <file>] [--no-save]` | `READ_ONLY` | Audit observed LinkedIn profile text and save prioritized report to `workspace/audits/` |
| `career-agent --mode PROPOSE linkedin draft [-f <field>] [-o <text>] [-t <topic>] [--no-save]` | `PROPOSE` | Draft side-by-side LinkedIn headline, About, experience, post, or connection note to `workspace/drafts/` |
| `career-agent github audit [-p <dir>] [--no-save]` | `READ_ONLY` | Inspect local git state, stack, security hygiene, docs, and tests; save report to `workspace/audits/` |
| `career-agent --mode PROPOSE github readme [-p <dir>] [--preview-push] [--no-save]` | `PROPOSE` | Generate code-verified README draft in `workspace/drafts/` with optional remote push preview |
| `career-agent github profile [-u <username>]` | `READ_ONLY` | Perform read-only public GitHub profile & repository audit via REST API |
| `career-agent projects audit [--no-save]` | `READ_ONLY` | Audit local `python/quant_lab/` modules and `workspace/projects/` directories |
| `career-agent research <topic> [-s <url...>] [--no-save]` | `READ_ONLY` | Create a structured, source-tracked research brief in `workspace/research/` |
| `career-agent review [-p <dir>]` | `READ_ONLY` | Scan uncommitted `git diff` for potential hardcoded secrets, sensitive logs, and TODO/FIXME markers |

## Exit Codes

- `0`: Success (all checks/commands passed)
- `1`: Validation error, permission denial, invalid input, missing file, or failed probe/check (error emitted as secret-redacted JSON on stderr)
