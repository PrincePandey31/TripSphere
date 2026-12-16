$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
function Run([string]$exe,[string[]]$argList){& $exe @argList;if($LASTEXITCODE -ne 0){throw "$exe failed ($LASTEXITCODE)"}}
if(!(Test-Path '.env')){throw 'Existing local .env required'}
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
Run 'docker' @('compose','up','-d','--wait')
Run 'npm.cmd' @('run','db:generate')
Run 'npm.cmd' @('run','db:migrate')
Write-Host 'Phase 3 migration applied. Run verify.ps1.'
