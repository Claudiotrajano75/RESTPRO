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

        // Alias para middlewares multi-tenant
        $middleware->alias([
            'tenant.active' => EnsureTenantActive::class,
            'super.admin' => EnsureSuperAdmin::class,
            'subscription.limits' => \App\Http\Middleware\CheckSubscriptionLimits::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Sessao expirada / token CSRF nao bate. Em vez de mostrar a tela
        // generica "419 Pagina Expirada", redirecionamos suavemente para o
        // login com mensagem amigavel, e em casos Inertia recarregamos a
        // pagina (transparente).
        $exceptions->render(function (TokenMismatchException $e, Request $request) {
            $msg = 'Sua sessao expirou. Faca login novamente.';

            if ($request->inertia()) {
                // Devolve um 409 Conflict que o Inertia interpreta como
                // "recarregue a pagina", e o usuario cai no /login se nao
                // estiver mais autenticado.
                return back()->with('error', $msg)->setStatusCode(409);
            }

            if ($request->wantsJson()) {
                return response()->json(['message' => $msg], 419);
            }

            // Request normal (form submit tradicional)
            if (auth()->check()) {
                return redirect()->back()->with('error', $msg);
            }

            return redirect()->route('login')->with('error', $msg);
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
