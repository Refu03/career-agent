<#
.SYNOPSIS
    Idempotent local Windows setup for career-agent (TypeScript CLI + uv Python environment).
.DESCRIPTION
    Does not install global packages, does not require admin rights or Docker, and never prints secrets.
#>
[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
Push-Location $repoRoot
try {
    Write-Host "=== career-agent Local Setup ===" -ForegroundColor Cyan

    & "$PSScriptRoot\check-prerequisites.ps1"
    if ($LASTEXITCODE -ne 0) {
        throw "Prerequisite check failed. Install missing required tools and rerun."
    }

    Write-Host "`n[1/4] Installing Node.js dependencies (local node_modules only)..." -ForegroundColor Cyan
    & npm install --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw "npm install failed." }

    Write-Host "`n[2/4] Building TypeScript CLI..." -ForegroundColor Cyan
    & npm run build
    if ($LASTEXITCODE -ne 0) { throw "TypeScript build failed." }

    Write-Host "`n[3/4] Syncing isolated Python 3.11 environment via uv..." -ForegroundColor Cyan
    & uv sync --python 3.11
    if ($LASTEXITCODE -ne 0) { throw "uv sync failed." }

    Write-Host "`n[4/4] Verifying career-agent CLI status..." -ForegroundColor Cyan
    & node dist/cli.js status
    if ($LASTEXITCODE -ne 0) { throw "CLI status check failed." }

    Write-Host "`nSetup completed cleanly. Review docs/MCP-SETUP.md before enabling any MCP server." -ForegroundColor Green
} finally {
    Pop-Location
}
