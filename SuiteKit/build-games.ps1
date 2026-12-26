# Build the two Windows game packages after PocketArcade's WebView2 NuGet package has been restored.
[CmdletBinding()]
param([string]$Compiler="$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe",[switch]$StarbloomOnly)
$ErrorActionPreference='Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try{
    $selection=if($StarbloomOnly){'--starbloom'}else{'--all'}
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
    foreach($app in @('Starbloom','FieldDrift')){
        if($StarbloomOnly -and $app -ne 'Starbloom'){continue}
        $version=if($app -eq 'Starbloom'){'2.2.1.0'}else{'1.0.2.0'}
        $sourceVer=[regex]::Match($entry,'AssemblyVersion\("([0-9.]+)"\)').Groups[1].Value
        if(!$sourceVer){throw 'Cannot read bootstrap version'}
        $dir=if($app -eq 'Starbloom'){'starbloom'}else{'field-drift'}
        $code=$entry.Replace('PocketArcade',$app).Replace($sourceVer,$version).Replace('离线与在线游戏合集',$app).Replace('"windows-test"',('"test-'+$app+'"'))
        [IO.File]::WriteAllText((Join-Path $PWD "$out/$app.cs"),$code,$utf)
        [IO.File]::WriteAllText((Join-Path $PWD "$out/$app.manifest"),$manifest.Replace('PocketArcade',$app).Replace($sourceVer,$version),$utf)
        $zip="$out/$app-res.zip"
        $stream=[IO.File]::Create((Join-Path $PWD $zip))
        try {
            $arc=[IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Create)
            $site=(Resolve-Path "PocketArcade/web/extra/$dir").Path
            foreach($file in (Get-ChildItem -Recurse -File -LiteralPath $site)){
                $name="web/"+$file.FullName.Substring($site.Length+1).Replace('\','/')
                [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($arc,$file.FullName,$name) | Out-Null
            }
            foreach($file in @($core,$forms,"$lib/runtimes/win-x64/native/WebView2Loader.dll","$lib/LICENSE.txt","$lib/NOTICE.txt")){
                [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($arc,(Resolve-Path $file).Path,(Split-Path $file -Leaf)) | Out-Null
            }
        } finally {$arc.Dispose();$stream.Dispose()}
        $cli=@('/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001',"/win32icon:$dir/art/$app.ico",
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
