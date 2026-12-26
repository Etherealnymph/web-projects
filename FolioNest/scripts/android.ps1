param([switch]$SkipBundle,[switch]$Unsigned)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$root=(Get-Location).Path
$stage='build/android'
$env:TEMP=$env:TMP=Join-Path $root 'build/tmp'
$env:npm_config_cache=Join-Path $root 'build/cache'
@('build/tmp','build/cache','build/android',$stage,"$stage/classes","$stage/generated","$stage/dex",'dist') | ForEach-Object {
    [IO.Directory]::CreateDirectory((Join-Path $root $_)) | Out-Null
}
$env:ANDROID_USER_HOME=Join-Path $root 'build/android'
if(!$env:JAVA_HOME -or !$env:ANDROID_HOME){throw 'Set JAVA_HOME to JDK 17 and ANDROID_HOME to an Android SDK with API 34 and Build Tools 34.0.0.'}
$bt=if($env:FOLIO_BUILD_TOOLS){$env:FOLIO_BUILD_TOOLS}else{Join-Path $env:ANDROID_HOME 'build-tools/34.0.0'}
$platform=if($env:FOLIO_ANDROID_JAR){$env:FOLIO_ANDROID_JAR}else{Join-Path $env:ANDROID_HOME 'platforms/android-34/android.jar'}
$env:Path="$env:JAVA_HOME\bin;$bt;$env:Path"
function Assert-BuildResult([string]$Name) {
    if($LASTEXITCODE -ne 0){throw "$Name failed ($LASTEXITCODE)"}
}
if(!$SkipBundle){
    if(!(Test-Path -LiteralPath 'node_modules/esbuild/package.json')){
        npm.cmd ci --ignore-scripts --no-audit --no-fund
        Assert-BuildResult 'npm ci'
    }
    node scripts/build.mjs
    Assert-BuildResult 'Bundle'
}
python scripts/assets.py
Assert-BuildResult 'Package resources'
aapt2.exe compile --dir android/res -o "$stage/resources.zip"
Assert-BuildResult 'Resource compile'
aapt2.exe link -o "$stage/base.apk" -I $platform --manifest android/AndroidManifest.xml --java "$stage/generated" "$stage/resources.zip"
Assert-BuildResult 'Resource link'
$source=Get-ChildItem -Path android/java,"$stage/generated" -Recurse -File -Filter '*.java' | ForEach-Object { $_.FullName }
javac.exe -encoding UTF-8 -source 8 -target 8 -Xlint:-options -classpath $platform -d "$stage/classes" $source
Assert-BuildResult 'Java compile'
jar.exe cf "$stage/classes.jar" -C "$stage/classes" .
Assert-BuildResult 'Class archive'
java.exe -cp "$bt/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib $platform --output "$stage/dex" "$stage/classes.jar"
Assert-BuildResult 'D8'
python scripts/pack-android.py $stage
Assert-BuildResult 'APK package'
zipalign.exe -f 4 "$stage/assembled.apk" "$stage/aligned.apk"
Assert-BuildResult 'Zipalign'
if($Unsigned){Write-Output "Unsigned $stage/aligned.apk";return}

# DPAPI protects the per-project signing identity at rest. Never embed it or its password in source archives.
$identity='.signing/FolioNest.dpapi'
$ephemeral=Join-Path $env:TEMP ("folionest-"+[guid]::NewGuid().ToString('N')+'.p12')
$version=(Get-Content -LiteralPath release.json -Raw|ConvertFrom-Json).version
$apk="dist/FolioNest-$version.apk"
try {
    if(!(Test-Path -LiteralPath $identity)){
        if(Test-Path -LiteralPath $apk){throw 'The protected signing identity is missing. Refusing to overwrite the installed application build with another key.'}
        [IO.Directory]::CreateDirectory((Join-Path $root '.signing')) | Out-Null
        $env:FOLIONEST_SIGN_PASS=[guid]::NewGuid().ToString('N')+[guid]::NewGuid().ToString('N')
        keytool.exe -genkeypair -alias folionest -keyalg RSA -keysize 3072 -validity 14000 -dname 'CN=FolioNest' -storetype PKCS12 -keystore $ephemeral -storepass:env FOLIONEST_SIGN_PASS -keypass:env FOLIONEST_SIGN_PASS
        Assert-BuildResult 'Create signing key'
        $payload=$env:FOLIONEST_SIGN_PASS+'.'+[Convert]::ToBase64String([IO.File]::ReadAllBytes($ephemeral))
        $secure=ConvertTo-SecureString -String $payload -AsPlainText -Force
        ConvertFrom-SecureString -SecureString $secure | Set-Content -Encoding ascii -LiteralPath $identity
        $secure.Dispose()
        $payload=$null
    }else{
        $secure=Get-Content -LiteralPath $identity | ConvertTo-SecureString
        $plain=[System.Net.NetworkCredential]::new('', $secure).Password.Split('.')
        $env:FOLIONEST_SIGN_PASS=$plain[0]
        [IO.File]::WriteAllBytes($ephemeral,[Convert]::FromBase64String($plain[1]))
        $secure.Dispose()
        $plain=$null
    }
    java.exe -jar "$bt/lib/apksigner.jar" sign --v4-signing-enabled false --ks $ephemeral --ks-key-alias folionest --ks-pass env:FOLIONEST_SIGN_PASS --key-pass env:FOLIONEST_SIGN_PASS --out "$stage/signed.apk" "$stage/aligned.apk"
    Assert-BuildResult 'APK signing'
    java.exe -jar "$bt/lib/apksigner.jar" verify --verbose "$stage/signed.apk"
    Assert-BuildResult 'Signature verification'
    zipalign.exe -c 4 "$stage/signed.apk"
    Assert-BuildResult 'Alignment verification'
    Copy-Item -LiteralPath "$stage/signed.apk" -Destination $apk -Force
    Get-Item -LiteralPath $apk | Select-Object Name,Length
}finally{
    $env:FOLIONEST_SIGN_PASS=$null
    if(Test-Path -LiteralPath $ephemeral){Remove-Item -LiteralPath $ephemeral -Force}
}
