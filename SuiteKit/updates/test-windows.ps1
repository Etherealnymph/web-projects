[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$dir = $PSScriptRoot
$work = [IO.Path]::GetFullPath((Join-Path $dir '../.work/update-dev'))
$folder = Join-Path $work ('test-' + [Guid]::NewGuid().ToString('N'))
[void][IO.Directory]::CreateDirectory($folder)
$compiler = Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
$old = $env:SUITE_RELEASE_IDENTITY
try {
    # A fixture signature can never be accepted by production clients.
    $env:SUITE_RELEASE_IDENTITY = $folder
    $signer = Join-Path $folder 'ReleaseSigner.exe'
    & $compiler /nologo /codepage:65001 /r:System.Security.dll "/out:$signer" "$dir\ReleaseSigner.cs"
    if ($LASTEXITCODE) { throw 'Signer compile' }
    & $signer init
    if ($LASTEXITCODE) { throw 'Fixture identity' }
    $test = Join-Path $folder 'UpdateTests.exe'
    $key = Join-Path $folder 'update-public.xml'
    & $compiler /nologo /codepage:65001 /optimize+ /target:exe /main:UpdateTests "/out:$test" "/win32icon:$dir\Update.ico" "/win32manifest:$dir\update.manifest" "/resource:$key,updates.pub" /r:System.dll /r:System.Core.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll /r:System.Web.Extensions.dll /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll "$dir\UpdateAgent.cs" "$dir\Install.cs" "$dir\UpdateTests.cs"
    if ($LASTEXITCODE) { throw 'Test compile' }
    @'
import sys,zipfile
from pathlib import Path
sys.path.insert(0,sys.argv[1])
import release
release.BUILT=Path(sys.argv[2])
z=release.BUILT/'Inkdeck-sample.zip'
with zipfile.ZipFile(z,'w') as f:
    for name in ['_internal/app.dll','_internal/new/app.dll','Inkdeck.exe','data/personal.note','settings.json']:
        f.writestr('Inkdeck/'+name,'new')
doc=release.envelope('Inkdeck','2026-12-26')
doc['windows']=release.sign('Inkdeck','1.0.2',doc['published'],z)
release.write_manifest(release.BUILT/'Inkdeck.json',doc)
'@ | python - $dir $folder
    if ($LASTEXITCODE) { throw 'Fixture release' }
    & $test $folder
    Write-Host "Test files $folder"
    if ($LASTEXITCODE) { throw 'Tests failed' }
} finally {
    $env:SUITE_RELEASE_IDENTITY = $old
    $key = Join-Path $folder 'updates-v1.dpapi'
    if ((Test-Path -LiteralPath $key) -and (Get-Item -LiteralPath $key).FullName.StartsWith($work + '\test-')) {
        Remove-Item -LiteralPath $key
    }
}
