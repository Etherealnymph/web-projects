param([switch]$Test)
$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot\.."
$oldTemp=$env:TEMP
$oldTmp=$env:TMP
try {
New-Item -ItemType Directory -Force -Path build,dist | Out-Null
if (!(Test-Path build\wv\lib\net462\Microsoft.Web.WebView2.Core.dll)) {
  $url='https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg'
  Invoke-WebRequest $url -OutFile build\webview2.zip -UseBasicParsing
  if ((Get-FileHash build\webview2.zip).Hash -ne 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74') {throw 'Invalid WebView2 package'}
  Expand-Archive build\webview2.zip build\wv -Force
}
$rel=Get-Content web\release.json -Raw -Encoding UTF8 | ConvertFrom-Json
'[assembly:System.Reflection.AssemblyVersion("'+$rel.version+'.0")][assembly:System.Reflection.AssemblyCompany("Etherealnymph")][assembly:System.Reflection.AssemblyProduct("ClipNest")]' | Set-Content -Path build\Version.cs -Encoding utf8
$flags=@('/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001','/win32icon:assets\ClipNest.ico','/win32manifest:windows\app.manifest','/r:System.Web.Extensions.dll','/r:System.IO.Compression.dll','/r:System.IO.Compression.FileSystem.dll','/r:System.Net.Http.dll','/resource:build\wv\runtimes\win-x64\native\WebView2Loader.dll,WebView2Loader.dll')
foreach($name in 'Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll') {
  $flags+="/r:build\wv\lib\net462\$name"
  $flags+="/resource:build\wv\lib\net462\$name,$name"
}
Get-ChildItem web -File | ForEach-Object { $flags+="/resource:$($_.FullName),$($_.Name)" }
if($Test){$flags+=@('/define:TEST','/out:build\Smoke.exe')} else {$flags+='/out:dist\ClipNest.exe'}
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" @flags windows\Program.cs build\Version.cs
if($LASTEXITCODE){throw 'Compilation failed'}
if($Test){
  $dir=(Resolve-Path build).Path
  $env:TEMP=$dir
  $env:TMP=$dir
  $p=Start-Process -FilePath "$dir\Smoke.exe" -WorkingDirectory $dir -PassThru -WindowStyle Hidden
  if(!$p.WaitForExit(30000)){$p.Kill();throw 'WebView timed out'}
  if($p.ExitCode){Get-Content build\smoke-error.txt;throw 'Native smoke test failed'}
  Get-Content build\windows.json
} else {
  Copy-Item build\wv\LICENSE.txt dist\WebView2-LICENSE.txt
  Copy-Item build\wv\NOTICE.txt dist\WebView2-NOTICE.txt
}
} finally {
  $env:TEMP=$oldTemp
  $env:TMP=$oldTmp
  Pop-Location
}
