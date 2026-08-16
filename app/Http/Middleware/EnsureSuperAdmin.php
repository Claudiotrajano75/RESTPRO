<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureSuperAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = auth()->user();
        
        if (!$user) {
            return redirect()->route('login')->with('warning', 'Faça login para acessar.');
        }
        
        if ($user->role !== 'super_admin') {
            abort(403, 'Acesso não autorizado. Apenas super administradores podem acessar esta área.');
        }
        
        return $next($request);
    }
}
