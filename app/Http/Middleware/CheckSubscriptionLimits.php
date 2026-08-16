<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckSubscriptionLimits
{
    public function handle(Request $request, Closure $next, string $recurso = null): Response
    {
        $user = auth()->user();
        
        if (!$user || $user->isSuperAdmin()) {
            return $next($request);
        }

        $empresa = $user->empresa;
        $assinatura = $empresa?->assinatura;
        $plano = $assinatura?->plano;

        if (!$plano) {
            return redirect()->route('assinatura.index')
                ->with('error', 'Você precisa de um plano ativo para acessar este recurso.');
        }

        // Verificar se o recurso está disponível no plano
        if ($recurso && !$plano->temRecurso($recurso)) {
            return redirect()->route('assinatura.index')
                ->with('error', 'Este recurso não está disponível no seu plano. Faça um upgrade.');
        }

        // Verificar limites baseados na rota
        $routeName = $request->route()->getName();
        
        if (str_starts_with($routeName, 'mesas.') && $plano->limite_mesas) {
            $mesasCount = \App\Models\Mesa::count();
            if ($mesasCount >= $plano->limite_mesas && $request->isMethod('post')) {
                return redirect()->back()
                    ->with('error', "Limite de {$plano->limite_mesas} mesas atingido. Faça um upgrade de plano.");
            }
        }

        if (str_starts_with($routeName, 'cadastros.produtos') && $plano->limite_produtos) {
            $produtosCount = \App\Models\CardapioItem::count();
            if ($produtosCount >= $plano->limite_produtos && $request->isMethod('post')) {
                return redirect()->back()
                    ->with('error', "Limite de {$plano->limite_produtos} produtos atingido. Faça um upgrade de plano.");
            }
        }

        return $next($request);
    }
}
