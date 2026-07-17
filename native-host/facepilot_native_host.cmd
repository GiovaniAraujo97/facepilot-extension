@echo off
setlocal
set SCRIPT_DIR=%~dp0

where python >nul 2>&1
if %ERRORLEVEL% EQU 0 (
  python "%SCRIPT_DIR%facepilot_native_host.py" %*
  exit /b %ERRORLEVEL%
)

where py >nul 2>&1
if %ERRORLEVEL% EQU 0 (
  py -3 "%SCRIPT_DIR%facepilot_native_host.py" %*
  exit /b %ERRORLEVEL%
)

echo Python ou py nao encontrado no PATH. Instale Python e reinicie o terminal.
exit /b 1
