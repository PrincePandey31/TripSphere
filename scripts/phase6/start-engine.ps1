$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
$line=Get-Content '.env'|Where-Object{$_ -match '^PHASE6_SECRET=[a-fA-F0-9]{64}$'}|Select-Object -Last 1
if(!$line){throw 'Run Phase 6 setup first.'}
$env:PHASE6_SECRET=$line.Substring(14)
$env:PHASE6_SANDBOX='true'
Push-Location 'services\travel-engine'
try{& '..\..\.venv\Scripts\python.exe' -m uvicorn app.main:app --host 127.0.0.1 --port 8206;if($LASTEXITCODE -ne 0){throw 'Travel engine failed.'}}finally{Pop-Location;Remove-Item Env:PHASE6_SECRET,Env:PHASE6_SANDBOX -ErrorAction SilentlyContinue}
