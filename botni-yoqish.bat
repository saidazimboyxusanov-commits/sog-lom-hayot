@echo off
chcp 65001 >nul
set PYTHONUTF8=1
cd /d "%~dp0"
if exist .env goto run
if defined TELEGRAM_BOT_TOKEN goto run
copy .env.example .env >nul
echo .env fayli yaratildi. Tokenni yozib saqlang, keyin bu faylni qayta oching.
notepad .env
pause
exit /b 1
:run
where python >nul 2>nul
if errorlevel 1 (
  py -3 bot.py
) else (
  python bot.py
)
pause
