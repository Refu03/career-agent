# Security Policy & Threat Model

## 1. Core Security Principles

1. **Default Read-Only:** `career-agent` starts in `READ_ONLY` mode (`config/permissions.yaml`).
2. **Defense-in-Depth External Write Gating:**
   - **Application layer (`src/permissions.ts`):** Every external write requires `EXECUTE_WITH_APPROVAL` plus a single-use, current-session `ApprovalTicket` hashed against the exact target and preview text.
   - **Antigravity CLI hook layer (`.agents/hooks.json` -> `scripts/agy-safety-hook.mjs`):** `PreToolUse` intercepts `run_command` to hard-deny `git push --force`, `gh repo delete`, destructive remote resets, and browser cookie/credential exfiltration, and returns `force_ask` on `git push`, `gh pr/issue/release`, `gh repo create/edit`, and `npm publish`.
3. **Secret Hygiene & Redaction:**
   - Secrets live strictly in session environment variables or a local credential manager — never in JSON, YAML, Markdown, source files, or Git history.
   - `.gitignore` excludes `.env`, `*.pem`, `*.key`, and logs.
   - `src/logger.ts` redacts GitHub tokens (`ghp_*`, `github_pat_*`, `gho_*`), `Bearer` headers, API keys, passwords, and cookie values automatically from both strings and nested objects.
   - `career-agent review` scans uncommitted diffs for hardcoded token patterns and sensitive `console.log` statements.
4. **No Untrusted MCP Servers:** All external MCP servers ship disabled (`trust: false`, `.agents/plugins/career-mcp/plugin.json` has `"disabled": true`).

## 2. Permanently Forbidden Actions

The following actions are permanently blocked in `config/permissions.yaml` and cannot be approved in any mode:
- Password collection or browser cookie extraction
- MFA, CAPTCHA, access-control, or rate-limit bypass
- Unapproved publishing, posting, messaging, or connection requests
- `git push --force` or rewriting shared remote history
- Repository deletion (`gh repo delete`)
- Secret disclosure or committing credentials
- Fabricating personal qualifications, grades, employers, or metrics

## 3. Responsible Automation Boundaries

- **LinkedIn:** Start from user-provided profile exports or pasted Markdown. If visible browser automation encounters login walls, MFA, CAPTCHA, or anti-bot limits, stop immediately and provide manual copy-paste instructions.
- **Automated Tests:** Never use real LinkedIn or GitHub user accounts in automated test suites (`tests/ts/`, `tests/python/`). All external interactions are mocked.
