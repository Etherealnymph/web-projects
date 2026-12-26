# Returns compiler flags only. Offline SDK directories and downloaded SDKs share pinned checksums.
param([string]$UI='Wpf')
$ErrorActionPreference='Stop'
$version='1.0.2903.40'
$pkg=$env:SUITE_WEBVIEW2
if (!$pkg) {
    $pkg=Join-Path (Split-Path $PSScriptRoot -Parent) "build/webview2-$version"
    if (!(Test-Path -LiteralPath "$pkg/lib/net462/Microsoft.Web.WebView2.Core.dll")) {
        $file=Join-Path (Split-Path $PSScriptRoot -Parent) "build/webview2-$version.zip"
        [void][IO.Directory]::CreateDirectory((Split-Path $file))
        if (!(Test-Path -LiteralPath $file)) {
            Invoke-WebRequest -UseBasicParsing -Uri "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile $file
        }
        if ((Get-FileHash $file).Hash -ne 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74') {throw 'Unexpected SDK archive'}
        Expand-Archive -LiteralPath $file -DestinationPath $pkg -Force
    }
}
$checks=@{
    'Microsoft.Web.WebView2.Core.dll'='88A3B62F45225A811CDB85DF6DFD95C2BFF9A0E43E3B04F813B125EACA56CC9F'
    'Microsoft.Web.WebView2.Wpf.dll'='1C5B6C792916D168093EF9B836F33E818D2D15D0C81F0864B5CDDFF97D913319'
    'Microsoft.Web.WebView2.WinForms.dll'='29FC954C3FDE1749817D158F3DD5EBE9EFD3B3CE9708D86092FB1E9F023A1CB0'
    'WebView2Loader.dll'='462B36FD1BE6CA9F7563466A89E57C41EF4A4DEF3E0A84FA885D203AEA4A3AAF'
}
foreach($name in 'Microsoft.Web.WebView2.Core.dll',"Microsoft.Web.WebView2.$UI.dll",'WebView2Loader.dll'){
    $p=if($name -eq 'WebView2Loader.dll'){"$pkg/runtimes/win-x64/native/$name"}else{"$pkg/lib/net462/$name"}
    if((Get-FileHash -LiteralPath $p).Hash -ne $checks[$name]){throw "Unexpected $name"}
    if($name -ne 'WebView2Loader.dll'){"/reference:$p"}
    "/resource:$p,$name"
}
