param([Parameter(Mandatory=$true)][string]$RunId)
. "$PSScriptRoot/common.ps1"
AssertRuntime
if ($RunId -notmatch '^\d+$') { throw 'Supply a numeric GitHub Actions run ID.' }
if (@(Native 'git' @('status','--porcelain')).Count) { throw 'Commit and push all source changes first.' }
$rev=(Native 'git' @('rev-parse','HEAD')|Out-String).Trim()
if (!(Get-Command gh -ErrorAction SilentlyContinue)) { throw 'GitHub CLI required for release verification. Install gh and run gh auth login.' }
$run=(Native 'gh' @('run','view',$RunId,'--repo','PrincePandey31/TripSphere','--json','headSha,conclusion,workflowName,jobs')|Out-String)|ConvertFrom-Json
if ($run.headSha -ne $rev -or $run.conclusion -ne 'success' -or $run.workflowName -ne 'TripSphere quality gates') { throw 'CI must pass for exactly the current commit.' }
foreach ($name in @('quality','container-browser')) { if (!@($run.jobs|Where-Object{$_.name -eq $name -and $_.conclusion -eq 'success'}).Count) { throw "CI job not successful: $name" } }
foreach ($name in @('backup-latest.json','restore-latest.json','incident-latest.json','business-regression.json')) {
    $path=Join-Path $Evidence $name
    if (!(Test-Path $path)) { throw "Missing evidence: $name" }
    $data=Get-Content $path -Raw|ConvertFrom-Json
    if (([DateTime]::UtcNow-([DateTime]::Parse($data.utc).ToUniversalTime())).TotalHours -gt 24) { throw "Evidence older than 24 hours: $name" }
}
$b=Get-Content (Join-Path $Evidence 'backup-latest.json') -Raw|ConvertFrom-Json
$r=Get-Content (Join-Path $Evidence 'restore-latest.json') -Raw|ConvertFrom-Json
$i=Get-Content (Join-Path $Evidence 'incident-latest.json') -Raw|ConvertFrom-Json
if ($b.result -ne 'PASS' -or $r.result -ne 'PASS' -or $b.sha256 -ne $r.sha256 -or $r.liveDatabaseOverwritten -ne $false) { throw 'Latest backup and restore evidence must match.' }
$dump=Join-Path $BackupDir $b.file
if (!(Test-Path -LiteralPath $dump) -or (Get-FileHash -LiteralPath $dump -Algorithm SHA256).Hash.ToLowerInvariant() -ne $b.sha256) { throw 'Backup file missing or changed.' }
foreach ($name in @('redis','engine')) { if (!@($i.scenarios|Where-Object{$_.service -eq $name -and $_.failureObserved -and $_.recovered}).Count) { throw "Incident drill not passed: $name" } }
$reg=Get-Content (Join-Path $Evidence 'business-regression.json') -Raw|ConvertFrom-Json
if ($reg.result -ne 'PASS' -or $reg.revision -ne $rev) { throw 'Run local business regression on the current commit.' }
Native 'npm.cmd' @('audit','--audit-level=low')
$py=Join-Path $Root '.venv/Scripts/python.exe'
if (!(Test-Path $py)) { throw 'Local Python virtual environment required for pip-audit.' }
Native $py @('-m','pip_audit','-r','services/travel-engine/requirements.txt')
Native 'powershell' @('-NoProfile','-ExecutionPolicy','Bypass','-File','scripts/phase8/check-live.ps1')
$images=@{}
foreach ($service in @('api','web','engine','postgres','redis','proxy')) {
    $cid=(DC @('ps','-q',$service)|Out-String).Trim()
    $meta=(Native 'docker' @('inspect','--format','{{.Image}}|{{.Config.Image}}',$cid)|Out-String).Trim().Split('|')
    $imageId=$meta[0]; $tag=$meta[1]
    $tagId=(Native 'docker' @('image','inspect','--format','{{.Id}}',$tag)|Out-String).Trim()
    if ($imageId -ne $tagId) { throw "Running image differs from current tag: $service. Recreate and retest." }
    if ($service -in @('api','web','engine')) {
        $labels=(Native 'docker' @('image','inspect','--format','{{json .Config.Labels}}',$tag)|Out-String)|ConvertFrom-Json
        if ($labels.'org.opencontainers.image.revision' -ne $rev) { throw "Rebuild $service from clean current commit." }
    }
    $images[$tag]=$imageId
}
foreach ($tag in $images.Keys) {
    Write-Host "Scanning $tag"
    $ref="local://$tag"
    Native 'docker' @('scout','cves','--exit-code','--only-severity','critical',$ref)
    Native 'docker' @('scout','cves','--exit-code','--only-fixed','--only-severity','high',$ref)
    Native 'docker' @('scout','cves',$ref)
}
Write-Host 'Review all remaining findings, including unfixed high CVEs, and confirm no real traveler data or shared privileged demo passwords exist.'
if ((Read-Host 'Type REVIEWED-SYNTHETIC to attest that remaining risk was reviewed and only synthetic data is present') -cne 'REVIEWED-SYNTHETIC') { throw 'Public release not approved.' }
SaveJson 'release.json' ([ordered]@{utc=(Get-Date).ToUniversalTime().ToString('o'); revision=$rev; runId=$RunId; images=$images; backupSha=$b.sha256; remainingRiskReviewed=$true; result='PASS'})
Write-Host 'Release checks passed for temporary synthetic-data preview only.'
