param([switch]$ConfirmOfflineDrill)
. "$PSScriptRoot/common.ps1"
if (!$ConfirmOfflineDrill) { throw 'Stop all Phase 8 tunnels first; rerun with -ConfirmOfflineDrill.' }
AssertRuntime
$results=@()
foreach ($service in @('redis','engine')) {
    $timer=[Diagnostics.Stopwatch]::StartNew(); $observed=$false; $recovered=$false; $message=''
    try {
        DC @('stop',$service)
        if ($service -eq 'redis') {
            DC @('exec','-T','api','node','-e',"fetch('http://127.0.0.1:5206/ready').then(r=>{if(r.status!==503)throw Error('expected 503, got '+r.status)}).catch(e=>{console.error(e.message);process.exit(1)})")
        } else {
            DC @('exec','-T','api','node','-e',"fetch('http://engine:8206/ready',{signal:AbortSignal.timeout(5000)}).then(()=>{process.exitCode=1},()=>{console.log('engine unreachable as expected')})")
        }
        $observed=$true
    } catch { $message=$_.Exception.Message }
    finally {
        try { DC @('start',$service); WaitHealth $service; WaitHealth 'api'; $recovered=$true } catch { $message+=' Recovery failed: '+$_.Exception.Message }
    }
    $timer.Stop()
    $results+=[pscustomobject]@{service=$service; failureObserved=$observed; recovered=$recovered; elapsedSeconds=[math]::Round($timer.Elapsed.TotalSeconds,2); message=$message}
}
SaveJson 'incident-latest.json' ([ordered]@{utc=(Get-Date).ToUniversalTime().ToString('o'); scenarios=$results})
$results | Format-Table -AutoSize
if (@($results|Where-Object{!$_.failureObserved -or !$_.recovered}).Count) { throw 'One or more drills failed. Inspect evidence.' }
Write-Host 'PASS: Redis and engine outage/recovery drills. Business regressions are separate.'
