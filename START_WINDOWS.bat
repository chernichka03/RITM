@echo off
cd /d "%~dp0"
echo Muzey retro-techniki - lokalnyi server.
echo Otkroite v brauzere: http://localhost:8000/exhibit.html?id=motorola-advisor
echo Dlya ostanovki nazhmite Ctrl+C.
echo.
where py >nul 2>&1
if %errorlevel%==0 (
  py -m http.server 8000
) else (
  python -m http.server 8000
)
pause
