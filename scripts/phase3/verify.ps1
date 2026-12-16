$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
function Run([string]$exe,[string[]]$argList){& $exe @argList;if($LASTEXITCODE -ne 0){throw "$exe failed ($LASTEXITCODE)"}}
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
Run 'npm.cmd' @('run','db:verify')
Run 'npm.cmd' @('run','test')
Run 'npm.cmd' @('run','typecheck')
Push-Location 'apps\backend'
try{Run 'node' @('--env-file=../../.env','--import','tsx','scripts/verify-phase3.ts')}finally{Pop-Location}
Write-Host 'Phase 3 automated verification passed. Run live checks separately.'
