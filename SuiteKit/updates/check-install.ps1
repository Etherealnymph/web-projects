[CmdletBinding()]
param(
    [string]$FeedDirectory = (Join-Path $PSScriptRoot '../../portal/updates'),
    [string]$HudManifest
)
$ErrorActionPreference = 'Stop'
$here = (Get-Item -LiteralPath $PSScriptRoot).FullName
$work = [IO.Path]::GetFullPath((Join-Path $here '../.work'))
[void][IO.Directory]::CreateDirectory($work)
if ((Get-Item -LiteralPath $work -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Linked workspace" }
$folder = Join-Path $work ('install-test-' + [Guid]::NewGuid().ToString('N'))
$compiler = Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
$inputs = @((Get-Item -LiteralPath $FeedDirectory).FullName)
if ($HudManifest) { $inputs += (Get-Item -LiteralPath $HudManifest).FullName }
[void](New-Item -ItemType Directory -Path $folder)
try {
    $exe = Join-Path $folder 'CheckPackages.exe'
    & $compiler /nologo /codepage:65001 /optimize+ /target:exe /main:CheckPackages "/out:$exe" "/resource:$here\update-public.xml,updates.pub" /r:System.dll /r:System.Core.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll /r:System.Web.Extensions.dll /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll "$here\UpdateAgent.cs" "$here\Install.cs" "$here\CheckPackages.cs"
    if ($LASTEXITCODE) { throw 'Could not compile package validation' }
    & $exe @inputs
    if ($LASTEXITCODE) { throw 'An installation check failed' }
} finally {
    $test = Get-Item -LiteralPath $folder -Force
    if ($test.Parent.FullName -ne $work -or $test.Name -notmatch '^install-test-[a-f0-9]{32}$' -or
        $test.FullName -ne $folder -or ($test.Attributes -band [IO.FileAttributes]::ReparsePoint) -or
        (Get-ChildItem -LiteralPath $folder -Force -Recurse -Attributes ReparsePoint | Select-Object -First 1)) {
        throw 'Unexpected test folder. Stopping cleanup.'
    }
    Remove-Item -LiteralPath $folder -Force -Recurse
}
