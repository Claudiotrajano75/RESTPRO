<?php

use App\Http\Middleware\EnsureSuperAdmin;
use App\Http\Middleware\EnsureTenantActive;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Session\TokenMismatchException;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        channels: __DIR__.'/../routes/channels.php',
        health: '/up',
    )
    ->withBroadcasting(
        __DIR__.'/../routes/channels.php',
        ['middleware' => ['web']],
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        // IMPORTANTE: NÃO excetuar o XSRF-TOKEN da criptografia de cookies.
        // O Laravel SEMPRE tenta decriptar o cabeçalho X-XSRF-TOKEN recebido.
        // Se o cookie XSRF-TOKEN não for criptografado no navegador, a decriptação
        // falhará com DecryptException, resultando em token vazio e erro 419 (Página Expirada).
        // \Illuminate\Cookie\Middleware\EncryptCookies::except('XSRF-TOKEN');

        // Alias para middlewares multi-tenant
        $middleware->alias([
            'tenant.active' => EnsureTenantActive::class,
            'super.admin' => EnsureSuperAdmin::class,
            'subscription.limits' => \App\Http\Middleware\CheckSubscriptionLimits::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Log detalhado do 419 para diagnostico. Remover apos resolver.
        $exceptions->render(function (TokenMismatchException $e, Request $request) {
            Log::warning('419 TokenMismatch', [
                'url'              => $request->fullUrl(),
                'method'           => $request->method(),
                'session_id'       => $request->session()->getId(),
                'token_session'    => $request->session()->token(),
                'token_header'     => $request->header('X-XSRF-TOKEN') ?? 'none',
                'token_csrf'       => $request->header('X-CSRF-TOKEN') ?? 'none',
                'token_body'       => $request->input('_token') ?? 'none',
                'has_cookie'       => $request->hasCookie(config('session.cookie')) ? 'yes' : 'no',
                'cookie_value'     => substr($request->cookie(config('session.cookie')) ?? '', 0, 20) . '...',
                'ip'               => $request->ip(),
                'user_agent'       => $request->userAgent(),
            ]);
            // Deixa o Laravel tratar normalmente (mostra 419)
            return null;
        });

        $exceptions->render(function (NotFoundHttpException $e, Request $request) {
            $previous = $e->getPrevious();

            if ($previous && str_contains($previous->getMessage(), 'does not support image input')) {
                if ($request->inertia()) {
                    return Inertia::render('Error', [
                        'status' => 422,
                        'message' => 'Erro ao processar imagem',
                        'details' => 'O arquivo enviado não pode ser processado. Verifique se está enviando uma imagem válida (JPEG, PNG, JPG, GIF ou WEBP) no campo correto.',
                    ])->toResponse($request)->setStatusCode(422);
                }

                return response()->json([
                    'message' => 'Erro ao processar imagem. Verifique se está enviando uma imagem válida.',
                    'error' => 'Arquivo não suportado',
                ], 422);
            }

            if ($request->wantsJson() || $request->is('api/*')) {
                return response()->json([
                    'message' => 'Registro não encontrado.',
                    'error' => 'Não encontrado',
                ], 404);
            }

            if ($request->inertia()) {
                return Inertia::render('Error', [
                    'status' => $e->getStatusCode(),
                    'message' => 'Página não encontrada',
                    'details' => 'A página que você está procurando não existe ou foi movida.',
                ])->toResponse($request)->setStatusCode(404);
            }
        });

        $exceptions->render(function (Throwable $e, Request $request) {
            if ($request->inertia() && ! app()->environment('local')) {
                $statusCode = 500;
                if ($e instanceof HttpException) {
                    $statusCode = $e->getStatusCode();
                } elseif (method_exists($e, 'getCode') && $e->getCode() >= 400 && $e->getCode() < 600) {
                    $statusCode = $e->getCode();
                }

                return Inertia::render('Error', [
                    'status' => $statusCode,
                    'message' => 'Ops! Algo deu errado',
                    'details' => 'Ocorreu um erro inesperado. Por favor, tente novamente.',
                ])->toResponse($request)->setStatusCode($statusCode);
            }
        });
    })->create();
