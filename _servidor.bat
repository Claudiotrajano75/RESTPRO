@echo off
chcp 65001 >nul
title RestPro - Servidor Web
color 0A
cd /d "C:\xampp\htdocs\RestPro"
echo.
echo  [Servidor] Rodando em http://192.168.15.80:8000
echo.
php artisan serve --host=0.0.0.0 --port=8000
pause
