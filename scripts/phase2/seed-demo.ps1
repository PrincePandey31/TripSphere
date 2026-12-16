$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..\apps\backend')
$pw=Read-Host 'Choose a unique local demo password (12-128 characters)' -AsSecureString
$bstr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($pw)
try {
  $env:TRIPSPHERE_DEMO_PASSWORD=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
  & node --env-file=../../.env --import tsx ./scripts/seed-phase2.ts
  if($LASTEXITCODE -ne 0){throw 'Demo seed failed'}
} finally {Remove-Item Env:TRIPSPHERE_DEMO_PASSWORD -ErrorAction SilentlyContinue;[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr);$pw.Dispose()}
