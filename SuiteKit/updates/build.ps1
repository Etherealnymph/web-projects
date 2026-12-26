[CmdletBinding()]
param([switch]$InitializeIdentity, [switch]$SignerOnly)
$ErrorActionPreference = 'Stop'
$dir = $PSScriptRoot
$out = [IO.Path]::GetFullPath((Join-Path $dir '../.work/update-dev'))
[void][IO.Directory]::CreateDirectory($out)
$compiler = Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
$publicKey = Join-Path $dir 'update-public.xml'
$signer = Join-Path $out 'ReleaseSigner.exe'
& $compiler /nologo /optimize+ /codepage:65001 /r:System.Security.dll "/out:$signer" "$dir\ReleaseSigner.cs"
if ($LASTEXITCODE) { throw 'Could not compile the release signer.' }
if ($InitializeIdentity) {
    if (Test-Path -LiteralPath $publicKey) { throw 'A verification key is already pinned. Reuse the original release account.' }
    & $signer init
    if ($LASTEXITCODE) { throw 'Could not initialize release identity.' }
    [IO.File]::Copy("$out\update-public.xml", $publicKey, $false)
} else {
    Copy-Item -LiteralPath $publicKey -Destination "$out\update-public.xml" -Force
}
if ($SignerOnly) { return }
$agent = Join-Path $out 'UpdateAgent.exe'
& $compiler /nologo /codepage:65001 /optimize+ /target:winexe /platform:anycpu "/out:$agent" "/win32icon:$dir\Update.ico" "/win32manifest:$dir\update.manifest" "/resource:$publicKey,updates.pub" /r:System.dll /r:System.Core.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll /r:System.Web.Extensions.dll /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll "$dir\UpdateAgent.cs" "$dir\Install.cs"
if ($LASTEXITCODE) { throw 'Could not compile the update UI.' }
Get-Item -LiteralPath $agent
