<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\EstoqueItem;
use App\Models\Mesa;
use App\Models\Pedido;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        try {
            $pedidosDia = Pedido::whereDate('created_at', today())->count();
            $mesasOcupadas = Mesa::where('status', 'ocupada')->count();

            $faturamentoDia = Pedido::whereDate('created_at', today())
                ->where('status', 'pago')
                ->sum('total');

            $ticketMedio = $pedidosDia > 0 ? round($faturamentoDia / $pedidosDia, 2) : 0;

            $itensEstoqueBaixo = EstoqueItem::whereColumn('quantidade_atual', '<=', 'quantidade_minima')
                ->orderBy('quantidade_atual', 'asc')
                ->limit(5)
                ->get(['id', 'nome', 'quantidade_atual', 'quantidade_minima', 'unidade_medida']);

            $estoqueBaixo = $itensEstoqueBaixo->count();
        } catch (\Exception $e) {
            $pedidosDia = 0;
            $mesasOcupadas = 0;
            $estoqueBaixo = 0;
            $faturamentoDia = 0;
            $ticketMedio = 0;
            $itensEstoqueBaixo = collect();
        }

        return Inertia::render('Dashboard', [
            'empresa' => EmpresaHelper::getAll(),
            'stats' => [
                'pedidosDia' => $pedidosDia,
                'mesasOcupadas' => $mesasOcupadas,
                'estoqueBaixo' => $estoqueBaixo,
                'faturamentoDia' => number_format($faturamentoDia, 2, '.', ''),
                'ticketMedio' => number_format($ticketMedio, 2, '.', ''),
            ],
            'alertasEstoque' => $itensEstoqueBaixo,
        ]);
    }

    public function vendasHoje()
    {
        $total = Pedido::whereDate('created_at', today())
            ->where('status', 'pago')
            ->sum('total');

        $pedidos = Pedido::whereDate('created_at', today())->count();

        return response()->json([
            'total' => $total,
            'pedidos' => $pedidos,
        ]);
    }
}
