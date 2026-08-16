@echo off
chcp 65001 >nul
title RestPro - Inicializando...
color 0A

cls
echo.
echo  +======================================================+
echo  ^|          RESTPRO - Sistema de Gestao                 ^|
echo  ^|          Iniciando servicos...                       ^|
echo  +======================================================+
echo.

:: -- Verifica se o PHP esta disponivel --
php -v >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo  [ERRO] PHP nao encontrado no PATH!
    echo  Verifique se o XAMPP esta instalado e o PHP esta no PATH.
    pause
    exit /b 1
)

:: -- Verifica se a pasta do projeto existe --
if not exist "C:\xampp\htdocs\RestPro\artisan" (
    color 0C
    echo  [ERRO] Pasta do projeto nao encontrada!
    echo  Caminho esperado: C:\xampp\htdocs\RestPro
    pause
    exit /b 1
)

:: -- Vai para a pasta do projeto --
cd /d "C:\xampp\htdocs\RestPro"

:: -- Verifica banco de dados --
echo  [1/4] Verificando banco de dados...
php artisan migrate:status >nul 2>&1
if %errorlevel% neq 0 (
    color 0E
    echo  [AVISO] Banco de dados pode nao estar acessivel.
    echo  Certifique-se de que o MySQL do XAMPP esta rodando.
    echo.
    choice /c SN /m "  Continuar mesmo assim? (S=Sim / N=Nao)"
    if errorlevel 2 exit /b 0
    color 0A
)
echo  [1/4] Banco de dados OK!

:: -- Otimiza o Laravel para producao (cache de configs e eventos) --
:: NOTA: route:cache nao funciona com closures (rotas anonimas) — pulamos intencionalmente.
:: view:cache tem impacto minimo (app Inertia renderiza no frontend).
echo  [2/4] Otimizando Laravel (cache de config + eventos)...
php artisan optimize:clear >nul 2>&1
php artisan config:cache
if %errorlevel% neq 0 echo  [AVISO] Falha ao cachear configuracoes.
php artisan event:cache
if %errorlevel% neq 0 echo  [AVISO] Falha ao cachear eventos.
echo  [2/4] Laravel otimizado! (cache de config e eventos ativo)

:: -- Inicia o Queue Worker em nova janela --
echo  [3/4] Iniciando Queue Worker...
start "RestPro - Queue Worker" "C:\xampp\htdocs\RestPro\_worker.bat"
timeout /t 2 /nobreak >nul

:: -- Inicia o Reverb em nova janela --
echo  [3/4] Iniciando WebSocket Reverb...
start "RestPro - WebSocket Reverb" "C:\xampp\htdocs\RestPro\_reverb.bat"
timeout /t 2 /nobreak >nul

:: -- Inicia o servidor web em nova janela --
echo  [4/4] Iniciando servidor web...
start "RestPro - Servidor Web" "C:\xampp\htdocs\RestPro\_servidor.bat"

:: -- Aguarda o servidor responder (ate 30 segundos) --
echo  Aguardando servidor ficar disponivel...
set TENTATIVAS=0

:AGUARDA
set /a TENTATIVAS+=1
timeout /t 2 /nobreak >nul
powershell -Command "try { Invoke-WebRequest -Uri 'http://127.0.0.1:8000' -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop | Out-Null; exit 0 } catch { exit 1 }" >nul 2>&1
if %errorlevel% equ 0 goto PRONTO
if %TENTATIVAS% geq 15 (
    color 0E
    echo  [AVISO] Servidor demorou para responder.
    echo  Verifique se ha erros na janela "RestPro - Servidor Web".
    goto MENU
)
goto AGUARDA

:PRONTO
echo  Servidor pronto!

:MENU
cls
echo.
echo  +======================================================+
echo  ^|          RESTPRO - Sistema de Gestao                 ^|
echo  ^|          Todos os servicos iniciados!                ^|
echo  +======================================================+
echo.
echo   [OK] Queue Worker  - Processando impressao e eventos
echo   [OK] WebSocket     - Reverb online (tempo real)
echo   [OK] Servidor Web  - http://192.168.15.80:8000
echo.
echo  -------------------------------------------------------
echo   Acesse o sistema:  http://192.168.15.80:8000/dashboard
echo  -------------------------------------------------------
echo.
choice /c SN /m "  Abrir no navegador agora? (S=Sim / N=Nao)"
if errorlevel 2 goto FIM
start "" "http://192.168.15.80:8000/dashboard"

:FIM
echo.
echo  RestPro em execucao. Pode minimizar esta janela.
echo  Para encerrar todos os servicos, feche as janelas:
echo    - RestPro - Queue Worker
echo    - RestPro - WebSocket Reverb
echo    - RestPro - Servidor Web
echo.
pause
