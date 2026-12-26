[CmdletBinding()]
param([string]$Compiler = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe")
$ErrorActionPreference = 'Stop'
$oldTemp=$env:TEMP
$oldTmp=$env:TMP
Push-Location (Join-Path $PSScriptRoot '..')
try {
    New-Item -ItemType Directory -Force -Path build/tmp,build/packages,build/windows,release | Out-Null
    $env:TEMP=(Resolve-Path 'build/tmp').Path
    $env:TMP=$env:TEMP
    $package='build/packages/webview.zip'
    $version='1.0.2903.40'
    $expected='EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74'
    if(!(Test-Path $package)){
        Invoke-WebRequest -Uri "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile $package -UseBasicParsing
    }
    if((Get-FileHash $package -Algorithm SHA256).Hash -ne $expected){throw 'Unexpected WebView2 package checksum.'}
    $sdk='build/packages/webview'
    if(!(Test-Path "$sdk/lib/net462/Microsoft.Web.WebView2.WinForms.dll")){
        Expand-Archive -LiteralPath $package -DestinationPath $sdk -Force
    }
    $core="$sdk/lib/net462/Microsoft.Web.WebView2.Core.dll"
    $forms="$sdk/lib/net462/Microsoft.Web.WebView2.WinForms.dll"
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    Add-Type -AssemblyName System.IO.Compression
    $zip='build/windows/games.zip'
    $file=[IO.File]::Create((Join-Path $PWD.Path $zip))
    try{
        $archive=[IO.Compression.ZipArchive]::new($file,[IO.Compression.ZipArchiveMode]::Create)
        foreach($entry in (Get-ChildItem web -File -Recurse)){
            $name=$entry.FullName.Substring($PWD.Path.Length+1).Replace('\','/')
            [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$entry.FullName,$name) | Out-Null
        }
        foreach($path in @($core,$forms,"$sdk/runtimes/win-x64/native/WebView2Loader.dll","$sdk/LICENSE.txt","$sdk/NOTICE.txt")){
            [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,(Resolve-Path $path).Path,(Split-Path $path -Leaf)) | Out-Null
        }
    } finally {
        if ($archive) { $archive.Dispose() }
        $file.Dispose()
    }
    $updates=(Resolve-Path -LiteralPath 'platform/windows/UpdateClient').Path
    $agent=Join-Path (Get-Location).Path 'build\windows\UpdateAgent.exe'
    & "$updates\build-client.cmd" $agent
    if($LASTEXITCODE){throw 'Unable to build update client'}
    $cli=@('/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001','/win32icon:art/PocketArcade.ico',
        '/win32manifest:platform/windows/app.manifest',"/resource:$zip,games.zip",
        '/r:System.IO.Compression.dll','/r:System.Windows.Forms.dll','/r:System.Drawing.dll',"/r:$core","/r:$forms",
        '/out:release/PocketArcade.exe',"/resource:$agent,Suite.Updates","$updates\UpdateLauncher.cs",'platform/windows/PocketArcade.cs')
    $cli = $cli | ForEach-Object { $_.Substring(0,1)+$_.Substring(1).Replace("/","\") }
    & $Compiler @cli
    if($LASTEXITCODE -ne 0){throw 'Windows compilation failed'}
    Get-Item release/PocketArcade.exe | Select-Object Name,Length
} finally {
    $env:TEMP=$oldTemp
    $env:TMP=$oldTmp
    Pop-Location
}

