@echo off
setlocal EnableExtensions
set "CSC=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" set "CSC=%WINDIR%\Microsoft.NET\Framework\v4.0.30319\csc.exe"
if not exist "%CSC%" exit /b 2
set "TARGET=%~1"
if not defined TARGET set "TARGET=%~dp0UpdateAgent.exe"
"%CSC%" /nologo /codepage:65001 /optimize+ /target:winexe /platform:anycpu "/out:%TARGET%" "/win32icon:%~dp0Update.ico" "/win32manifest:%~dp0update.manifest" "/resource:%~dp0update-public.xml,updates.pub" /r:System.dll /r:System.Core.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll /r:System.Web.Extensions.dll /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll "%~dp0UpdateAgent.cs" "%~dp0Install.cs"
exit /b %errorlevel%
