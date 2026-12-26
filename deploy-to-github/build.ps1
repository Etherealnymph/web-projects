param([string]$OutputDirectory = $PSScriptRoot)
$ErrorActionPreference = 'Stop'
$work = New-Item -ItemType Directory -Path (Join-Path ([System.IO.Path]::GetTempPath()) ('deploy-build-' + [guid]::NewGuid()))
$dist = Join-Path $work.FullName 'dist'
& "$PSScriptRoot\UpdateClient\build-client.cmd"
if ($LASTEXITCODE) { throw 'Could not build update client' }
$options = @(
    '--add-data', "$(Join-Path $PSScriptRoot 'UpdateClient/UpdateAgent.exe');UpdateClient",
    '--onedir', '--windowed', '--contents-directory', 'deploy-to-github-runtime', '--log-level', 'WARN',
    '--version-file', (Join-Path $PSScriptRoot 'version.txt'),
    '--name', 'deploy-to-github', '--icon', (Join-Path $PSScriptRoot 'icon.ico'),
    '--add-data', "$(Join-Path $PSScriptRoot 'icon.png');.",
    '--specpath', $work.FullName, '--workpath', $work.FullName, '--distpath', $dist,
    (Join-Path $PSScriptRoot 'deploy-to-github.py')
)
python -m PyInstaller @options
if ($LASTEXITCODE -ne 0) { throw "PyInstaller failed. See $work" }
$package = Join-Path $dist 'deploy-to-github'
New-Item -ItemType Directory -Path $OutputDirectory -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $package 'deploy-to-github-runtime') -Destination $OutputDirectory -Recurse -Force
Copy-Item -LiteralPath (Join-Path $package 'deploy-to-github.exe') -Destination $OutputDirectory -Force
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = Join-Path $work.FullName 'deploy-to-github-windows.zip'
[System.IO.Compression.ZipFile]::CreateFromDirectory($package, $archive, [System.IO.Compression.CompressionLevel]::Optimal, $true)
Copy-Item -LiteralPath $archive -Destination $OutputDirectory -Force
