$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
function Run([string]$exe,[string[]]$argList){& $exe @argList;if($LASTEXITCODE -ne 0){throw "$exe failed ($LASTEXITCODE)"}}
if(!(Test-Path '.env')){throw 'Existing .env required.'}
Run 'docker' @('compose','up','-d','--wait')
if(!(Test-Path '.venv\Scripts\python.exe')){Run 'python' @('-m','venv','.venv')}
Run '.\.venv\Scripts\python.exe' @('-m','pip','install','--no-cache-dir','--disable-pip-version-check','-r','services/travel-engine/requirements.txt')
Run '.\.venv\Scripts\python.exe' @('-m','pip','check')
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
Push-Location 'apps\backend'
try{Run 'node' @('--env-file=../../.env','scripts/prisma.mjs','migrate','status')}finally{Pop-Location}
Write-Host 'Phase 4 setup passed. No new migration or npm dependency.'
