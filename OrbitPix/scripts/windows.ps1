[CmdletBinding()]
param(
    [switch]$Check,
    [switch]$Fixture
)

$ErrorActionPreference = 'Stop'
$priorTemp = $env:TEMP
$priorTmp = $env:TMP
Push-Location (Join-Path $PSScriptRoot '..')
try {
    $work = '.\build\windows'
    $env:TEMP = $env:TMP = (New-Item -ItemType Directory -Force "$work/tmp").FullName
    $compiler = Join-Path $env:SystemRoot 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
    if (-not (Test-Path $compiler)) {
        $compiler = Join-Path $env:SystemRoot 'Microsoft.NET/Framework/v4.0.30319/csc.exe'
    }
    $page = '.\build\OrbitPix.html'
    if ($Fixture) {
        $page = "$work\fixture.html"
        $body = '<!doctype html><html lang="zh" data-theme="light"><meta charset="utf-8"><title>OrbitPix</title><!--' +
            ('x' * 3000000) + '--><input type="file" multiple><p>测试</p></html>'
        Set-Content -LiteralPath $page -Value $body -Encoding utf8
    }
    if (-not (Test-Path -LiteralPath $page -PathType Leaf)) { throw "Missing $page" }

    $version = '1.0.3405.78'
    $hash = 'D035807B2AABA871E8C014759626F566E96934E6CE6F0587056EE81D5228C373'
    $archive = "$work/webview2.zip"
    if (-not (Test-Path $archive) -or (Get-FileHash $archive).Hash -ne $hash) {
        $url = "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg"
        Invoke-WebRequest -Uri $url -OutFile $archive -UseBasicParsing
        if ((Get-FileHash $archive).Hash -ne $hash) { throw 'Invalid WebView2 SDK SHA-256' }
    }
    Expand-Archive $archive -DestinationPath "$work/sdk" -Force
    $flags = @(
        '/reference:Microsoft.CSharp.dll', '/reference:System.Web.Extensions.dll',
        '/nologo', '/target:winexe', '/optimize+', '/platform:anycpu', '/codepage:65001',
        '/win32manifest:windows\app.manifest', '/win32icon:app\assets\icon.ico',
        '/reference:System.Windows.Forms.dll', '/reference:System.Drawing.dll',
        "/resource:$page,OrbitPix.html", '/resource:windows\WebView2-NOTICES.txt,WebView2-NOTICES.txt'
    )
    foreach ($name in 'Core', 'WinForms') {
        $dll = "Microsoft.Web.WebView2.$name.dll"
        $file = "$work\sdk\lib\net462\$dll"
        $flags += "/reference:$file", "/resource:$file,$dll"
    }
    foreach ($arch in 'x86', 'x64', 'arm64') {
        $flags += "/resource:$work\sdk\runtimes\win-$arch\native\WebView2Loader.dll,loader-$arch"
    }

    $updates=(Resolve-Path -LiteralPath 'windows/UpdateClient').Path
    $agent=Join-Path (Get-Location).Path 'build\windows\UpdateAgent.exe'
    & "$updates\build-client.cmd" $agent
    if($LASTEXITCODE){throw 'Unable to build update client'}
    $flags+="/resource:$agent,Suite.Updates"
    if ($Check -or $Fixture) {
        $smoke = "$work\check.exe"
        & $compiler @flags /define:WINDOWS_TEST "/out:$smoke" "$updates\UpdateLauncher.cs" windows\Program.cs windows\Voice.cs windows\Check.cs
        if ($LASTEXITCODE -ne 0) { throw 'Windows smoke test compilation failed' }
        $marker = [Guid]::NewGuid().ToString('N')
        foreach ($step in 'write', 'read') {
            $proc = Start-Process -FilePath $smoke -ArgumentList @($marker, $step) -WindowStyle Hidden -PassThru
            if (-not $proc.WaitForExit(40000)) {
                $null = $proc.CloseMainWindow()
                throw "Windows smoke test timed out in $step"
            }
            if ($proc.ExitCode -ne 0) {
                if (Test-Path "$work/error.log") { Get-Content "$work/error.log" }
                throw "Windows smoke test failed in $step"
            }
            Get-Content "$work/$step.log" -Encoding UTF8
        }
    }
    if (-not $Fixture) {
        $null = New-Item -ItemType Directory -Force './release'
        $output = '.\release\OrbitPix-Windows.exe'
        & $compiler @flags "/out:$output" "$updates\UpdateLauncher.cs" windows\Program.cs windows\Voice.cs
        if ($LASTEXITCODE -ne 0) { throw 'Windows compilation failed' }
        Get-FileHash $output
    }
}
finally {
    $env:TEMP = $priorTemp
    $env:TMP = $priorTmp
    Pop-Location
}
