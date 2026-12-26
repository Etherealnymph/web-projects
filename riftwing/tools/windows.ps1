param([string]$SdkPath = '', [string]$Compiler = '')
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Push-Location -LiteralPath $root
try {
    foreach ($dir in '.work/tmp','.work/cache','windows') {
        [void][System.IO.Directory]::CreateDirectory((Join-Path $root $dir))
    }
    $oldTemp = $env:TEMP
    $oldTmp = $env:TMP
    $env:TEMP = Join-Path $root '.work/tmp'
    $env:TMP = $env:TEMP
    if (-not $Compiler) {
        $Compiler = Join-Path ([Environment]::GetFolderPath('Windows')) 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
    }
    if (-not (Test-Path -LiteralPath $Compiler -PathType Leaf)) { throw 'Missing .NET Framework compiler. Supply -Compiler.' }
    if ($SdkPath) {
        foreach ($file in 'Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll') {
            Copy-Item -LiteralPath (Join-Path $SdkPath "lib/net462/$file") -Destination ./windows
        }
        Copy-Item -LiteralPath (Join-Path $SdkPath 'runtimes/win-x64/native/WebView2Loader.dll') -Destination ./windows
        Copy-Item -LiteralPath (Join-Path $SdkPath 'LICENSE.txt') -Destination ./windows/WebView2-LICENSE.txt
        Copy-Item -LiteralPath (Join-Path $SdkPath 'NOTICE.txt') -Destination ./windows/WebView2-NOTICE.txt
    }
    foreach ($name in 'Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll','WebView2-LICENSE.txt','WebView2-NOTICE.txt') {
        if (-not (Test-Path -LiteralPath (Join-Path './windows' $name) -PathType Leaf)) {
            throw "Missing $name. Provide -SdkPath with an extracted WebView2 SDK as described in README.md."
        }
    }
    node ./tools/build.cjs
    if ($LASTEXITCODE -ne 0) { throw 'Web build failed.' }
    Copy-Item -LiteralPath './assets/OFL.txt','./assets/THREE-LICENSE.txt' -Destination ./windows
    $updates=(Resolve-Path -LiteralPath 'src/UpdateClient').Path
    $agent=Join-Path (Get-Location).Path 'src\UpdateClient\UpdateAgent.exe'
    & "$updates\build-client.cmd" $agent
    if($LASTEXITCODE){throw 'Unable to build update client'}
    $flags = @(
        '/nologo', '/target:winexe', '/platform:x64', '/codepage:65001', '/optimize+', '/debug-',
        '/out:windows/Riftwing.exe', '/win32icon:assets/riftwing.ico', '/win32manifest:src/Riftwing.manifest',
        '/resource:Riftwing.html,Riftwing.html',
        '/reference:System.dll', '/reference:System.Core.dll', '/reference:System.Drawing.dll',
        '/reference:System.Windows.Forms.dll', '/reference:windows/Microsoft.Web.WebView2.Core.dll',
        '/reference:windows/Microsoft.Web.WebView2.WinForms.dll', 'src\Host.cs'
    )
    $flags+="/resource:$agent,Suite.Updates","$updates\UpdateLauncher.cs"
    & $Compiler @flags
    if ($LASTEXITCODE -ne 0) { throw 'C# build failed.' }
    Get-ChildItem -LiteralPath ./windows | Select-Object Name,Length
}
finally {
    $env:TEMP = $oldTemp
    $env:TMP = $oldTmp
    Pop-Location
}
