<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Assinatura;
use App\Models\Empresa;
use App\Models\Plano;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $totalEmpresas = Empresa::count();
        $empresasAtivas = Empresa::where('ativa', true)->count();
        $empresasTrial = Empresa::whereNotNull('trial_ate')->where('trial_ate', '>', now())->count();

        $assinaturasAtivas = Assinatura::ativas()->count();
        $assinaturasVencidas = Assinatura::vencidas()->count();

        $receitaMensal = Assinatura::ativas()->sum('valor');
        $totalUsuarios = User::whereNotNull('empresa_id')->count();

        // Empresas recentes
        $empresasRecentes = Empresa::with('assinatura.plano')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        // Dados para gráfico de receita (últimos 6 meses)
        $receitaPorMes = [];
        for ($i = 5; $i >= 0; $i--) {
            $data = now()->subMonths($i);
            $receitaPorMes[] = [
                'mes' => $data->format('M/Y'),
                'valor' => Assinatura::whereMonth('created_at', $data->month)
                    ->whereYear('created_at', $data->year)
                    ->sum('valor'),
            ];
        }

        return Inertia::render('SuperAdmin/Dashboard', [
            'stats' => [
                'totalEmpresas' => $totalEmpresas,
                'empresasAtivas' => $empresasAtivas,
                'empresasTrial' => $empresasTrial,
                'assinaturasAtivas' => $assinaturasAtivas,
                'assinaturasVencidas' => $assinaturasVencidas,
                'receitaMensal' => $receitaMensal,
                'totalUsuarios' => $totalUsuarios,
            ],
            'empresasRecentes' => $empresasRecentes,
            'receitaPorMes' => $receitaPorMes,
        ]);
    }
}
