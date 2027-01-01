param([switch]$Online,[switch]$DebugBuild)
$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot
$previous=@{}
foreach ($key in 'JAVA_HOME','ANDROID_HOME','GRADLE_USER_HOME','ANDROID_USER_HOME','TMP','TEMP','CLIPNEST_PASS','CLIPNEST_STORE') {
    $previous[$key]=[Environment]::GetEnvironmentVariable($key,'Process')
}
try {
$tools=Join-Path $PSScriptRoot '..\..\_tools'
$gradle='gradle.bat'
if(Test-Path "$tools\gradle-8.9\bin\gradle.bat"){
    $gradle="$tools\gradle-8.9\bin\gradle.bat"
    $env:JAVA_HOME=(Resolve-Path "$tools\jdk").Path
    $env:ANDROID_HOME=(Resolve-Path "$tools\sdk").Path
    $env:GRADLE_USER_HOME=(Resolve-Path "$tools\gradle-home").Path
    $env:ANDROID_USER_HOME=(Resolve-Path "$tools\android-home").Path
}
New-Item -ItemType Directory -Force -Path ..\dist,..\build\temp,src\main\res\drawable-nodpi | Out-Null
$env:TMP=(Resolve-Path ..\build\temp).Path
$env:TEMP=$env:TMP
Copy-Item ..\web\logo.png src\main\res\drawable-nodpi\clipnest.png
$flags=@('--console=plain')
if(!$Online){$flags+='--offline'}
if($DebugBuild){
    & $gradle @flags assembleDebug
    if($LASTEXITCODE){throw 'Build failed'}
    return
}
if(!$env:CLIPNEST_STORE){
    $dir=Join-Path $PSScriptRoot '..\.signing'
    if(!(Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir | Out-Null
        $rng=[System.Security.Cryptography.RandomNumberGenerator]::Create()
        $buffer=New-Object byte[] 30
        $rng.GetBytes($buffer)
        $env:CLIPNEST_PASS=[Convert]::ToBase64String($buffer)
        $rng.Dispose()
        & "$env:JAVA_HOME\bin\keytool.exe" -genkeypair -keystore "$dir\ClipNest.jks" -alias clipnest -storetype PKCS12 -keyalg RSA -keysize 3072 -validity 10000 -storepass:env CLIPNEST_PASS -dname "CN=Etherealnymph, OU=ClipNest"
        if($LASTEXITCODE){throw 'Signing setup failed'}
        $env:CLIPNEST_PASS | Set-Content "$dir\password.txt" -Encoding ascii
    }
    $env:CLIPNEST_STORE=(Resolve-Path "$dir\ClipNest.jks").Path
    $env:CLIPNEST_PASS=(Get-Content "$dir\password.txt" -Raw).Trim()
}
& $gradle @flags assembleRelease
if($LASTEXITCODE){throw 'Build failed'}
$apk=Get-ChildItem 'build\outputs\apk\release' -Filter '*-release.apk' | Select-Object -First 1
if(!$apk){throw 'Missing release APK'}
Copy-Item $apk.FullName '..\dist\ClipNest.apk'
$sign=Get-ChildItem "$env:ANDROID_HOME\build-tools" -Recurse -Filter apksigner.bat | Sort-Object FullName -Descending | Select-Object -First 1
& $sign.FullName verify --verbose '..\dist\ClipNest.apk'
if($LASTEXITCODE){throw 'APK verification failed'}
} finally {
    foreach ($key in $previous.Keys) { [Environment]::SetEnvironmentVariable($key,$previous[$key],'Process') }
    Pop-Location
}
