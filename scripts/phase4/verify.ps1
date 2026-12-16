$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
function Run([string]$exe,[string[]]$argList){& $exe @argList;if($LASTEXITCODE -ne 0){throw "$exe failed ($LASTEXITCODE)"}}
Push-Location 'services\travel-engine'
try{Run '..\..\.venv\Scripts\python.exe' @('-m','pytest','-q','-s')}finally{Pop-Location}
$env:PHASE4_PRICING='false'
Run 'powershell' @('-NoProfile','-ExecutionPolicy','Bypass','-File','scripts/phase3/verify.ps1')
$ready=Invoke-RestMethod 'http://127.0.0.1:8206/ready' -TimeoutSec 5
if($ready.status -ne 'ready'){throw 'Start Phase 4 engine in another terminal.'}
$env:PHASE4_PRICING='true';$env:TRAVEL_ENGINE_URL='http://127.0.0.1:8206'
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
Push-Location 'apps\backend'
try{Run 'node' @('--env-file=../../.env','--import','tsx','scripts/verify-phase3.ts')}finally{Pop-Location;Remove-Item Env:PHASE4_PRICING,Env:TRAVEL_ENGINE_URL -ErrorAction SilentlyContinue}
Write-Host 'Phase 4 Python, backend regression and priced booking integration checks passed.'
