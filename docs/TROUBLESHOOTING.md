# Windows Troubleshooting Guide

## 1. System `python` fails with `ModuleNotFoundError: No module named 'encodings'`

**Cause:** On this host, `C:\Users\<YOUR_USER>\AppData\Local\Programs\Python\Python312\python.exe` is missing its `Lib/` directory.

**Fix:** Always use `uv` (installed at `C:\Users\<YOUR_USER>\.local\bin\uv.exe`), which manages healthy isolated CPython 3.11.15:

```powershell
uv sync --python 3.11
uv run --python 3.11 pytest
```

## 2. PowerShell 5.1 command chaining errors (`&&` not recognized)

**Cause:** Windows PowerShell 5.1 does not support `&&` / `||` operators.

**Fix:** Use `;` with `$LASTEXITCODE` checks, or launch PowerShell 7 (`pwsh`):

```powershell
npm run typecheck; if ($LASTEXITCODE -eq 0) { npm test }
```

## 3. PowerShell execution policy blocks `.ps1` scripts

**Fix:** Run the script with a process-scoped bypass (does not modify global system policy):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-windows.ps1
```

## 4. `gh` (GitHub CLI) is not installed

**Impact:** Read-only public profile audits still work via `node dist/cli.js github profile --user <username>` using Node's native `fetch` against `https://api.github.com`.

**Optional Fix:** Install GitHub CLI via `winget install --id GitHub.cli` or `https://cli.github.com/`, then run `gh auth login`. Alternatively, set `$env:GITHUB_TOKEN` in your session for authenticated read-only REST API calls.

## 5. GitHub API returns HTTP 403 (rate limit exceeded)

**Cause:** Unauthenticated GitHub REST API requests are limited to 60 requests/hour per IP.

**Fix:** Set a fine-grained read-only token in your PowerShell session:

```powershell
$env:GITHUB_TOKEN = "<your-read-only-pat>"
```

## 6. `career-agent linkedin draft` or `github readme` fails with mode error

**Cause:** Default permission mode is `READ_ONLY`.

**Fix:** Explicitly opt into local drafting with `--mode PROPOSE`:

```powershell
node dist/cli.js --mode PROPOSE linkedin draft --field headline
```

## 7. Playwright browser launch fails

**Cause:** Playwright CLI is installed, but browser binaries are not yet downloaded to `%LOCALAPPDATA%\ms-playwright`.

**Fix (only if visible browser workflows are needed):**

```powershell
npx playwright install chromium
```

## 8. `agy` does not show workspace skills

**Check:**
1. Confirm you launched `agy` inside `career-agent` (or a subdirectory of it).
2. Confirm `.git` exists at the repository root and `.agents/skills.json` contains `{"entries": [{"path": "skills"}]}`.
3. Run `node dist/cli.js skills list` to verify all 20 `SKILL.md` files have valid YAML frontmatter.
