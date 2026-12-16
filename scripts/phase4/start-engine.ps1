$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..\services\travel-engine')
& '..\..\.venv\Scripts\python.exe' -m uvicorn app.main:app --host 127.0.0.1 --port 8206
if($LASTEXITCODE -ne 0){throw 'Travel engine exited with an error.'}
