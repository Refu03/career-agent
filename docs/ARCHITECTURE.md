# Architecture — career-agent

## 1. High-Level Architecture

`career-agent` separates configuration, policy enforcement, domain workflows, Antigravity native customizations, and quantitative Python research into clean, testable layers.

```mermaid
flowchart TD
    User["User (PowerShell / Antigravity CLI agy)"] --> Agy["Antigravity CLI 1.5.30"]
    User --> CLI["TypeScript CLI (src/cli.ts)"]

    Agy --> Rules["AGENTS.md (Workspace Rules)"]
    Agy --> SkillsManifest[".agents/skills.json -> skills/01..20"]
    Agy --> Hook[".agents/hooks.json -> scripts/agy-safety-hook.mjs"]
    Agy --> Plugin[".agents/plugins/career-mcp (disabled by default)"]

    CLI --> Config["src/config.ts (YAML + Zod Validation)"]
    CLI --> Orchestrator["src/orchestrator.ts"]
    Orchestrator --> Gate["src/permissions.ts (READ_ONLY / PROPOSE / EXECUTE_WITH_APPROVAL)"]
    Orchestrator --> Identity["src/identity.ts (Provenance Ledger)"]
    Orchestrator --> Logger["src/logger.ts (Secret-Redacting JSON Logs)"]
    Orchestrator --> Workflows["src/workflows/ (linkedin, github, research)"]
    Orchestrator --> McpDiag["src/mcp.ts (Diagnostics + Stdio Probe)"]

    Quant["python/quant_lab (uv + Python 3.11)"] --> TestsPy["tests/python (pytest)"]
    CLI --> TestsTs["tests/ts (vitest)"]
```

## 2. Module Boundaries

| Layer | Location | Responsibility |
| :--- | :--- | :--- |
| Native Antigravity Layer | `AGENTS.md`, `.agents/skills.json`, `.agents/hooks.json`, `.agents/plugins/career-mcp/` | Workspace instructions, native 20-skill discovery, `PreToolUse` safety hook, opt-in MCP plugin |
| Declarative Config | `config/agent.yaml`, `config/permissions.yaml`, `config/integrations.yaml` | Single source of truth for agent routing, permission modes, and integration flags, validated by `zod` |
| Identity & Provenance | `identity/*.md`, `src/identity.ts` | Human-editable local memory enforcing `VERIFIED`, `USER-PROVIDED`, `SUGGESTED`, and `UNKNOWN` tags |
| Policy & Security | `src/permissions.ts`, `src/logger.ts`, `scripts/agy-safety-hook.mjs` | Default `READ_ONLY`, single-use preview-bound approval tickets, permanent forbidden action denials, secret redaction |
| Workflows | `src/workflows/linkedin.ts`, `src/workflows/github.ts`, `src/workflows/research.ts` | Pure, testable domain workflows producing local audit reports and side-by-side drafts |
| Quantitative Research | `python/quant_lab/*.py` | Isolated `uv`-managed Python 3.11+ financial mathematics, portfolio, time-series, and plotting library |

## 3. Key Architectural Trade-Offs

1. **Markdown Files for Identity Memory vs. Local Database:** Markdown tables are transparent, Git-diffable, user-editable in any editor, and readable directly by Antigravity without extra database drivers.
2. **GitHub REST API / `gh` CLI vs. Containerized GitHub MCP:** Docker is not installed on the target host and `@modelcontextprotocol/server-github` is officially archived/deprecated. Supporting `gh` CLI, read-only REST API (`fetch` + optional `GITHUB_TOKEN`), and documenting GitHub's official remote Streamable HTTP MCP (`https://api.githubcopilot.com/mcp/`) provides zero-Docker portability.
3. **`uv` Isolated Python 3.11 vs. System Python:** System Python 3.12 on this Windows machine was verified incomplete (`ModuleNotFoundError: No module named 'encodings'`). Pinning Python 3.11 via `uv` guarantees 100% reproducible builds and tests without modifying global Windows PATH.
4. **Disabled-by-Default MCP Plugin:** Shipping `.agents/plugins/career-mcp/plugin.json` with `"disabled": true` satisfies Antigravity's verified plugin schema while keeping untrusted external servers off until explicit user review.

## 4. Failure Modes & Mitigations

| Failure Mode | Mitigation |
| :--- | :--- |
| Malformed YAML/JSON config | `zod` schema validation fails fast with structured error message and non-zero exit code |
| Accidental external write in CLI or `agy` | Default `READ_ONLY` mode + `PermissionGate` ticket hash check + `.agents/hooks.json` `PreToolUse` gate |
| LinkedIn automation blocked by CAPTCHA/MFA | Hard prohibition on bypass; workflows operate offline on user-supplied profile text with manual copy-paste fallback |
| Secret accidentally passed in error/log | `redactSecrets()` and `sanitizeValue()` strip GitHub tokens, Bearer headers, passwords, and cookies automatically |
