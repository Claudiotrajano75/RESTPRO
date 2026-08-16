<?php

namespace App\Http\Controllers;

use App\Events\DashboardUpdatedEvent;
use App\Events\ItemStatusChangedEvent;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Illuminate\Http\Request;

class GarcomController extends Controller
{
    public function index()
    {
        $mesas = Mesa::with(['pedidos' => function ($query) {
            $query->whereIn('status', ['pendente', 'em_preparo'])
                ->with(['itens.item']);
        }])->get();

        $pedidosAtivos = Pedido::whereIn('status', ['pendente', 'em_preparo'])
            ->with(['mesa', 'itens' => function ($query) {
                $query->where('status_kds', 'pronto');
            }])
            ->whereHas('itens', function ($query) {
                $query->where('status_kds', 'pronto');
            })
            ->get();

        $stats = [
            'mesas_ocupadas' => Mesa::where('status', 'ocupada')->count(),
            'itens_prontos' => PedidoItem::where('status_kds', 'pronto')
                ->whereHas('pedido', function ($q) {
                    $q->whereIn('status', ['pendente', 'em_preparo']);
                })->count(),
            'pedidos_ativos' => Pedido::whereIn('status', ['pendente', 'em_preparo'])->count(),
        ];

        return inertia('Garcom/Painel', [
            'mesas' => $mesas,
            'pedidosProntos' => $pedidosAtivos,
            'stats' => $stats,
        ]);
    }

    public function servirItem(PedidoItem $item)
    {
        $item->update(['status_kds' => 'servido']);

        $pedido = $item->pedido;

        broadcast(new ItemStatusChangedEvent($item));

        broadcast(new DashboardUpdatedEvent(optional($pedido)->empresa_id ?? auth()->user()->empresa_id));

        return redirect()->back();
    }

    public function atualizar(Request $request)
    {
        $mesas = Mesa::with(['pedidos' => function ($query) {
            $query->whereIn('status', ['pendente', 'em_preparo'])
                ->with(['itens.item']);
        }])->get();

        $pedidosAtivos = Pedido::whereIn('status', ['pendente', 'em_preparo'])
            ->with(['mesa', 'itens' => function ($query) {
                $query->where('status_kds', 'pronto');
            }])
            ->whereHas('itens', function ($query) {
                $query->where('status_kds', 'pronto');
            })
            ->get();

        return response()->json([
            'mesas' => $mesas,
            'pedidosProntos' => $pedidosAtivos,
        ]);
    }
}
