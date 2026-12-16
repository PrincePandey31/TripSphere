param([ValidateRange(1,10000)][int]$Samples=5,[ValidateRange(5,3600)][int]$IntervalSeconds=15)
. "$PSScriptRoot/common.ps1"
AssertConfig
$base=BaseUrl
New-Item -ItemType Directory -Force -Path $Evidence | Out-Null
$file=Join-Path $Evidence 'monitor.csv'
for ($i=0;$i -lt $Samples;$i++) {
    $timer=[Diagnostics.Stopwatch]::StartNew(); $http=Status "$base/api/travel/properties"; $timer.Stop()
    $health=[ordered]@{}
    foreach ($service in @('postgres','redis','engine','api','web','proxy')) {
        $cid=(& docker @C ps -q $service | Out-String).Trim()
        $h='missing'; if ($cid) { $h=(& docker inspect --format '{{.State.Health.Status}}' $cid | Out-String).Trim() }
        $health[$service]=$h
    }
    $ok=($http -eq 200 -and @($health.Values|Where-Object{$_ -ne 'healthy'}).Count -eq 0)
    $row=[pscustomobject]([ordered]@{utc=(Get-Date).ToUniversalTime().ToString('o'); http=$http; latencyMs=$timer.ElapsedMilliseconds; postgres=$health.postgres; redis=$health.redis; engine=$health.engine; api=$health.api; web=$health.web; proxy=$health.proxy; healthy=$ok})
    $row | Export-Csv -LiteralPath $file -Append -NoTypeInformation
    if (!$ok) { Write-Warning 'Service health degraded.' }; $row | Format-Table -AutoSize
    if ($i -lt ($Samples-1)) { Start-Sleep -Seconds $IntervalSeconds }
}
