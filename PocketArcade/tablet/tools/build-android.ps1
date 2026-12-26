# Run from the project root. Requires JDK 17 and Android SDK build-tools 34.0.0 / API 35.
[CmdletBinding()]
param(
    [string]$JavaRoot = $env:JAVA_HOME,
    [string]$SdkRoot = $env:ANDROID_SDK_ROOT
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
function Invoke-PocketTool {
    param([string]$Executable,[string[]]$ToolArgs)
    & $Executable @ToolArgs
    if ($LASTEXITCODE -ne 0) { throw "Tool failed ($LASTEXITCODE): $Executable" }
}
function Resolve-PocketDependency {
    param([string]$Candidate, [string]$Default)
    if ([string]::IsNullOrWhiteSpace($Candidate)) { $Candidate = $Default }
    return (Resolve-Path -LiteralPath $Candidate).Path
}

Push-Location -LiteralPath (Join-Path $PSScriptRoot '..')
$oldTemp=$env:TEMP
$oldTmp=$env:TMP
try {
    $javaBase=Resolve-PocketDependency $JavaRoot '../_tools/jdk'
    $sdk=Resolve-PocketDependency $SdkRoot '../_tools/sdk'
    $java=Join-Path $javaBase 'bin/java.exe'
    $javac=Join-Path $javaBase 'bin/javac.exe'
    $jar=Join-Path $javaBase 'bin/jar.exe'
    $keytool=Join-Path $javaBase 'bin/keytool.exe'
    $bt=Join-Path $sdk 'build-tools/35.0.0'
    $aapt2=Join-Path $bt 'aapt2.exe'
    $aapt=Join-Path $bt 'aapt.exe'
    $zipalign=Join-Path $bt 'zipalign.exe'
    $d8=Join-Path $bt 'lib/d8.jar'
    $apksigner=Join-Path $bt 'lib/apksigner.jar'
    $android=Join-Path $sdk 'platforms/android-35/android.jar'
    $stubs=Join-Path $bt 'core-lambda-stubs.jar'
    foreach ($source in @($java,$javac,$jar,$keytool,$aapt2,$zipalign,$d8,$apksigner,$android,$stubs,
            'web/index.html','web/app.js','web/session.js','web/games/classics.js','web/games/table.js','web/games/arcade.js','art/launcher.png','platform/android/AndroidManifest.xml')) {
        if (!(Test-Path -LiteralPath $source -PathType Leaf)) { throw "Missing input: $source" }
    }

    $out='build/android/work-'+[Guid]::NewGuid().ToString('N')
    $signing=if($env:POCKET_SIGNING){(Resolve-Path $env:POCKET_SIGNING).Path}else{'build/signing'}
    $store="$signing/arcade.p12"
    $passwordPath="$signing/store.pass"
    New-Item -ItemType Directory -Force -Path 'build/tmp','release',$signing,"$out/classes","$out/dex","$out/res/mipmap-xxxhdpi" | Out-Null
    $env:TEMP=(Resolve-Path -LiteralPath 'build/tmp').Path
    $env:TMP=$env:TEMP
    $jvm=@("-Djava.io.tmpdir=$env:TEMP","-Duser.home=$env:TEMP")
    $launcher=@("-J-Djava.io.tmpdir=$env:TEMP","-J-Duser.home=$env:TEMP")
    if(!$env:POCKET_SIGNING){Set-Content -LiteralPath "$signing/.gitignore" -Value '*' -Encoding Ascii}
    elseif(!(Test-Path $store) -or !(Test-Path $passwordPath)){throw 'Signing inputs missing'}
    if ((Test-Path -LiteralPath $store) -and !(Test-Path -LiteralPath $passwordPath)) {
        throw "The existing signing key requires its original build/signing/store.pass"
    }
    if (!(Test-Path -LiteralPath $passwordPath)) {
        $bytes=New-Object byte[] 36
        $rng=[System.Security.Cryptography.RandomNumberGenerator]::Create()
        try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
        Set-Content -LiteralPath $passwordPath -Value ([Convert]::ToBase64String($bytes)) -Encoding Ascii -NoNewline
        [Array]::Clear($bytes,0,$bytes.Length)
    }
    if (!(Test-Path -LiteralPath $store)) {
        Invoke-PocketTool $keytool ($launcher+@('-genkeypair','-keystore',$store,'-storetype','PKCS12',
            '-storepass:file',$passwordPath,'-keypass:file',$passwordPath,'-alias','pocketarcade',
            '-keyalg','RSA','-keysize','3072','-validity','10958','-dname','CN=PocketArcade','-noprompt'))
    }

    Copy-Item -LiteralPath 'platform/android/res/values','platform/android/res/values-night' -Destination "$out/res" -Recurse
    Copy-Item -LiteralPath 'art/launcher.png' -Destination "$out/res/mipmap-xxxhdpi/launcher.png"
    Invoke-PocketTool $aapt2 @('compile','--dir',"$out/res",'-o',"$out/resources.zip")
    Invoke-PocketTool $aapt2 @('link','-I',$android,'--manifest','platform/android/AndroidManifest.xml',
        '--min-sdk-version','26','--target-sdk-version','35','-o',"$out/base.apk","$out/resources.zip")
    Invoke-PocketTool $javac ($launcher+@('-encoding','UTF-8','-source','8','-target','8','-bootclasspath',"$android;$stubs",
        '-d',"$out/classes",'platform/android/src/MainActivity.java','platform/android/src/AppUpdateActivity.java'))
    Invoke-PocketTool $jar ($launcher+@('cf',"$out/classes.jar",'-C',"$out/classes",'.'))
    Invoke-PocketTool $java ($jvm+@('-cp',$d8,'com.android.tools.r8.D8','--release','--min-api','26',
        '--lib',$android,'--output',"$out/dex","$out/classes.jar"))
    # AAPT2 on Windows can create backslashes inside nested APK asset names.
    # jar normalizes all packed paths to Android's expected forward slashes.
    Copy-Item -LiteralPath 'web' -Destination "$out/assets" -Recurse
    Invoke-PocketTool $jar ($launcher+@('uf',"$out/base.apk",'-C',"$out/dex",'classes.dex','-C',$out,'assets'))
    Invoke-PocketTool $zipalign @('-f','4',"$out/base.apk","$out/aligned.apk")
    Invoke-PocketTool $java ($jvm+@('-jar',$apksigner,'sign','--ks',$store,'--ks-key-alias','pocketarcade',
        '--ks-pass',"file:$passwordPath",'--v4-signing-enabled','false',
        '--out',"$out/signed.apk","$out/aligned.apk"))
    Invoke-PocketTool $java ($jvm+@('-jar',$apksigner,'verify','--verbose','--print-certs',"$out/signed.apk"))
    Invoke-PocketTool $zipalign @('-c','4',"$out/signed.apk")
    Invoke-PocketTool $aapt @('dump','permissions',"$out/signed.apk")
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $webPath=(Resolve-Path -LiteralPath 'web').Path
    $archive=[IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath "$out/signed.apk").Path)
    try {
        if (!$archive.GetEntry('classes.dex')) { throw 'Missing classes.dex' }
        $files=Get-ChildItem -LiteralPath $webPath -File -Recurse
        foreach ($file in $files) {
            $relative=$file.FullName.Substring($webPath.Length+1).Replace('\','/')
            $entry=$archive.GetEntry("assets/$relative")
            if (!$entry -or $entry.Length -ne $file.Length) { throw "Missing or mismatched APK asset: $relative" }
        }
        Write-Host "Verified $($files.Count) bundled web assets"
    } finally {
        $archive.Dispose()
    }
    Copy-Item -LiteralPath "$out/signed.apk" -Destination 'release/PocketArcade.apk' -Force
    Write-Host 'Verified release/PocketArcade.apk'
} finally {
    $env:TEMP=$oldTemp
    $env:TMP=$oldTmp
    Pop-Location
}
