param([string]$Backup='')
. "$PSScriptRoot/common.ps1"
AssertConfig
if (!$Backup) { $latest=Get-ChildItem -LiteralPath $BackupDir -Filter '*.dump' -File | Sort-Object LastWriteTimeUtc -Descending | Select-Object -First 1; if (!$latest) { throw 'Run backup.ps1 first.' }; $Backup=$latest.FullName }
$Backup=(Resolve-Path -LiteralPath $Backup).Path
if (!(Test-Path -LiteralPath "$Backup.sha256")) { throw 'Missing SHA256 sidecar.' }
$sha=(Get-FileHash -LiteralPath $Backup -Algorithm SHA256).Hash.ToLowerInvariant()
if ($sha -ne (Get-Content -LiteralPath "$Backup.sha256" -Raw).Trim().ToLowerInvariant()) { throw 'Backup checksum mismatch.' }
$id=[guid]::NewGuid().ToString('N').Substring(0,16)
$db="phase8_restore_$id"; $remote="/tmp/$db.dump"; $created=$false
$cid=(DC @('ps','-q','postgres')|Out-String).Trim()
if (!$cid) { throw 'Phase 8 PostgreSQL not running.' }
try {
    Native 'docker' @('cp',$Backup,"${cid}:$remote")
    DC @('exec','-T','postgres','createdb','-U','tripsphere',$db); $created=$true
    DC @('exec','-T','postgres','pg_restore','-U','tripsphere','-d',$db,'--exit-on-error','--no-owner','--no-privileges',$remote)
    $counts=[ordered]@{}
    foreach ($table in @('Property','Room','InventoryNight','Reservation','Payment')) {
        $sql='SELECT count(*) FROM "'+$table+'";'
        # Pipe SQL on stdin to avoid Windows native quote handling.
        $value=$sql | & docker @C exec -T postgres psql -U tripsphere -d $db -At -v ON_ERROR_STOP=1
        if ($LASTEXITCODE -ne 0 -or ($value|Out-String).Trim() -notmatch '^\d+$') { throw "Restore count failed: $table" }
        $counts[$table]=[long]($value|Out-String).Trim()
    }
    if ($counts['Property'] -lt 3 -or $counts['Room'] -lt 1 -or $counts['InventoryNight'] -lt 1) { throw 'Restored catalog/inventory incomplete. Seed and back up again.' }
    SaveJson 'restore-latest.json' ([ordered]@{utc=(Get-Date).ToUniversalTime().ToString('o'); sha256=$sha; restoredCounts=$counts; target=$db; liveDatabaseOverwritten=$false; result='PASS'})
    Write-Host 'PASS: restored into disposable database; live database not overwritten.'
} finally {
    if ($created) { DC @('exec','-T','postgres','dropdb','-U','tripsphere','--if-exists',$db) }
    & docker @C exec -T postgres rm -f $remote | Out-Null
}
