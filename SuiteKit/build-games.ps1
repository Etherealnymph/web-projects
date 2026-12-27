# Build Windows game packages after PocketArcade's WebView2 NuGet package has been restored.
[CmdletBinding()]
param([string]$Compiler="$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe",[switch]$StarbloomOnly,[switch]$SpatialOnly)
$ErrorActionPreference='Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try{
    if ($StarbloomOnly -and $SpatialOnly) {throw 'Choose one game subset'}
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $selection=if($StarbloomOnly){'--starbloom'}elseif($SpatialOnly){'--spatial'}else{'--all'}
    python SuiteKit/gamepack.py $selection
    if($LASTEXITCODE){throw 'Failed to stage games'}
    $out='SuiteKit/.work/games'
    $updates=(Resolve-Path -LiteralPath 'SuiteKit/updates').Path
    $agent=Join-Path (Get-Location).Path 'SuiteKit\.work\games\UpdateAgent.exe'
    & "$updates\build-client.cmd" $agent
    if($LASTEXITCODE){throw 'Unable to build update client'}
    $core="PocketArcade/build/packages/webview/lib/net462/Microsoft.Web.WebView2.Core.dll"
    $forms="PocketArcade/build/packages/webview/lib/net462/Microsoft.Web.WebView2.WinForms.dll"
    $lib="PocketArcade/build/packages/webview"
    $entry=(Get-Content 'PocketArcade/platform/windows/PocketArcade.cs' -Raw -Encoding UTF8).Split([string[]]@('internal sealed class ArcadeWindow:'),[StringSplitOptions]::None)[0]
    $manifest=Get-Content 'PocketArcade/platform/windows/app.manifest' -Raw
    $utf=[Text.UTF8Encoding]::new($false)
    foreach($app in @('Starbloom','FieldDrift','SimQuest')){
        if($SpatialOnly -and $app -eq 'Starbloom'){continue}
        if($StarbloomOnly -and $app -ne 'Starbloom'){continue}
        $version=if($app -eq 'Starbloom'){'2.2.1.0'}else{'2.0.0.0'}
        $sourceVer=[regex]::Match($entry,'AssemblyVersion\("([0-9.]+)"\)').Groups[1].Value
        if(!$sourceVer){throw 'Cannot read bootstrap version'}
        $dir=if($app -eq 'Starbloom'){'starbloom'}elseif($app -eq 'SimQuest'){'simquest'}else{'field-drift'}
        $ico=if($app -eq 'SimQuest'){'simquest/assets/icon.ico'}else{"$dir/art/$app.ico"}
        $code=$entry.Replace('PocketArcade',$app).Replace($sourceVer,$version).Replace('离线与在线游戏合集',$app).Replace('"windows-test"',('"test-'+$app+'"'))
        [IO.File]::WriteAllText((Join-Path $PWD "$out/$app.cs"),$code,$utf)
        [IO.File]::WriteAllText((Join-Path $PWD "$out/$app.manifest"),$manifest.Replace('PocketArcade',$app).Replace($sourceVer,$version),$utf)
        $zip="$out/$app-res.zip"
        $stream=[IO.File]::Create((Join-Path $PWD $zip))
        try {
            $arc=[IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Create)
            $site=(Resolve-Path "PocketArcade/web/extra/$dir").Path
            foreach($webFile in (Get-Content -LiteralPath "$out/$app-web.txt" -Encoding UTF8)){
                $webSource=Join-Path $site $webFile
                [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($arc,$webSource,"web/$webFile") | Out-Null
            }
            foreach($file in @($core,$forms,"$lib/runtimes/win-x64/native/WebView2Loader.dll","$lib/LICENSE.txt","$lib/NOTICE.txt")){
                [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($arc,(Resolve-Path $file).Path,(Split-Path $file -Leaf)) | Out-Null
            }
        } finally {$arc.Dispose();$stream.Dispose()}
        $cli=@('/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001',"/win32icon:$ico",
        "/win32manifest:$out/$app.manifest","/resource:$zip,games.zip",
        '/r:System.IO.Compression.dll','/r:System.Windows.Forms.dll','/r:System.Drawing.dll',"/r:$core","/r:$forms",
        "/out:$out/$app.exe","/resource:$agent,Suite.Updates","$updates\UpdateLauncher.cs","$out/$app.cs","SuiteKit/GameWindow.cs")
        $cli=$cli|ForEach-Object {$_.Substring(0,1)+$_.Substring(1).Replace("/","\")}
        & $Compiler @cli
        if($LASTEXITCODE){throw "Could not compile $app"}
    }
    python SuiteKit/gamepack.py --package $selection
    if($LASTEXITCODE){throw 'Package failed'}
}finally{Pop-Location}
