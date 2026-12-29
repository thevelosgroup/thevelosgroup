@echo off
title Velos ADMIN Print - one-time install
where node >nul 2>nul
if errorlevel 1 goto nonode
set "D=%APPDATA%\VelosAdminPrint"
set "S=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
if not exist "%D%" mkdir "%D%"
echo.
echo  Getting the latest Velos Admin Print program...
powershell -NoProfile -ExecutionPolicy Bypass -Command "try{[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12;Invoke-WebRequest -UseBasicParsing 'https://thevelosgroup.com/print-bridge.js' -OutFile '%D%\bridge.js'}catch{exit 1}"
if errorlevel 1 goto nonet
if not exist "%D%\bridge-config.json" goto ask
node -e "const c=JSON.parse(require('fs').readFileSync(process.env.APPDATA+'/VelosAdminPrint/bridge-config.json'));process.exit(c.email?0:1)" >nul 2>nul
if errorlevel 1 goto ask
echo  Your Velos login is already saved on this computer.
goto write
:ask
echo.
set /p EM= Your Velos ADMIN login email: 
set /p PW= Your Velos admin password: 
set "VE=%EM%"
set "VP=%PW%"
node -e "const f=require('fs'),p=process.env.APPDATA+'/VelosAdminPrint/bridge-config.json';let o={};try{o=JSON.parse(f.readFileSync(p))}catch(e){}o.role='admin';o.email=process.env.VE;o.password=process.env.VP;f.writeFileSync(p,JSON.stringify(o))"
:write
set "VELOS_DIR=%D%"
node "%D%\bridge.js" --login
if errorlevel 1 goto badlogin
(
echo @echo off
echo :loop
echo powershell -NoProfile -ExecutionPolicy Bypass -Command "try{Invoke-WebRequest -UseBasicParsing 'https://thevelosgroup.com/print-bridge.js' -OutFile '%%APPDATA%%\VelosAdminPrint\bridge.new'; Move-Item -Force '%%APPDATA%%\VelosAdminPrint\bridge.new' '%%APPDATA%%\VelosAdminPrint\bridge.js'}catch{}" ^>nul 2^>nul
echo node "%%APPDATA%%\VelosAdminPrint\bridge.js"
echo timeout /t 10 ^>nul
echo goto loop
)> "%D%\run.bat"
(
echo @echo off
echo start "Velos Admin Print" /min cmd /c ""%%APPDATA%%\VelosAdminPrint\run.bat""
)> "%S%\Velos-Admin-Print-Auto.bat"
if not exist "%S%\Velos-Admin-Print-Auto.bat" goto fail
start "Velos Admin Print" /min cmd /c ""%D%\run.bat""
echo.
echo  ============================================================
echo   DONE. Admin printing is running and will start by itself
echo   every time this computer is switched on.
echo.
echo   Now open your Admin panel - Invoices & quotes - Printer
echo   and press Print on the shop printer.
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
