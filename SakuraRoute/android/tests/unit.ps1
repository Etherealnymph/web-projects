$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$framework=Join-Path $env:ANDROID_HOME 'platforms/android-34/android.jar'
$java='app/src/main/java/com/etherealnymph/sakuraroute'
[void][IO.Directory]::CreateDirectory((Join-Path (Get-Location) '.work/test'))
javac -encoding UTF-8 -classpath $framework -d .work/test "$java/Host.java" "$java/Rules.java" tests/RuleTest.java
if($LASTEXITCODE){throw 'javac'}
java -cp ".work/test;$framework" com.etherealnymph.sakuraroute.RuleTest
if($LASTEXITCODE){throw 'tests'}
