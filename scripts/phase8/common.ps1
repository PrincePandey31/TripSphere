$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..\..')
$script:Root = (Get-Location).Path
$script:EnvFile = Join-Path $Root '.env.phase8'
$script:Evidence = Join-Path $Root '.phase8-evidence'
$script:BackupDir = Join-Path $Root '.phase8-backups'
$script:C = @('compose','--env-file','.env.phase8','-p','tripsphere-phase8','-f','compose.phase7.yml','-f','compose.phase8.yml')
function Native([string]$Exe,[string[]]$Arguments) {
    & $Exe @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Exe failed (exit $LASTEXITCODE)." }
}
function DC([string[]]$Arguments) { Native 'docker' ($script:C + $Arguments) }
function Value([string]$Key) {
    $lines = @(Get-Content -LiteralPath $EnvFile | Where-Object { $_ -match ('^'+[regex]::Escape($Key)+'=') })
    if ($lines.Count -ne 1) { throw "Missing or duplicated environment key: $Key" }
    return $lines[0].Substring($Key.Length+1)
}
function AssertConfig {
    if (!(Test-Path $EnvFile)) { throw 'Run Phase 8 setup first.' }
    if ((Value 'PHASE7_API_MODE') -ne 'production' -or (Value 'PHASE7_SANDBOX') -ne 'false') { throw 'Phase 8 must never enable sandbox payments.' }
    foreach ($key in @('PHASE7_DB_PASSWORD','PHASE7_JWT_SECRET','PHASE7_PAYMENT_SECRET')) { if ((Value $key) -notmatch '^[a-f0-9]{64}$') { throw "Invalid secret: $key" } }
    $port=0
    if (![int]::TryParse((Value 'PHASE7_WEB_PORT'),[ref]$port) -or $port -lt 1024 -or $port -gt 65535) { throw 'Invalid port.' }
    # Compose shell environment has precedence over env-file. Reject ambient overrides.
    foreach ($key in @('PHASE7_DB_PASSWORD','PHASE7_JWT_SECRET','PHASE7_PAYMENT_SECRET','PHASE7_WEB_PORT','PHASE7_API_MODE','PHASE7_SANDBOX','PHASE8_WEB_ORIGIN','COMPOSE_PROFILES')) {
        if (Test-Path "Env:$key") { throw "Remove ambient environment override: $key" }
    }
    foreach ($key in @('.env.phase8','.phase8-backups/probe','.phase8-evidence/probe')) {
        & git check-ignore -q -- $key
        if ($LASTEXITCODE -ne 0) { throw "Not ignored by Git: $key" }
    }
    $tracked = @(Native 'git' @('ls-files','--','.env.phase8','.phase8-backups','.phase8-evidence'))
    if ($tracked.Count -gt 0) { throw 'Sensitive Phase 8 files are already tracked.' }
}
function BaseUrl { return ('http://127.0.0.1:'+(Value 'PHASE7_WEB_PORT')) }
function Status([string]$Url) {
    try { return [int](Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 15 -ErrorAction Stop).StatusCode }
    catch { if ($_.Exception.Response) { return [int]$_.Exception.Response.StatusCode }; return 0 }
}
function AssertRuntime {
    AssertConfig
    foreach ($service in @('api','engine')) {
        $mode = (DC @('exec','-T',$service,'printenv','NODE_ENV') | Out-String).Trim()
        $sandbox = (DC @('exec','-T',$service,'printenv','PHASE6_SANDBOX') | Out-String).Trim()
        if ($mode -ne 'production' -or $sandbox -ne 'false') { throw "Unsafe runtime: $service" }
    }
    if ((DC @('exec','-T','api','printenv','PHASE3_SANDBOX') | Out-String).Trim() -ne 'false') { throw 'Legacy payment sandbox enabled.' }
    $binding = (DC @('port','proxy','8080') | Out-String).Trim()
    if ($binding -ne ('127.0.0.1:'+(Value 'PHASE7_WEB_PORT'))) { throw 'Proxy is not bound exclusively to expected loopback port.' }
    foreach ($service in @('postgres','redis','engine','api','web')) {
        $cid = (DC @('ps','-q',$service) | Out-String).Trim()
        if (!$cid) { throw "Missing container: $service" }
        $bindings = (Native 'docker' @('inspect','--format','{{json .HostConfig.PortBindings}}',$cid) | Out-String).Trim()
        if ($bindings -notin @('{}','null')) { throw "Unexpected host port binding: $service" }
    }
}
function SaveJson([string]$Name,$Data) {
    New-Item -ItemType Directory -Force -Path $Evidence | Out-Null
    $Data | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath (Join-Path $Evidence $Name) -Encoding UTF8
}
function WaitHealth([string]$Service,[int]$Seconds=120) {
    $deadline=(Get-Date).AddSeconds($Seconds)
    do {
        $cid=(DC @('ps','-q',$Service)|Out-String).Trim()
        if ($cid) {
            $health=(Native 'docker' @('inspect','--format','{{.State.Health.Status}}',$cid)|Out-String).Trim()
            if ($health -eq 'healthy') { return }
        }
        Start-Sleep -Seconds 3
    } while ((Get-Date) -lt $deadline)
    throw "$Service did not become healthy."
}
