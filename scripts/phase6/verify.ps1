$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
Remove-Item Env:PHASE6_SANDBOX,Env:PHASE3_SANDBOX -ErrorAction SilentlyContinue
& powershell -NoProfile -ExecutionPolicy Bypass -File scripts/phase4/verify.ps1
if($LASTEXITCODE -ne 0){throw 'Phase 4/6 regression failed.'}
& powershell -NoProfile -ExecutionPolicy Bypass -File scripts/phase5/verify.ps1
if($LASTEXITCODE -ne 0){throw 'Frontend regression failed.'}
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
$env:PHASE4_PRICING='true'
$env:TRAVEL_ENGINE_URL='http://127.0.0.1:8206'
Push-Location 'apps\backend'
try{& node --env-file=../../.env --import tsx scripts/verify-phase6.ts;if($LASTEXITCODE -ne 0){throw 'Phase 6 database integration failed.'}}finally{Pop-Location;Remove-Item Env:PHASE4_PRICING,Env:TRAVEL_ENGINE_URL -ErrorAction SilentlyContinue}
Write-Host 'Phase 6 regression checks passed. Run live checks separately.'
