@echo off
chcp 65001 >nul
title RestPro - Queue Worker
color 0B
cd /d "C:\xampp\htdocs\RestPro"
echo.
echo  [Queue Worker] Aguardando jobs de impressao e eventos...
echo.
php artisan queue:work --queue=default --tries=3 --timeout=60
pause
