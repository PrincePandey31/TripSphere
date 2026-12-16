$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
$c=@('compose','--env-file','.env.phase7','-p','tripsphere-phase7','-f','compose.phase7.yml')
if(!(Test-Path '.env.phase7')){throw 'Run setup first.'}
& docker @c exec -T api node scripts/seed.mjs
if($LASTEXITCODE -ne 0){throw 'Catalog seed failed.'}
$s=Read-Host 'Choose password for isolated demo accounts (12-128 characters; existing passwords unchanged)' -AsSecureString
$b=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
try{
 $env:TRIPSPHERE_DEMO_PASSWORD=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)
 if($env:TRIPSPHERE_DEMO_PASSWORD.Length -lt 12 -or $env:TRIPSPHERE_DEMO_PASSWORD.Length -gt 128){throw 'Invalid length.'}
 & docker @c exec -T -e TRIPSPHERE_DEMO_PASSWORD api node --import tsx scripts/seed-phase2.ts
 if($LASTEXITCODE -ne 0){throw 'Account seed failed.'}
}finally{[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b);Remove-Item Env:TRIPSPHERE_DEMO_PASSWORD -ErrorAction SilentlyContinue}
