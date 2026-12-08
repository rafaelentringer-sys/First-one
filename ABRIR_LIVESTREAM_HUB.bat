@echo off
chcp 65001 >nul
title LiveStream Hub
cd /d "%~dp0"

echo ======================================================
echo              🎮 LIVESTREAM HUB - INICIAR
echo ======================================================
echo.
echo  [1] Abrir no Desktop (Janela do Aplicativo)
echo  [2] Abrir no Navegador Web (Chrome / Edge / Firefox)
echo.
set /p OPT="Escolha uma opção (pressione 1 ou 2 e Enter): "

if "%OPT%"=="2" goto BROWSER
goto DESKTOP

:DESKTOP
echo.
echo Iniciando LiveStream Hub em janela Desktop...
call npm start
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Tentando abrir via npx electron...
    call npx electron .
)
pause
exit

:BROWSER
echo.
echo Iniciando modo Web e abrindo navegador...
start http://localhost:5173
call npm run dev -- --open
pause
exit
