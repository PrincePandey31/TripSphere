. "$PSScriptRoot/common.ps1"
AssertConfig
New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null
$stamp=(Get-Date).ToUniversalTime().ToString('yyyyMMdd-HHmmss')+'-'+[guid]::NewGuid().ToString('N').Substring(0,8)
$remote="/tmp/tripsphere-$stamp.dump"
$local=Join-Path $BackupDir "tripsphere-$stamp.dump"
$cid=(DC @('ps','-q','postgres')|Out-String).Trim()
if (!$cid) { throw 'Phase 8 PostgreSQL is not running.' }
try {
    DC @('exec','-T','postgres','pg_dump','-U','tripsphere','-d','tripsphere','-Fc','-f',$remote)
    DC @('exec','-T','postgres','pg_restore','--list',$remote) | Out-Null
    Native 'docker' @('cp',"${cid}:$remote",$local)
    if ((Get-Item $local).Length -lt 1) { throw 'Empty dump.' }
    $sha=(Get-FileHash -Algorithm SHA256 -LiteralPath $local).Hash.ToLowerInvariant()
    $sha | Set-Content -LiteralPath "$local.sha256" -Encoding ASCII
    SaveJson 'backup-latest.json' ([ordered]@{utc=(Get-Date).ToUniversalTime().ToString('o'); file=(Split-Path $local -Leaf); bytes=(Get-Item $local).Length; sha256=$sha; format='pg_dump custom'; result='PASS'})
    Write-Host "Backup saved: $local"
} finally { & docker @C exec -T postgres rm -f $remote | Out-Null }
