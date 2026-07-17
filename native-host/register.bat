@echo off
REM Verifica se está rodando como admin
openfiles >nul 2>&1
if errorlevel 1 (
    echo Erro: Este script deve ser executado como Administrador!
    echo Clique com botao direito neste arquivo e selecione "Executar como administrador"
    pause
    exit /b 1
)

setlocal enabledelayedexpansion
cd /d "%~dp0"

set MANIFEST_PATH=%CD%\com.facepilot.native.json
set MANIFEST_PATH=!MANIFEST_PATH:\=\\!

echo Registrando FacePilot Native Host...
echo.

REM Cria a chave de registro
reg add "HKEY_CURRENT_USER\SOFTWARE\Google\Chrome\NativeMessagingHosts\com.facepilot.native" /ve /d "%MANIFEST_PATH%" /f >nul 2>&1

if %errorlevel% equ 0 (
    echo ======================================
    echo Sucesso!
    echo Host nativo registrado com sucesso!
    echo ======================================
    echo.
    echo Manifest: %MANIFEST_PATH%
    echo Registry: HKCU\SOFTWARE\Google\Chrome\NativeMessagingHosts\com.facepilot.native
    echo.
    echo Voce pode fechar esta janela agora.
) else (
    echo Erro ao registrar no Windows Registry!
    echo Verifique se este script esta sendo executado como Administrador.
)

pause

