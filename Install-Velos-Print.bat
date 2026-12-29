@echo off
title Velos Print - one-time install
where node >nul 2>nul
if errorlevel 1 goto nonode
set "D=%APPDATA%\VelosPrintBridge"
set "S=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
if not exist "%D%" mkdir "%D%"
echo.
echo  Getting the latest Velos Print program...
powershell -NoProfile -ExecutionPolicy Bypass -Command "try{[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12;Invoke-WebRequest -UseBasicParsing 'https://thevelosgroup.com/print-bridge.js' -OutFile '%D%\bridge.js'}catch{exit 1}"
if errorlevel 1 goto nonet
if not exist "%D%\bridge-config.json" goto ask
node -e "const c=JSON.parse(require('fs').readFileSync(process.env.APPDATA+'/VelosPrintBridge/bridge-config.json'));process.exit(c.email?0:1)" >nul 2>nul
if errorlevel 1 goto ask
echo  Your Velos login is already saved on this computer.
goto write
:ask
echo.
set /p EM= Your Velos restaurant login email: 
set /p PW= Your Velos password: 
set "VE=%EM%"
set "VP=%PW%"
node -e "const f=require('fs'),p=process.env.APPDATA+'/VelosPrintBridge/bridge-config.json';let o={};try{o=JSON.parse(f.readFileSync(p))}catch(e){}o.email=process.env.VE;o.password=process.env.VP;f.writeFileSync(p,JSON.stringify(o))"
:write
set "VELOS_DIR=%D%"
node "%D%\bridge.js" --login
if errorlevel 1 goto badlogin
(
echo @echo off
echo :loop
echo powershell -NoProfile -ExecutionPolicy Bypass -Command "try{Invoke-WebRequest -UseBasicParsing 'https://thevelosgroup.com/print-bridge.js' -OutFile '%%APPDATA%%\VelosPrintBridge\bridge.new'; Move-Item -Force '%%APPDATA%%\VelosPrintBridge\bridge.new' '%%APPDATA%%\VelosPrintBridge\bridge.js'}catch{}" ^>nul 2^>nul
echo node "%%APPDATA%%\VelosPrintBridge\bridge.js"
echo timeout /t 10 ^>nul
echo goto loop
)> "%D%\run.bat"
(
echo @echo off
echo start "Velos Print" /min cmd /c ""%%APPDATA%%\VelosPrintBridge\run.bat""
)> "%S%\Velos-Print-Auto.bat"
if not exist "%S%\Velos-Print-Auto.bat" goto fail
start "Velos Print" /min cmd /c ""%D%\run.bat""
echo.
echo  ============================================================
echo   DONE. Velos Print is running and will start by itself
echo   every time this computer is switched on.
echo.
echo   Now go to your Velos dashboard - Setup tab - and enter the
echo   printer IP address. You can change it there any time.
echo  ============================================================
echo.
pause
exit /b
:badlogin
del "%D%\bridge-config.json" >nul 2>nul
echo.
echo  The login or password was not correct. Open this file again and retype them carefully.
echo.
pause
exit /b
:nonet
echo.
echo  Could not download the program. Check the internet on this computer and open this file again.
echo.
pause
exit /b
:nonode
echo.
echo  Node.js is not installed yet.
echo  Open https://nodejs.org , click the green LTS button, install it, restart the computer, then open this file again.
echo.
pause
exit /b
:fail
echo.
echo  Could not set up automatic start. Please send a photo of this screen to Velos support.
echo.
pause
exit /b
