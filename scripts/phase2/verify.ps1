$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
function Run([string]$Exe,[string[]]$ArgsList){ & $Exe @ArgsList; if($LASTEXITCODE -ne 0){throw "$Exe failed ($LASTEXITCODE)"} }
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
Run 'npm.cmd' @('run','db:verify')
Run 'npm.cmd' @('run','test')
Run 'npm.cmd' @('run','typecheck')
Write-Host 'Phase 2 unit/API contracts and Phase 1 DB regression passed. Run live checks separately.'
