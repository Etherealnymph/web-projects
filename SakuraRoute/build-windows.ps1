param([string]$Python='python')
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
foreach ($sub in '.work/tmp','.work/cache','.work/packs','.work/spec','dist') {
    [void][IO.Directory]::CreateDirectory((Join-Path $PSScriptRoot $sub))
}
$env:TMP=$env:TEMP=Join-Path $PSScriptRoot '.work/tmp'
$env:PYINSTALLER_CONFIG_DIR=Join-Path $PSScriptRoot '.work/cache'
$env:PYTHONDONTWRITEBYTECODE='1'
$env:PYTHONUTF8='1'
& "$PSScriptRoot\windows\UpdateClient\build-client.cmd"
if($LASTEXITCODE){throw 'Unable to build update client'}
& $Python -m PyInstaller --noconfirm --onefile --windowed --name SakuraRoute --version-file "$PSScriptRoot/windows/version.txt" --icon "$PSScriptRoot/art/SakuraRoute.ico" --paths "$PSScriptRoot/windows" --add-data "$PSScriptRoot/windows/mainland.list;." --add-data "$PSScriptRoot/windows/UpdateClient/UpdateAgent.exe;UpdateClient" --workpath .work/packs --specpath .work/spec --distpath dist windows/SakuraRoute.pyw
if($LASTEXITCODE -ne 0){throw 'Windows build failed.'}
$exe=(Resolve-Path -LiteralPath 'dist/SakuraRoute.exe').Path
$test=Start-Process -FilePath $exe -ArgumentList '--self-test' -WindowStyle Hidden -PassThru
if(!$test.WaitForExit(60000)){throw 'Self-test timed out.'}
if($test.ExitCode -ne 0){throw 'Self-test failed.'}
Get-FileHash -LiteralPath $exe
