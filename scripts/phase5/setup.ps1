$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
if(!(Test-Path '.\node_modules') -or !(Test-Path '.\apps\frontend\package.json')){throw 'Complete earlier phase dependency setup first.'}
& npm.cmd run typecheck -w @tripsphere/web
if($LASTEXITCODE -ne 0){throw 'Frontend typecheck failed.'}
Write-Host 'Phase 5 setup complete. No database migration or dependency installation needed.'
