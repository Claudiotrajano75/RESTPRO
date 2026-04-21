<?php

namespace App\Http\Controllers;

use App\Events\PedidoItemAtualizadoEvent;
use App\Models\Auditoria;
use App\Models\Caixa;
use App\Models\CardapioItem;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PDVController extends Controller
{
    public function show(Mesa $mesa)
    {
        $caixaAberto = Caixa::hasCaixaAberto();
        
        if (!$caixaAberto) {
            return redirect()->route('caixa.index')->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        if ($mesa->status !== 'ocupada') {
            return redirect()->route('mesas.index')->with('error', 'A mesa não está aberta.');
        }

        $mesaIds = [$mesa->id];

        if ($mesa->é_principal) {
            $mesasAgrupadas = Mesa::where('mesa_agrupada_id', $mesa->id)->pluck('id')->toArray();
            $mesaIds = array_merge($mesaIds, $mesasAgrupadas);
        }

        if ($mesa->mesa_agrupada_id) {
            $mesaIds[] = $mesa->mesa_agrupada_id;
        }

        $pedidos = Pedido::whereIn('mesa_id', $mesaIds)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->with(['itens.item', 'mesa'])
            ->get();

        if ($pedidos->isEmpty()) {
            $user = auth()->user();
            $garcomId = ($user && $user->is_garcom) ? $user->id : null;

            $pedido = Pedido::create([
                'mesa_id' => $mesa->id,
                'garcom_id' => $garcomId,
                'status' => 'pendente',
                'total' => 0,
            ]);
        } else {
            $pedido = $pedidos->first();

            if ($pedidos->count() > 1) {
                $todosItens = [];
                $totalGeral = 0;
                foreach ($pedidos as $p) {
                    foreach ($p->itens as $item) {
                        $item->mesa_numero = $p->mesa->numero_mesa;
                        $todosItens[] = $item;
                        $totalGeral += $item->valor_total;
                    }
                }
                $pedido->itens = $todosItens;
                $pedido->total = $totalGeral;
                $pedido->pedidos_agrupados = $pedidos->count();
            }
        }

        $todasMesas = Mesa::orderBy('numero_mesa')->get();
        $mesasAgrupadasInfo = $todasMesas->filter(function ($m) use ($mesa) {
            return $m->id === $mesa->id || $m->mesa_agrupada_id === $mesa->id;
        })->values();

        $categorias = CardapioItem::pluck('categoria')->unique()->values();
        $cardapio = CardapioItem::orderBy('nome')->get();
        $mesas = Mesa::orderBy('numero_mesa')->get();

        return Inertia::render('PDV/Index', [
            'mesa' => $mesa,
            'mesasAgrupadas' => $mesasAgrupadasInfo,
            'pedido' => $pedido,
            'cardapio' => $cardapio,
            'categorias' => $categorias,
            'mesas' => $mesas,
        ]);
    }

    public function adicionarItem(Request $request, Pedido $pedido)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $request->validate([
            'item_id' => 'required|exists:cardapio_itens,id',
            'quantidade' => 'required|integer|min:1',
            'observacoes' => 'nullable|string|max:500',
        ]);

        $cardapioItem = CardapioItem::findOrFail($request->item_id);
        $observacoes = $request->observacoes ? trim($request->observacoes) : null;

        $precoUnitario = $cardapioItem->preco;
        $valorTotal = $precoUnitario * $request->quantidade;

        // Only combine items if they have no modifications
        if (! $observacoes) {
            $itemExistente = PedidoItem::where('pedido_id', $pedido->id)
                ->where('item_id', $cardapioItem->id)
                ->whereNull('observacoes')
                ->first();

            if ($itemExistente) {
                $itemExistente->quantidade += $request->quantidade;
                $itemExistente->valor_total += $valorTotal;
                $itemExistente->save();

                broadcast(new PedidoItemAtualizadoEvent($pedido, $itemExistente, 'atualizado'));

                $this->atualizarTotalPedido($pedido);

                return redirect()->back();
            }
        }

        $novoItem = PedidoItem::create([
            'pedido_id' => $pedido->id,
            'item_id' => $cardapioItem->id,
            'quantidade' => $request->quantidade,
            'preco_unitario' => $precoUnitario,
            'valor_total' => $valorTotal,
            'observacoes' => $observacoes,
            'setor' => $cardapioItem->setor ?? 'cozinha',
            'status_kds' => 'pendente',
        ]);

        broadcast(new PedidoItemAtualizadoEvent($pedido, $novoItem, 'criado'));

        $this->atualizarTotalPedido($pedido);

        return redirect()->back();
    }

    public function updateItem(Request $request, PedidoItem $item)
    {
        $request->validate([
            'observacoes' => 'nullable|string|max:500',
        ]);

        $observacoes = $request->observacoes ? trim($request->observacoes) : null;
        $item->update(['observacoes' => $observacoes]);

        broadcast(new PedidoItemAtualizadoEvent($item->pedido, $item->fresh(), 'atualizado'));

        return redirect()->back();
    }

    public function updateQuantidade(Request $request, PedidoItem $item)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $request->validate([
            'quantidade' => 'required|integer|min:1',
        ]);

        $item->update([
            'quantidade' => $request->quantidade,
            'valor_total' => $item->preco_unitario * $request->quantidade,
        ]);

        $this->atualizarTotalPedido($item->pedido);

        broadcast(new PedidoItemAtualizadoEvent($item->pedido, $item->fresh(), 'atualizado'));

        return redirect()->back();
    }

    public function removerItem(Request $request, PedidoItem $item)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        if ($item->status_kds !== 'pendente') {
            return back()->with('error', 'Este item já está em preparo e não pode ser removido.');
        }

        $pedido = $item->pedido;
        
        $dadosAntes = [
            'quantidade' => $item->quantidade,
            'valor_total' => $item->valor_total,
            'status_kds' => $item->status_kds,
        ];

        $item->update([
            'cancelado_em' => now(),
            'motivo_cancelamento' => $request->motivo ?? 'Removido pelo operador',
            'cancelado_por' => auth()->id(),
        ]);

        Auditoria::registrar([
            'tipo_acao' => 'cancelar_item',
            'modulo' => 'PedidoItem',
            'registro_id' => $item->id,
            'tabela' => 'pedido_itens',
            'dados_antes' => $dadosAntes,
            'dados_depois' => ['cancelado_em' => now()->toDateTimeString()],
            'descricao' => "Removeu item: {$item->item->nome} (Qtd: {$item->quantidade})",
        ]);

        $this->atualizarTotalPedido($pedido);

        return redirect()->back()->with('success', 'Item removido!');
    }

    public function cancelarItem(Request $request, PedidoItem $item)
    {
        \Illuminate\Support\Facades\Log::info('cancelarItem START', [
            'item_id' => $item->id,
            'status_kds' => $item->status_kds,
            'has_caixa' => Caixa::hasCaixaAberto(),
        ]);
        
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        if ($item->status_kds !== 'pendente') {
            return back()->with('error', 'Este item já está em preparo e não pode ser cancelado.');
        }

        $pedido = $item->pedido;
        
        $dadosAntes = [
            'quantidade' => $item->quantidade,
            'valor_total' => $item->valor_total,
            'status_kds' => $item->status_kds,
        ];

        $item->update([
            'cancelado_em' => now(),
            'motivo_cancelamento' => $request->motivo ?? 'Cancelado pelo operador',
            'cancelado_por' => auth()->id(),
        ]);
        Auditoria::registrar([
            'tipo_acao' => 'cancelar_item',
            'modulo' => 'PedidoItem',
            'registro_id' => $item->id,
            'tabela' => 'pedido_itens',
            'dados_antes' => $dadosAntes,
            'dados_depois' => ['cancelado_em' => now()->toDateTimeString()],
            'descricao' => "Cancelou item: {$item->item->nome} (Qtd: {$item->quantidade})",
        ]);

        $this->atualizarTotalPedido($pedido);

        return back()->with('success', 'Item cancelado!');
    }

    public function fecharConta(Request $request, Pedido $pedido)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $pedido->update(['status' => 'pago']);
        $pedido->mesa->update(['status' => 'livre']);

        return redirect()->route('mesas.index')->with('success', 'Conta faturada com sucesso!');
    }

    public function cancelarPedido(Mesa $mesa)
    {
        $pedido = Pedido::where('mesa_id', $mesa->id)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->first();

        if ($pedido) {
            $dadosAntes = [
                'status' => $pedido->status,
                'mesa_id' => $pedido->mesa_id,
                'total' => $pedido->total,
            ];

            $pedido->update(['status' => 'cancelado']);
            $mesa->update(['status' => 'livre']);

            Auditoria::registrar([
                'tipo_acao' => 'cancelar',
                'modulo' => 'Pedido',
                'registro_id' => $pedido->id,
                'tabela' => 'pedidos',
                'dados_antes' => $dadosAntes,
                'dados_depois' => ['status' => 'cancelado'],
                'descricao' => "Cancelou pedido da Mesa {$mesa->numero_mesa}",
            ]);
        }

        return redirect()->route('mesas.index')->with('success', 'Pedido cancelado com sucesso!');
    }

    private function atualizarTotalPedido(Pedido $pedido)
    {
        $total = $pedido->itens()
            ->whereNull('cancelado_em')
            ->sum('valor_total');
        $pedido->update(['total' => $total]);
    }
}
