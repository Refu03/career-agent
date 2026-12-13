<#
.SYNOPSIS
    Runs all automated TypeScript (Vitest) and Python (pytest) tests locally with no live external accounts.
#>
[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
Push-Location $repoRoot
try {
    Write-Host "=== Running career-agent Test Suite ===" -ForegroundColor Cyan

    Write-Host "`n[1/2] Running TypeScript tests (Vitest)..." -ForegroundColor Cyan
    & npm test
    if ($LASTEXITCODE -ne 0) { throw "Vitest suite failed." }

    Write-Host "`n[2/2] Running Python quantitative tests (pytest via uv)..." -ForegroundColor Cyan
    & uv run --python 3.11 pytest
    if ($LASTEXITCODE -ne 0) { throw "pytest suite failed." }

    Write-Host "`nAll automated tests passed." -ForegroundColor Green
} finally {
    Pop-Location
}
