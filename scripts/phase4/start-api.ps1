$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
$env:PHASE4_PRICING='true'
$env:TRAVEL_ENGINE_URL='http://127.0.0.1:8206'
Remove-Item Env:DATABASE_URL,Env:REDIS_URL,Env:JWT_SECRET,Env:PHASE3_SANDBOX -ErrorAction SilentlyContinue
$ready=Invoke-RestMethod 'http://127.0.0.1:8206/ready' -TimeoutSec 5
if($ready.status -ne 'ready'){throw 'Start the travel engine first.'}
& npm.cmd run dev:api
if($LASTEXITCODE -ne 0){throw 'Booking API exited with an error.'}
