# Windows 11 Installation & Setup Guide

Verified on **Windows 11 (`NT 10.0.26300.0`)** with **Windows PowerShell 5.1** and **PowerShell 7 (`pwsh`)**.

## 1. Prerequisites

| Tool | Required? | Verified Version on Host | Notes / Alternatives |
| :--- | :--- | :--- | :--- |
| Google Antigravity CLI (`agy`) | Yes | `1.5.30` | Primary agentic interface |
| Node.js + npm | Yes | `v24.16.0` / `11.13.0` | Node 20+ LTS required |
| `uv` (Astral Python manager) | Yes | `0.11.20` | Manages healthy CPython 3.11+ without global `pip` or admin rights |
| Git for Windows | Yes | `2.54.0.windows.1` | Required for branch workflows and Antigravity root discovery |
| GitHub CLI (`gh`) | Optional | Not installed | Install via `winget install --id GitHub.cli` or download MSI from `https://cli.github.com/`; alternatively set `GITHUB_TOKEN` env var |
| Playwright Chromium | Optional | CLI `1.62.0` (no browsers) | Only needed for visible browser sessions: `npx playwright install chromium` |
| Docker Desktop | Optional | Not installed | Not required; remote Streamable HTTP and stdio Node MCP servers work without Docker |

> **Important Host Note:** The system Python at `C:\Users\<YOUR_USER>\AppData\Local\Programs\Python\Python312\python.exe` is missing its standard library (`Lib/`). Always run Python commands through `uv` (`uv run --python 3.11 ...`), which uses the verified CPython 3.11.15 installation cleanly.

## 2. Automated Local Setup (Non-Destructive, Safe to Rerun)

Open PowerShell in the `career-agent` directory:

```powershell
# Check prerequisites (makes zero changes)
.\scripts\check-prerequisites.ps1

# Install local node_modules, compile TypeScript, sync .venv via uv, check CLI status
.\scripts\setup-windows.ps1
```

If Windows PowerShell restricts local script execution in your session, run with process-scoped bypass only (does not alter global machine policy):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-windows.ps1
```

## 3. Manual Step-by-Step Setup (Equivalent)

```powershell
npm install --no-audit --no-fund
npm run build
uv sync --python 3.11
node dist/cli.js status
```

## 4. Environment Variables (Optional)

Copy `.env.example` to `.env` if needed for local defaults, or set session-scoped variables in PowerShell:

```powershell
# Session-only GitHub token (least-privilege read-only PAT)
$env:GITHUB_TOKEN = "<your-fine-grained-token>"
$env:CAREER_AGENT_GITHUB_USER = "<your-github-username>"
```

Never commit `.env` or paste real tokens into JSON, YAML, Markdown, or terminal logs.

## 5. Verification

```powershell
.\scripts\validate-project.ps1
.\scripts\run-tests.ps1
```
