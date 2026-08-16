@echo off
chcp 65001 >nul
title RestPro - WebSocket Reverb
color 0D
cd /d "C:\xampp\htdocs\RestPro"
echo.
echo  [Reverb] Servidor WebSocket iniciando...
echo.
php artisan reverb:start
pause
