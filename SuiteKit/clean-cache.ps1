#requires -Version 7.2
# Inspect generated intermediate files in a full Windows checkout. No external target paths.
# Stop builds and test apps first. Run with -Group Build or -Group Copies and -List.
# Only use -ApplyReviewedPlan with the digest of the matching, reviewed file list.
# For Copies, a JSON receipt in the archive records the retained path of every duplicate.
[CmdletBinding()]
param(
    [ValidateSet('Build','Copies')][string]$Group = 'Build',
    [ValidatePattern('^[0-9a-fA-F]{64}$')][string]$ApplyReviewedPlan,
    [switch]$List
)
Set-StrictMode -Version Latest
$ErrorActionPreference='Stop'
$root=(Get-Item -LiteralPath $PSScriptRoot).Parent.FullName
$work=Join-Path $root 'SuiteKit\.work'
$prefix=$root + '\'
$bytes=[long]0
$rows=[Collections.Generic.List[object]]::new()
$dirs=[Collections.Generic.List[string]]::new()
$candidates=[Collections.Generic.List[string]]::new()
$duplicates=[Collections.Generic.Dictionary[string,string]]::new()
$tracked=[Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)

function Assert-PlainPath([string]$FullPath) {
    $path=[IO.Path]::GetFullPath($FullPath)
    if ($path -cne $FullPath -or !$path.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase)) {
        throw "Unsafe path $FullPath"
    }
    for($p=$path; $p -and $p.Length -ge $root.Length; $p=[IO.Path]::GetDirectoryName($p)) {
        if([IO.File]::GetAttributes($p) -band [IO.FileAttributes]::ReparsePoint) {
            throw "Linked path $p"
        }
    }
}
if (!(Test-Path -LiteralPath (Join-Path $root '.git')) -or !(Test-Path -LiteralPath (Join-Path $root 'tools\SHA256SUMS'))) {
    throw 'This check is only for the full development checkout'
}
Assert-PlainPath $PSScriptRoot
Assert-PlainPath $work
foreach ($n in (& git -C $root -c core.quotepath=false ls-files)) {
    [void]$tracked.Add($n.Replace('/','\'))
}
if ($LASTEXITCODE) { throw 'Cannot rule out tracked files' }

function Add-CacheItem([string]$Name) {
    $full=[IO.Path]::GetFullPath((Join-Path $root $Name))
    if (!(Test-Path -LiteralPath $full)) { return }
    Assert-PlainPath $full
    $script:candidates.Add($full)
}

function Add-GeneratedChildren([string]$Parent,[string]$Pattern) {
    $dir=Join-Path $root $Parent
    if (!(Test-Path -LiteralPath $dir)) { return }
    Assert-PlainPath $dir
    foreach ($entry in (Get-ChildItem -LiteralPath $dir -Directory -Force)) {
        if ($entry.Name -cmatch $Pattern) { Add-CacheItem ($Parent+'\'+$entry.Name) }
    }
}

if ($Group -eq 'Build') {
    # Generated compiler workspaces, dependency download caches, and isolated WebView test profiles.
    # Project dependencies, SDKs, sources, signing identities, dist and release folders are excluded.
    foreach ($path in @(
        'SuiteKit\.work\npm\_cacache', 'SuiteKit\.work\pip\http-v2',
        'SuiteKit\.work\games\build\test-Starbloom', 'SuiteKit\.work\games\build\test-FieldDrift',
        'SuiteKit\.work\desktop-test\build', 'SuiteKit\.work\desktop-test-final\build',
        'SuiteKit\.work\ride21\desktop-test\build', 'SuiteKit\.work\arcade23\desktop-test\build',
        'SuiteKit\.work\github-final', 'SuiteKit\.work\github-fixed',
        'SuiteKit\.work\github-deploy', 'SuiteKit\.work\github-screen',
        'InkRun\.work\build', 'InkRun\.work\cache\_cacache', 'FolioNest\build\android',
        'OrbitPix\build\pip\http-v2', 'OrbitPix\build\npm\_cacache',
        'OrbitPix\build\windows\test-profile','OrbitPix\build\windows\check.exe',
        'PocketArcade\build\windows-test\games-profile', 'PocketArcade\build\windows-test\profile',
        'streamharbor\.work\desktop-test'
    )) { Add-CacheItem $path }
    Add-GeneratedChildren 'SuiteKit\.work\tmp' '^deploy-build-[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$'
    Add-GeneratedChildren 'SuiteKit\.work\update-dev' '^test-[0-9a-f]{32}$'
    Add-GeneratedChildren 'FolioNest\build\tests' '^[0-9a-f]{32}$'
    Add-GeneratedChildren 'PocketArcade\build\android' '^work-[0-9a-f]{32}$'
    Add-GeneratedChildren 'streamharbor\.work' '^(win-[0-9a-f]{10}|apk-[a-z0-9_]{8})$'
}
if ($Group -eq 'Copies') {
    # Deduplicate only obsolete installer backups. No unique version or source project is a target.
    $backup=Join-Path $work 'before-sync'
    if (Test-Path -LiteralPath $backup) {
        Assert-PlainPath $backup
        $hashes=@{}
        $all=Get-ChildItem -LiteralPath $backup -Recurse -Force -File | Where-Object {
            $_.Length -ge 65536 -and $_.Name -match '\.(exe|apk|zip|msi)(\.[a-f0-9]{12})?$'
        } | Sort-Object @{Expression={$_.FullName.Length}},FullName
        foreach($f in $all) {
            Assert-PlainPath $f.FullName
            $hash=(Get-FileHash -LiteralPath $f.FullName).Hash
            if (!$hashes.ContainsKey($hash)) { $hashes[$hash]=$f.FullName; continue }
            $duplicates.Add($f.FullName,$hashes[$hash])
            Add-CacheItem ($f.FullName.Substring($prefix.Length))
        }
    }
}

function Add-FileToPlan([IO.FileInfo]$Item,[string]$Category) {
    $rel=$Item.FullName.Substring($prefix.Length)
    if ($script:tracked.Contains($rel) -or $rel -match '(^|\\)(\.git|\.signing|\.env|secrets?|credentials|private|node_modules\\\.bin)(\\|$)' -or
        $Item.Name -match '\.(dpapi|pfx|pem|p12|key|jks|keystore|kdbx)$') {
        throw "Protected file $rel"
    }
    if ($Item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Linked file $rel" }
    $script:rows.Add([pscustomobject]@{Name=$rel;Bytes=$Item.Length;Time=$Item.LastWriteTimeUtc.Ticks;Category=$Category})
    $script:bytes+=$Item.Length
}

foreach ($base in ($candidates|Sort-Object -Unique)) {
    $bucket=$base.Substring($prefix.Length)
    $item=Get-Item -LiteralPath $base -Force
    if (!$item.PSIsContainer) { Add-FileToPlan $item $bucket; continue }
    $queue=[Collections.Generic.Queue[string]]::new()
    $queue.Enqueue($base)
    while($queue.Count) {
        $folder=$queue.Dequeue()
        $dirs.Add($folder)
        foreach($entry in (Get-ChildItem -LiteralPath $folder -Force)) {
            if (!$entry.FullName.StartsWith($base+'\',[StringComparison]::OrdinalIgnoreCase) -or
                $entry.Attributes -band [IO.FileAttributes]::ReparsePoint -or $entry.Name -in '.git','.signing','.env') {
                throw "Unexpected entry $($entry.FullName)"
            }
            if($entry.PSIsContainer) { $queue.Enqueue($entry.FullName) }
            else { Add-FileToPlan $entry $bucket }
        }
    }
}
if ($rows.Count -eq 0) { Write-Output 'No qualifying cache files'; return }
$rows=@($rows|Sort-Object Name -CaseSensitive)
$manifest=$root+"|"+$Group+"|"+($rows|ConvertTo-Json -Compress -Depth 2)
$plan=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($manifest)))
foreach($g in ($rows|Group-Object Category)) {
    Write-Output ('{0,10:N1} MiB {1,6} files  {2}' -f (($g.Group|Measure-Object Bytes -Sum).Sum/1MB),$g.Count,$g.Name)
}
if ($List) { $rows | Format-Table Name,Bytes -AutoSize }
Write-Output "Plan $plan"
Write-Output "$($rows.Count) files, $bytes logical bytes"
if (!$ApplyReviewedPlan) { Write-Output 'Inspection only. No changes.'; return }
if ($plan -ne $ApplyReviewedPlan) { throw 'The plan changed. Inspect again first.' }
if ($duplicates.Count -and $Group -eq 'Copies') {
    $map=Join-Path $backup ("duplicates-" + $plan.Substring(0,12) + ".json")
    # Record a restorable relative-path map for redundant archived copies before touching them.
    $pairs=@(foreach($k in ($duplicates.Keys | Sort-Object)) {
        [pscustomobject]@{
            redundant=$k.Substring($backup.Length+1)
            retained=$duplicates[$k].Substring($backup.Length+1)
            sha256=(Get-FileHash -LiteralPath $duplicates[$k]).Hash
        }
    })
    $pairs | ConvertTo-Json -Depth 2 | Out-File -LiteralPath $map -NoClobber -Encoding utf8NoBOM
    Write-Output "Saved lookup $map"
}
foreach ($row in $rows) {
    $file=Join-Path $root $row.Name
    Assert-PlainPath $file
    $current=Get-Item -LiteralPath $file -Force
    if ($current.PSIsContainer -or $current.Length -ne $row.Bytes -or $current.LastWriteTimeUtc.Ticks -ne $row.Time) {
        throw "Changed $file"
    }
    if ($duplicates.ContainsKey($file)) {
        $canonical=$duplicates[$file]
        Assert-PlainPath $canonical
        if ((Get-FileHash -LiteralPath $file).Hash -ne (Get-FileHash -LiteralPath $canonical).Hash) {
            throw 'Backup contents have changed'
        }
    }
    Remove-Item -LiteralPath $file
}
# Only remove empty directories. Never recursively delete or follow links.
foreach ($folder in ($dirs|Sort-Object Length -Descending)) {
    Assert-PlainPath $folder
    if ([IO.Directory]::GetFileSystemEntries($folder).Length -eq 0) {
        [IO.Directory]::Delete($folder,$false)
    }
}
Write-Output "Removed $($rows.Count) reviewed cache files, $bytes logical bytes"
