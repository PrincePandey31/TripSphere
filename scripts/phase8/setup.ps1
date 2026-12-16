param([ValidateRange(1024,65535)][int]$Port=3226)
. "$PSScriptRoot/common.ps1"
if (!(Test-Path $EnvFile)) {
    if (Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue) { throw 'Port occupied. Choose another -Port; no process stopped.' }
    function Hex { $b=New-Object byte[] 32; $r=[Security.Cryptography.RandomNumberGenerator]::Create(); try { $r.GetBytes($b) } finally { $r.Dispose() }; return ([BitConverter]::ToString($b)).Replace('-','').ToLowerInvariant() }
    $lines=@("PHASE7_DB_PASSWORD=$(Hex)","PHASE7_JWT_SECRET=$(Hex)","PHASE7_PAYMENT_SECRET=$(Hex)","PHASE7_WEB_PORT=$Port",'PHASE7_API_MODE=production','PHASE7_SANDBOX=false',"PHASE8_WEB_ORIGIN=http://127.0.0.1:$Port")
    [IO.File]::WriteAllLines($EnvFile,$lines,(New-Object Text.UTF8Encoding($false)))
} else { Write-Host 'Existing Phase 8 secrets and port preserved.' }
AssertConfig
Native 'docker' @('info','--format','{{.ServerVersion}}')
DC @('config','--quiet')
Write-Host "Phase 8 configured at $(BaseUrl). Sandbox disabled."
