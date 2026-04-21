<?php

namespace App\Http\Controllers;

use App\Events\PedidoItemAtualizadoEvent;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Illuminate\Http\Request;

class KDSController extends Controller
{
    public function cozinha(Request $request)
    {
        $pedidos = Pedido::whereIn('status', ['pendente', 'em_preparo'])
            ->with(['mesa', 'itens' => function ($query) {
                $query->where('setor', 'cozinha')
                    ->whereIn('status_kds', ['pendente', 'em_preparo'])
                    ->with('item');
            }])
            ->whereHas('itens', function ($query) {
                $query->where('setor', 'cozinha')
                    ->whereIn('status_kds', ['pendente', 'em_preparo']);
            })
            ->orderBy('created_at', 'asc')
            ->get();

        $stats = [
            'pendentes' => PedidoItem::where('setor', 'cozinha')->where('status_kds', 'pendente')->count(),
            'em_preparo' => PedidoItem::where('setor', 'cozinha')->where('status_kds', 'em_preparo')->count(),
            'prontos' => PedidoItem::where('setor', 'cozinha')->where('status_kds', 'pronto')
                ->whereDate('pronto_em', now())->count(),
        ];

        return inertia('KDS/Cozinha', [
            'pedidos' => $pedidos,
            'stats' => $stats,
        ]);
    }

    public function bar(Request $request)
    {
        $pedidos = Pedido::whereIn('status', ['pendente', 'em_preparo'])
            ->with(['mesa', 'itens' => function ($query) {
                $query->where('setor', 'bar')
                    ->whereIn('status_kds', ['pendente', 'em_preparo'])
                    ->with('item');
            }])
            ->whereHas('itens', function ($query) {
                $query->where('setor', 'bar')
                    ->whereIn('status_kds', ['pendente', 'em_preparo']);
            })
            ->orderBy('created_at', 'asc')
            ->get();

        $stats = [
            'pendentes' => PedidoItem::where('setor', 'bar')->where('status_kds', 'pendente')->count(),
            'em_preparo' => PedidoItem::where('setor', 'bar')->where('status_kds', 'em_preparo')->count(),
            'prontos' => PedidoItem::where('setor', 'bar')->where('status_kds', 'pronto')
                ->whereDate('pronto_em', now())->count(),
        ];

        return inertia('KDS/Bar', [
            'pedidos' => $pedidos,
            'stats' => $stats,
        ]);
    }

    public function iniciarItem(PedidoItem $item)
    {
        $item->update([
            'status_kds' => 'em_preparo',
            'iniciado_em' => now(),
        ]);

        broadcast(new PedidoItemAtualizadoEvent($item->pedido, $item, 'iniciado'));

        return redirect()->back();
    }

    public function marcarPronto(PedidoItem $item)
    {
        $item->update([
            'status_kds' => 'pronto',
            'pronto_em' => now(),
        ]);

        broadcast(new PedidoItemAtualizadoEvent($item->pedido, $item, 'pronto'));

        return redirect()->back();
    }

    public function atualizar(Request $request)
    {
        $request->validate([
            'setor' => 'required|in:cozinha,bar',
        ]);

        $pedidos = Pedido::whereIn('status', ['pendente', 'em_preparo'])
            ->with(['mesa', 'itens' => function ($query) use ($request) {
                $query->where('setor', $request->setor)
                    ->whereIn('status_kds', ['pendente', 'em_preparo'])
                    ->with('item');
            }])
            ->whereHas('itens', function ($query) use ($request) {
                $query->where('setor', $request->setor)
                    ->whereIn('status_kds', ['pendente', 'em_preparo']);
            })
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json(['pedidos' => $pedidos]);
    }
}
