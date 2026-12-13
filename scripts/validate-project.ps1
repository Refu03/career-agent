<#
.SYNOPSIS
    Validates career-agent configuration, 20 specialist skills, TypeScript types, Python lint, and Antigravity plugin schema.
#>
[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
Push-Location $repoRoot
try {
    Write-Host "=== career-agent Validation ===" -ForegroundColor Cyan

    Write-Host "[1/5] TypeScript strict typecheck..."
    & npm run typecheck
    if ($LASTEXITCODE -ne 0) { throw "TypeScript typecheck failed." }

    Write-Host "[2/5] Config & 20-skill completeness verification..."
    & node dist/cli.js status
    if ($LASTEXITCODE -ne 0) { throw "CLI status validation failed." }

    Write-Host "[3/5] Skills manifest verification..."
    & node dist/cli.js skills list | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "Skills validation failed." }

    Write-Host "[4/5] Python static lint (ruff)..."
    & uv run --python 3.11 ruff check python tests/python
    if ($LASTEXITCODE -ne 0) { throw "ruff check failed." }

    if (Get-Command agy -ErrorAction SilentlyContinue) {
        Write-Host "[5/5] Antigravity workspace plugin strict validation..."
        & agy plugin validate .agents/plugins/career-mcp --strict
        if ($LASTEXITCODE -ne 0) { throw "agy plugin validate failed." }
    } else {
        Write-Host "[5/5] Skipping agy plugin validate (agy not on PATH)." -ForegroundColor Yellow
    }

    Write-Host "`nAll validation checks passed." -ForegroundColor Green
} finally {
    Pop-Location
}
