$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
$env:PHASE6_SANDBOX='true'
Remove-Item Env:PHASE6_SECRET -ErrorAction SilentlyContinue
try{& powershell -NoProfile -ExecutionPolicy Bypass -File scripts/phase4/start-api.ps1;if($LASTEXITCODE -ne 0){throw 'API failed.'}}finally{Remove-Item Env:PHASE6_SANDBOX -ErrorAction SilentlyContinue}
