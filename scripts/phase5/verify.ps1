$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
& node --experimental-strip-types --test apps/frontend/tests/contracts.test.mjs
if($LASTEXITCODE -ne 0){throw 'Frontend contract tests failed.'}
& npm.cmd run test
if($LASTEXITCODE -ne 0){throw 'Backend regression tests failed.'}
& npm.cmd run typecheck
if($LASTEXITCODE -ne 0){throw 'Typecheck failed.'}
& npm.cmd run build
if($LASTEXITCODE -ne 0){throw 'Frontend production build failed.'}
Write-Host 'Phase 5 contract tests, backend regression, typecheck and build passed. Run live and manual browser checks separately.'
