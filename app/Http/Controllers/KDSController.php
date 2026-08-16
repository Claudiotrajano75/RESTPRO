<?php

namespace App\Http\Controllers;

use App\Events\DashboardUpdatedEvent;
use App\Events\ItemProntoEvent;
use App\Events\ItemStatusChangedEvent;
use App\Events\PedidoItemAtualizadoEvent;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Illuminate\Http\Request;

class KDSController extends Controller
{
    /**
     * KDS Cozinha mostra itens cujo setor seja "Cozinha" (case-insensitive).
     * Aceita produtos antigos com 'cozinha' (lowercase) e novos com qualquer
     * capitalizacao.
     */
    public function cozinha(Request $request)
    {
        return $this->renderKds('Cozinha', 'KDS/Cozinha');
    }

    /**
     * KDS Bar.
     */
    public function bar(Request $request)
    {
        return $this->renderKds('Bar', 'KDS/Bar');
    }

    private function renderKds(string $setor, string $view)
    {
        $pedidos = Pedido::whereIn('status', ['pendente', 'em_preparo'])
            ->with(['mesa', 'itens' => function ($query) use ($setor) {
                $query->whereRaw('LOWER(setor) = ?', [strtolower($setor)])
                    ->whereIn('status_kds', ['pendente', 'em_preparo'])
                    ->with('item');
            }])
            ->whereHas('itens', function ($query) use ($setor) {
                $query->whereRaw('LOWER(setor) = ?', [strtolower($setor)])
                    ->whereIn('status_kds', ['pendente', 'em_preparo']);
            })
            ->orderBy('created_at', 'asc')
            ->get();

        $stats = [
            'pendentes'  => PedidoItem::whereRaw('LOWER(setor) = ?', [strtolower($setor)])
                ->where('status_kds', 'pendente')->count(),
            'em_preparo' => PedidoItem::whereRaw('LOWER(setor) = ?', [strtolower($setor)])
                ->where('status_kds', 'em_preparo')->count(),
            'prontos'    => PedidoItem::whereRaw('LOWER(setor) = ?', [strtolower($setor)])
                ->where('status_kds', 'pronto')
                ->whereDate('pronto_em', now())->count(),
        ];

        return inertia($view, [
            'pedidos' => $pedidos,
            'stats'   => $stats,
        ]);
    }

    public function iniciarItem(PedidoItem $item)
    {
        $item->update([
            'status_kds'  => 'em_preparo',
            'iniciado_em' => now(),
        ]);

        broadcast(new PedidoItemAtualizadoEvent($item->pedido, $item, 'iniciado'));
        broadcast(new ItemStatusChangedEvent($item));
        broadcast(new DashboardUpdatedEvent(optional($item->pedido)->empresa_id ?? auth()->user()->empresa_id));

        return redirect()->back();
    }

    public function marcarPronto(PedidoItem $item)
    {
        $item->update([
            'status_kds' => 'pronto',
            'pronto_em'  => now(),
        ]);

        broadcast(new PedidoItemAtualizadoEvent($item->pedido, $item, 'pronto'));
        broadcast(new ItemStatusChangedEvent($item));
        broadcast(new ItemProntoEvent($item));

        broadcast(new DashboardUpdatedEvent(optional($item->pedido)->empresa_id ?? auth()->user()->empresa_id));

        return redirect()->back();
    }

    public function atualizar(Request $request)
    {
        $request->validate([
            'setor' => 'required|string|max:100',
        ]);

        $setor = $request->setor;

        $pedidos = Pedido::whereIn('status', ['pendente', 'em_preparo'])
            ->with(['mesa', 'itens' => function ($query) use ($setor) {
                $query->whereRaw('LOWER(setor) = ?', [strtolower($setor)])
                    ->whereIn('status_kds', ['pendente', 'em_preparo'])
                    ->with('item');
            }])
            ->whereHas('itens', function ($query) use ($setor) {
                $query->whereRaw('LOWER(setor) = ?', [strtolower($setor)])
                    ->whereIn('status_kds', ['pendente', 'em_preparo']);
            })
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json(['pedidos' => $pedidos]);
    }
}
