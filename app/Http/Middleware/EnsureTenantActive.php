<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTenantActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = auth()->user();
        
        if (!$user) {
            return redirect()->route('login');
        }
        
        // Super admin não precisa verificar tenant
        if ($user->role === 'super_admin') {
            return $next($request);
        }
        
        $empresa = $user->empresa;
        
        if (!$empresa) {
            auth()->logout();
            return redirect()->route('login')->with('error', 'Empresa não encontrada.');
        }
        
        if (!$empresa->ativa) {
            auth()->logout();
            return redirect()->route('login')->with('error', 'Empresa inativa. Entre em contato com o suporte.');
        }
        
        // Verificar se assinatura está ativa ou em trial
        if (!$empresa->isAtiva()) {
            return redirect()->route('assinatura.index')->with('warning', 'Sua assinatura expirou. Renove para continuar usando o sistema.');
        }
        
        return $next($request);
    }
}
