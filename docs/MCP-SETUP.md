# MCP Setup & Verification Guide (`agy 1.5.30`)

All configuration paths, CLI subcommands, and schemas below were verified directly against the installed **Antigravity CLI `1.5.30`** (`agy mcp --help`, `agy mcp add --help`, `agy plugin validate --strict`) and the built-in Antigravity Customization System documentation.

## 1. Verified Antigravity CLI MCP Conventions

- **Global config file:** `~/.gemini/config/mcp_config.json`
- **Plugin config file:** `.agents/plugins/<plugin-name>/mcp_config.json`
- **Management CLI:**
  - `agy mcp list`
  - `agy mcp add [flags] <name> <commandOrUrl> [args...]`
  - `agy mcp enable <name>` / `agy mcp disable <name>` / `agy mcp remove <name>`
- **Supported Transports:**
  - `stdio`: `{ "command": "...", "args": [...], "env": {...} }`
  - Streamable HTTP: `{ "url": "https://..." }` (legacy HTTP+SSE is unsupported)

## 2. Security & Least-Privilege Policy

- All external MCP servers ship **disabled** and **untrusted** by default.
- Never put API tokens or GitHub PATs inside `mcp_config.json`, `config/*.yaml`, source code, or Markdown files.
- Prefer built-in Antigravity local file tools and `gh` CLI / REST API when they already cover the workflow cleanly.

## 3. Verified Server Configurations

### A. Filesystem MCP (Scoped to Project Root)

- **Official package:** `@modelcontextprotocol/server-filesystem@2.4.3` (verified on npm, Windows-compatible via `npx`)
- **Access scope:** Read/write strictly within `.` (the `career-agent` workspace directory)
- **Bundled opt-in plugin:** `.agents/plugins/career-mcp/` (`"disabled": true` by default; passes `agy plugin validate --strict`)
- **Test without enabling globally:**
  ```powershell
  node dist/cli.js mcp status --probe filesystem
  ```
- **Manual enable (only after explicit user review):**
  ```powershell
  agy plugin enable career-mcp
  ```

### B. GitHub Integration (MCP vs. CLI / REST API)

> **Warning:** The legacy npm package `@modelcontextprotocol/server-github` is officially **deprecated and archived** with no security guarantees. Do **not** install it.

Recommended options (in order of simplicity on Windows without Docker):
1. **GitHub CLI (`gh`) or `career-agent` REST API** (simplest, no MCP server required):
   - Read-only public audits work out of the box with `node dist/cli.js github profile --user <username>`.
   - For private or higher-rate-limit read access, set `$env:GITHUB_TOKEN` in your session or install `gh` and run `gh auth login`.
2. **Official GitHub Remote Streamable HTTP MCP** (`https://api.githubcopilot.com/mcp/`):
   - Requires no Docker and no local runtime.
   - To register manually after reviewing permissions (avoid putting tokens in shell history; use interactive prompt or OAuth):
     ```powershell
     # Register endpoint (interactive auth / header supplied at runtime)
     agy mcp add --type http github-remote https://api.githubcopilot.com/mcp/
     ```
   - Alternatively, if Docker Desktop is installed later, GitHub maintains `ghcr.io/github/github-mcp-server`.

### C. Playwright Browser MCP (Visible User-Controlled Sessions Only)

- **Official package:** `@playwright/mcp@0.0.87` (verified on npm, Windows-compatible)
- **Prerequisite:** Install Chromium binaries first: `npx playwright install chromium`
- **Access scope:** Controls a visible browser window; must only be used with user-controlled sessions.
- **Hard limits:** Never extract cookies or passwords, never bypass CAPTCHA/MFA, never auto-post or auto-message on LinkedIn.
- **Manual setup (only after review):**
  ```powershell
  agy mcp add playwright npx -y @playwright/mcp@0.0.87
  ```

### D. Research / Search Tools

- Uses Antigravity CLI's built-in read-only web and documentation search capabilities. No extra MCP server or secret is required.

## 4. Diagnostics Command

```powershell
node dist/cli.js mcp status
```
