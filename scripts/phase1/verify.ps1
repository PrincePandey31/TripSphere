$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
function Run([string]$Exe,[string[]]$Arguments) { & $Exe @Arguments; if ($LASTEXITCODE -ne 0) { throw "$Exe failed (exit $LASTEXITCODE)" } }
Run 'npm.cmd' @('run','db:verify')
Run 'npm.cmd' @('run','test')
Run 'npm.cmd' @('run','typecheck')
Run 'npm.cmd' @('run','build')
Push-Location 'services/travel-engine'
try { Run '..\..\.venv\Scripts\python.exe' @('-m','pytest','-q') } finally { Pop-Location }
Run 'docker' @('compose','ps')
Write-Host 'Local verification commands completed. Run the live endpoint checks in the README.'
