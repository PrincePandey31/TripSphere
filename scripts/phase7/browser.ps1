param([string]$ChromePath='')
$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
$port=(Get-Content .env.phase7|Where-Object{$_ -match '^PHASE7_WEB_PORT=\d+$'}|Select-Object -Last 1).Split('=')[1]
if(!$ChromePath){$ChromePath=@("$env:ProgramFiles\Google\Chrome\Application\chrome.exe","${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe","$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe")|Where-Object{Test-Path $_}|Select-Object -First 1}
if(!$ChromePath -or !(Test-Path $ChromePath)){throw 'Chrome not found. Pass -ChromePath or install Chrome.'}
$mode=Get-Content .env.phase7;if($mode -notcontains 'PHASE7_SANDBOX=true' -or $mode -notcontains 'PHASE7_API_MODE=development'){throw 'Payment browser test requires an isolated local sandbox stack.'}
$s=Read-Host 'Enter isolated Phase 7 demo password' -AsSecureString
$b=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
Push-Location tests/phase7-browser
try{
 $env:TRIPSPHERE_DEMO_PASSWORD=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)
 $env:PHASE7_BROWSER_URL="http://127.0.0.1:$port";$env:PHASE7_CHROME=$ChromePath;$env:PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD='1'
 & npm.cmd install --no-audit --no-fund --cache 'P:\npm-cache'
 if($LASTEXITCODE -ne 0){throw 'Playwright install failed.'}
 & npm.cmd test
 if($LASTEXITCODE -ne 0){throw 'Browser tests failed.'}
}finally{Pop-Location;[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b);Remove-Item Env:TRIPSPHERE_DEMO_PASSWORD,Env:PHASE7_BROWSER_URL,Env:PHASE7_CHROME,Env:PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD -ErrorAction SilentlyContinue}
