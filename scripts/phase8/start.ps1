param([switch]$RefreshBase)
. "$PSScriptRoot/common.ps1"
AssertConfig
$rev=(Native 'git' @('rev-parse','HEAD')|Out-String).Trim()
if (@(Native 'git' @('status','--porcelain')).Count -gt 0) { $rev='unverified'; Write-Warning 'Working tree not clean; public release will be blocked.' }
$old=$env:PHASE8_REVISION
try {
    $env:PHASE8_REVISION=$rev
    $build=@('build'); if ($RefreshBase) { $build+='--pull' }
    DC ($build+@('engine'))
    DC ($build+@('api'))
    DC @('up','-d','--wait','--wait-timeout','300')
    AssertRuntime
    DC @('ps','-a')
} finally { if ($null -eq $old) { Remove-Item Env:PHASE8_REVISION -ErrorAction SilentlyContinue } else { $env:PHASE8_REVISION=$old } }
Write-Host "Local Phase 8 stack ready at $(BaseUrl)."
