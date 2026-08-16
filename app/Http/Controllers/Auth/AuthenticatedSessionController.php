<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        // Redirecionar conforme role do usuário
        $user = $request->user();

        // Evitar redirecionamento para endpoints de API/JSON no reload/intended do Inertia
        $intended = session()->get('url.intended');
        if ($intended) {
            $apiEndpoints = [
                '/caixa/atual',
                '/caixa/movimentos',
                '/api/',
                '/estoque/alertas',
                '/impressao/',
            ];
            foreach ($apiEndpoints as $endpoint) {
                if (str_contains($intended, $endpoint)) {
                    session()->forget('url.intended');
                    break;
                }
            }
        }
        
        if ($user->role === 'super_admin') {
            return redirect()->intended(route('superadmin.dashboard', absolute: false));
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect('/');
    }
}
