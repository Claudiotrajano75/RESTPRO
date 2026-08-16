<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

class RateLimitServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // Rate limit por empresa (tenant)
        RateLimiter::for('api', function (Request $request) {
            $empresaId = $request->user()?->empresa_id ?? $request->ip();
            return Limit::perMinute(60)->by($empresaId);
        });

        // Rate limit para webhooks (mais permissivo)
        RateLimiter::for('webhooks', function (Request $request) {
            return Limit::perMinute(100)->by($request->ip());
        });

        // Rate limit para login
        RateLimiter::for('login', function (Request $request) {
            return Limit::perMinute(5)->by($request->ip());
        });
    }
}
