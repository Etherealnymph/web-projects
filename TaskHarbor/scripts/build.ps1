param([switch]$Unsigned)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$root=(Get-Location).Path
$stage='.work/build'
$env:TEMP=$env:TMP=Join-Path $root '.work/tmp'
$env:npm_config_cache=Join-Path $root '.work/cache'
@('.work/tmp','.work/cache','.work/android',$stage,"$stage/classes","$stage/generated","$stage/dex",'dist') | ForEach-Object {
    [IO.Directory]::CreateDirectory((Join-Path $root $_)) | Out-Null
}
$env:ANDROID_USER_HOME=Join-Path $root '.work/android'
if(!$env:JAVA_HOME -or !$env:ANDROID_HOME){throw 'Set JAVA_HOME to JDK 17 and ANDROID_HOME to an Android SDK with API 34 and Build Tools 34.0.0.'}
$bt=Join-Path $env:ANDROID_HOME 'build-tools/34.0.0'
$platform=Join-Path $env:ANDROID_HOME 'platforms/android-34/android.jar'
$env:Path="$env:JAVA_HOME\bin;$bt;$env:Path"
function Assert-BuildResult([string]$Name) {
    if($LASTEXITCODE -ne 0){throw "$Name failed ($LASTEXITCODE)"}
}
$target=(Join-Path $root $stage)
foreach($d in 'classes','generated','dex'){
    $candidate=[IO.Path]::GetFullPath((Join-Path $target $d))
    if([IO.Path]::GetDirectoryName($candidate) -ne [IO.Path]::GetFullPath($target)){throw 'Unexpected intermediate path'}
    Get-ChildItem -LiteralPath $candidate -Recurse -File | Where-Object {$_.Extension -in '.java','.class','.dex'} | ForEach-Object {Remove-Item -LiteralPath $_.FullName -Force}
}
$libs=@()
$assets=@()
if(Test-Path -LiteralPath app/src/main/assets){$assets=@('-A','app/src/main/assets')}
python scripts/deps.py
Assert-BuildResult 'Resolve Android libraries'
$libs=@(Get-ChildItem .work/aar -File -Filter '*.jar' | ForEach-Object {$_.FullName})
$fw=Join-Path $env:ANDROID_HOME 'platforms/android-34/framework.aidl'
aidl.exe "-p$fw" "-Iapp/src/main/aidl" "-o$stage/generated" app/src/main/aidl/com/etherealnymph/taskharbor/IInspector.aidl
Assert-BuildResult 'AIDL interface'
aapt2.exe compile --dir app/src/main/res -o "$stage/resources.zip"
Assert-BuildResult 'Resource compile'
aapt2.exe link -o "$stage/base.apk" -I $platform --manifest app/src/main/AndroidManifest.xml --java "$stage/generated" @assets "$stage/resources.zip"
Assert-BuildResult 'Resource link'
$source=Get-ChildItem -Path app/src/main/java,"$stage/generated" -Recurse -File -Filter '*.java' | ForEach-Object { $_.FullName }
javac.exe -encoding UTF-8 -source 8 -target 8 -Xlint:-options -classpath ((@($platform)+$libs) -join ";") -d "$stage/classes" $source
Assert-BuildResult 'Java compile'
jar.exe cf "$stage/classes.jar" -C "$stage/classes" .
Assert-BuildResult 'Class archive'
java.exe -cp "$bt/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib $platform --output "$stage/dex" "$stage/classes.jar" @libs
Assert-BuildResult 'D8'
python scripts/pack.py $stage
Assert-BuildResult 'APK package'
zipalign.exe -f 4 "$stage/assembled.apk" "$stage/aligned.apk"
Assert-BuildResult 'Zipalign'
if($Unsigned){Write-Output "Unsigned $stage/aligned.apk";return}

# DPAPI protects the per-project signing identity at rest. Never embed it or its password in source archives.
$identity='.signing/TaskHarbor.dpapi'
$ephemeral=Join-Path $env:TEMP ("taskharbor-"+[guid]::NewGuid().ToString('N')+'.p12')
[xml]$manifest=Get-Content -LiteralPath 'app/src/main/AndroidManifest.xml' -Raw -Encoding UTF8
$version=$manifest.manifest.GetAttribute('versionName','http://schemas.android.com/apk/res/android')
if($version -notmatch '^\d+\.\d+\.\d+$'){throw 'Invalid manifest version'}
$apk="dist/TaskHarbor-$version.apk"
try {
    if(!(Test-Path -LiteralPath $identity)){
        if((Get-ChildItem -Path 'dist/TaskHarbor-*.apk' -File)){throw 'The protected signing identity is missing. Refusing to overwrite the installed application build with another key.'}
        [IO.Directory]::CreateDirectory((Join-Path $root '.signing')) | Out-Null
        $env:TASKHARBOR_SIGN_PASS=[guid]::NewGuid().ToString('N')+[guid]::NewGuid().ToString('N')
        keytool.exe -genkeypair -alias taskharbor -keyalg RSA -keysize 3072 -validity 14000 -dname 'CN=TaskHarbor' -storetype PKCS12 -keystore $ephemeral -storepass:env TASKHARBOR_SIGN_PASS -keypass:env TASKHARBOR_SIGN_PASS
        Assert-BuildResult 'Create signing key'
        $payload=$env:TASKHARBOR_SIGN_PASS+'.'+[Convert]::ToBase64String([IO.File]::ReadAllBytes($ephemeral))
        $secure=ConvertTo-SecureString -String $payload -AsPlainText -Force
        ConvertFrom-SecureString -SecureString $secure | Set-Content -Encoding ascii -LiteralPath $identity
        $secure.Dispose()
        $payload=$null
    }else{
        $secure=Get-Content -LiteralPath $identity | ConvertTo-SecureString
        $plain=[System.Net.NetworkCredential]::new('', $secure).Password.Split('.')
        $env:TASKHARBOR_SIGN_PASS=$plain[0]
        [IO.File]::WriteAllBytes($ephemeral,[Convert]::FromBase64String($plain[1]))
        $secure.Dispose()
        $plain=$null
    }
    java.exe -jar "$bt/lib/apksigner.jar" sign --v4-signing-enabled false --ks $ephemeral --ks-key-alias taskharbor --ks-pass env:TASKHARBOR_SIGN_PASS --key-pass env:TASKHARBOR_SIGN_PASS --out "$stage/signed.apk" "$stage/aligned.apk"
    Assert-BuildResult 'APK signing'
    java.exe -jar "$bt/lib/apksigner.jar" verify --verbose "$stage/signed.apk"
    Assert-BuildResult 'Signature verification'
    zipalign.exe -c 4 "$stage/signed.apk"
    Assert-BuildResult 'Alignment verification'
    Copy-Item -LiteralPath "$stage/signed.apk" -Destination $apk -Force
    Get-Item -LiteralPath $apk | Select-Object Name,Length
}finally{
    $env:TASKHARBOR_SIGN_PASS=$null
    if(Test-Path -LiteralPath $ephemeral){Remove-Item -LiteralPath $ephemeral -Force}
}
