param([switch]$SkipSite,[switch]$Tests)
$ErrorActionPreference='Stop'
Push-Location -LiteralPath (Split-Path $PSScriptRoot -Parent)
try {
    if(!$SkipSite){node scripts/build.mjs;if($LASTEXITCODE){throw 'Site build failed'}}
    python scripts/assets.py
    if($LASTEXITCODE){throw 'Asset bundle failed'}
    $v=Get-Content -LiteralPath release.json -Raw|ConvertFrom-Json
    [void][IO.Directory]::CreateDirectory((Join-Path (Get-Location).Path 'dist'))
    $csc=Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
    $updates=(Resolve-Path -LiteralPath 'windows/UpdateClient').Path
    $agent=Join-Path (Get-Location).Path 'build\UpdateAgent.exe'
    & "$updates\build-client.cmd" $agent
    if($LASTEXITCODE){throw 'Unable to build update client'}
    $argsList=@('/nologo','/platform:x64','/optimize+','/codepage:65001','/win32icon:art/FolioNest.ico','/win32manifest:windows/app.manifest',
        '/reference:System.Web.Extensions.dll','/reference:System.Windows.Forms.dll','/reference:System.Drawing.dll','/reference:System.IO.Compression.dll',
        '/reference:System.Net.Http.dll','/resource:build/site.zip,site.zip')
    $argsList+=& ./scripts/webview.ps1 -UI 'WinForms'
    if($Tests){
        $argsList+='/target:exe','/define:TESTS','/out:build/Checks.exe','/main:Checks',(Resolve-Path -LiteralPath 'tests/Checks.cs').Path
    }else{
        $argsList+='/target:winexe','/out:dist/FolioNest.exe'
    }
    $argsList+="/resource:$agent,Suite.Updates","$updates\UpdateLauncher.cs"
    $argsList+=(Resolve-Path -LiteralPath 'build/BuildInfo.cs').Path
    $argsList+=Get-ChildItem windows -Filter '*.cs'|ForEach-Object {$_.FullName}
    & $csc @argsList
    if($LASTEXITCODE){throw 'Windows build failed'}
}finally{Pop-Location}
