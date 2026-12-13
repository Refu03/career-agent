# MCP Configuration Guide (`mcp/`)

This directory holds reference templates and safety guidance for Model Context Protocol (MCP) integrations verified against **Google Antigravity CLI (`agy 1.5.30`)**.

## Verified Antigravity CLI MCP Paths & Schema

- **Global MCP config:** `~/.gemini/config/mcp_config.json` (managed via `agy mcp add|remove|list|enable|disable`)
- **Workspace plugin MCP config:** `.agents/plugins/career-mcp/mcp_config.json` (ships with `"disabled": true` in `plugin.json` so nothing runs untrusted)
- **Supported transports:** `stdio` (`command`, `args`, `env`) and Streamable HTTP (`url`). Legacy HTTP+SSE is not supported.

## Server Inventory & Verification Status

| Server | Source / Package | Transport | Default State | Trust | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Filesystem (scoped) | `@modelcontextprotocol/server-filesystem@2.4.3` | `stdio` | Disabled (`plugin.json` `disabled: true`) | Disabled | Scoped strictly to `.` (workspace root). Antigravity's built-in file tools already cover normal local file editing. |
| GitHub Official Remote MCP | `https://api.githubcopilot.com/mcp/` | Streamable HTTP | Disabled | Disabled | Official GitHub remote MCP (works without Docker). **Do NOT use deprecated `@modelcontextprotocol/server-github`.** Alternative: `gh` CLI or `GITHUB_TOKEN` REST API. |
| Playwright MCP | `@playwright/mcp@0.0.87` | `stdio` | Disabled | Disabled | Visible, user-controlled browser session only. Requires `npx playwright install chromium`. Never extract cookies/passwords or bypass CAPTCHA/MFA. |
| Research / Search | Antigravity built-in | Built-in | Enabled | Built-in | Read-only web and docs search; record URL, publisher, and retrieval date. |

## Testing Without Modifying Global Machine Settings

Run our local diagnostic command to inspect `agy mcp list`, server flags, or run a live isolated `initialize` + `tools/list` probe on a stdio server:

```powershell
node dist/cli.js mcp status
node dist/cli.js mcp status --probe filesystem
```

See [docs/MCP-SETUP.md](../docs/MCP-SETUP.md) for exact `agy mcp add` commands and credential hygiene rules.
