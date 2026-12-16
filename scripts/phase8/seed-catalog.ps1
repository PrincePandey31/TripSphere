. "$PSScriptRoot/common.ps1"
AssertRuntime
DC @('exec','-T','api','node','scripts/seed.mjs')
Write-Host 'Synthetic catalog seeded. No privileged demo accounts created by this script.'
