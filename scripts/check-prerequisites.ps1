<#
.SYNOPSIS
    Non-destructive Windows prerequisite checker for career-agent.
.DESCRIPTION
    Checks Windows, PowerShell, Antigravity CLI (agy), Node.js, npm, uv, Python, Git,
    GitHub CLI (gh), Docker, and Playwright without modifying global machine settings or printing secrets.
#>
[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Write-Host "=== career-agent Windows Prerequisite Check ===" -ForegroundColor Cyan
Write-Host ("OS         : " + [System.Environment]::OSVersion.VersionString)
Write-Host ("PowerShell : " + $PSVersionTable.PSVersion.ToString() + " (" + $PSVersionTable.PSEdition + ")")
Write-Host ""

$tools = @(
    @{ Name = 'agy'; Required = $true; Hint = 'Install Google Antigravity CLI (agy).' },
    @{ Name = 'node'; Required = $true; Hint = 'Install Node.js 20+ LTS from https://nodejs.org/ or winget install OpenJS.NodeJS.LTS' },
    @{ Name = 'npm'; Required = $true; Hint = 'Bundled with Node.js.' },
    @{ Name = 'uv'; Required = $true; Hint = 'Install uv from https://docs.astral.sh/uv/ (used to manage healthy Python 3.11+).' },
    @{ Name = 'git'; Required = $true; Hint = 'Install Git for Windows from https://git-scm.com/download/win' },
    @{ Name = 'gh'; Required = $false; Hint = 'Optional: Install GitHub CLI (winget install GitHub.cli) or set GITHUB_TOKEN env var.' },
    @{ Name = 'docker'; Required = $false; Hint = 'Optional: Only needed for containerized MCP servers.' },
    @{ Name = 'playwright'; Required = $false; Hint = 'Optional: Needed only for visible browser automation workflows.' }
)

$missingRequired = 0
foreach ($t in $tools) {
    $cmd = Get-Command $t.Name -ErrorAction SilentlyContinue
    if ($cmd) {
        $ver = ""
        try {
            $ver = (& $t.Name --version 2>&1 | Select-Object -First 1)
        } catch {
            $ver = "version check failed"
        }
        Write-Host ("[OK]       {0,-12} {1} ({2})" -f $t.Name, $ver, $cmd.Source) -ForegroundColor Green
    } else {
        if ($t.Required) {
            $missingRequired++
            Write-Host ("[MISSING]  {0,-12} REQUIRED - {1}" -f $t.Name, $t.Hint) -ForegroundColor Red
        } else {
            Write-Host ("[OPTIONAL] {0,-12} Not found - {1}" -f $t.Name, $t.Hint) -ForegroundColor Yellow
        }
    }
}

Write-Host ""
if (Get-Command uv -ErrorAction SilentlyContinue) {
    Write-Host "Checking uv-managed Python 3.11 availability..."
    try {
        $pyVer = & uv run --no-project --python 3.11 python -c "import sys; print(sys.version.split()[0])" 2>&1
        Write-Host ("[OK]       uv Python    {0}" -f $pyVer) -ForegroundColor Green
    } catch {
        Write-Host "[WARN]     uv Python 3.11 not yet installed. Run: uv python install 3.11" -ForegroundColor Yellow
    }
}

if ($missingRequired -gt 0) {
    Write-Host ("`nResult: {0} required prerequisite(s) missing." -f $missingRequired) -ForegroundColor Red
    exit 1
}

Write-Host "`nResult: All required prerequisites are available." -ForegroundColor Green
exit 0
