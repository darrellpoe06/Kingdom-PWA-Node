@echo off
rem Double-click at a church tower. Windows asks once for permission; say yes. (DR-2338)
net session >nul 2>&1
if %errorlevel% neq 0 (
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
if not exist "%~dp0stay-up.ps1" (
  echo Open the zip first: right-click it, choose Extract All, then double-click this file in the new folder.
  pause
  exit /b
)
echo.
echo Setting up this tower. It asks for one new password; nothing shows while you type.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tower-access.ps1"
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0stay-up.ps1" -Install
echo.
echo Take a picture of this window, then close it.
pause
