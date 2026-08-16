<?php

namespace App\Http\Controllers;

use App\Events\DashboardUpdatedEvent;
use App\Helpers\EmpresaHelper;
use App\Models\Caixa;
use App\Models\EstoqueItem;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $stats = $this->loadStats();

        return Inertia::render('Dashboard', [
            'empresa'       => EmpresaHelper::getAll(),
            'stats'         => $stats,
            'alertasEstoque' => $stats['itensEstoqueBaixo'],
        ]);
    }

    /**
     * Carrega todos os indicadores do dashboard.
     */
    private function loadStats(): array
    {
        try {
            $pedidosDia = Pedido::whereDate('created_at', today())->count();
            $pedidosAbertos = Pedido::whereIn('status', ['pendente', 'em_preparo'])->count();
            $mesasOcupadas = Mesa::where('status', 'ocupada')->count();

            $faturamentoDia = Pedido::whereDate('created_at', today())
                ->where('status', 'pago')
                ->sum('total');

            $ticketMedio = $pedidosDia > 0 ? round($faturamentoDia / $pedidosDia, 2) : 0;

            $itensEmPreparo = PedidoItem::where('status_kds', 'em_preparo')
                ->whereHas('pedido', function ($q) {
                    $q->whereIn('status', ['pendente', 'em_preparo']);
                })->count();

            $itensEstoqueBaixo = EstoqueItem::whereColumn('quantidade_atual', '<=', 'quantidade_minima')
                ->orderBy('quantidade_atual', 'asc')
                ->limit(5)
                ->get(['id', 'nome', 'quantidade_atual', 'quantidade_minima', 'unidade_medida']);

            $estoqueBaixo = $itensEstoqueBaixo->count();
            $caixaAberto = Caixa::hasCaixaAberto();

            return [
                'faturamentoDia'  => number_format($faturamentoDia, 2, '.', ''),
                'pedidosDia'      => $pedidosDia,
                'pedidosAbertos'  => $pedidosAbertos,
                'ticketMedio'     => number_format($ticketMedio, 2, '.', ''),
                'mesasOcupadas'   => $mesasOcupadas,
                'itensEmPreparo'  => $itensEmPreparo,
                'estoqueBaixo'    => $estoqueBaixo,
                'caixaAberto'     => $caixaAberto,
                'timestamp'       => now()->toIso8601String(),
                'itensEstoqueBaixo' => $itensEstoqueBaixo,
            ];
        } catch (\Exception $e) {
            return [
                'faturamentoDia'  => '0.00',
                'pedidosDia'      => 0,
                'pedidosAbertos'  => 0,
                'ticketMedio'     => '0.00',
                'mesasOcupadas'   => 0,
                'itensEmPreparo'  => 0,
                'estoqueBaixo'    => 0,
                'caixaAberto'     => false,
                'timestamp'       => now()->toIso8601String(),
                'itensEstoqueBaixo' => collect(),
            ];
        }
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

    /**
     * Endpoint API para refresh manual dos stats (fallback sem WebSocket).
     */
    public function refresh()
    {
        return response()->json($this->loadStats());
    }
}

