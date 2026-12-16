$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
function Run([string]$Exe, [string[]]$Arguments) {
    & $Exe @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Exe failed (exit $LASTEXITCODE). Correct the error before rerunning setup." }
}
foreach ($tool in @('node','npm.cmd','python','docker','git')) { if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw "Missing command: $tool" } }
$major = [int]((& node --version).TrimStart('v').Split('.')[0])
if ($major -lt 22) { throw 'Node.js 22 or newer is required.' }
Run 'docker' @('info','--format','{{.ServerVersion}}')
if (-not (Test-Path '.git')) { Run 'git' @('init') }
if (-not (Test-Path '.env')) {
    $bytes = New-Object byte[] 24
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $secret = -join ($bytes | ForEach-Object { $_.ToString('x2') })
    (Get-Content '.env.example' -Raw).Replace('REPLACE_WITH_RANDOM_HEX',$secret) | Set-Content '.env' -Encoding ascii
}
Run 'docker' @('compose','up','-d','--wait')
if (Test-Path 'package-lock.json') { Run 'npm.cmd' @('ci','--no-audit','--no-fund') } else { Run 'npm.cmd' @('install','--no-audit','--no-fund') }
Run 'npm.cmd' @('run','db:generate')
Run 'npm.cmd' @('run','db:migrate')
Run 'npm.cmd' @('run','db:seed')
if (-not (Test-Path '.venv\Scripts\python.exe')) { Run 'python' @('-m','venv','.venv') }
Run '.\.venv\Scripts\python.exe' @('-m','pip','install','--disable-pip-version-check','--no-cache-dir','-r','services/travel-engine/requirements.txt')
Write-Host 'Setup completed. Run scripts\phase1\verify.ps1 before starting the application.'
