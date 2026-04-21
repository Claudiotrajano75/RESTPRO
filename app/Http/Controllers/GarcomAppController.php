<?php

namespace App\Http\Controllers;

use App\Events\PedidoItemAtualizadoEvent;
use App\Models\Atendimento;
use App\Models\Caixa;
use App\Models\CardapioItem;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Illuminate\Http\Request;

class GarcomAppController extends Controller
{
    public function adicionarItem(Request $request, Pedido $pedido)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $garcomId = session('garcom_id');

        if (! $garcomId) {
            return back()->with('error', 'Você precisa estar logado!');
        }

        if (! $pedido->garcom_id) {
            $pedido->update(['garcom_id' => $garcomId]);
        }

        $mesa = $pedido->mesa;

        $atendimento = Atendimento::where('mesa_id', $mesa->id)
            ->where('status', 'ativo')
            ->whereNull('encerrado_em')
            ->first();

        if ($atendimento && $atendimento->garcom_id != $garcomId) {
            return back()->with('error', 'Esta mesa está sendo atendida por outro garçom!');
        }

        if (! $atendimento) {
            Atendimento::create([
                'garcom_id' => $garcomId,
                'mesa_id' => $mesa->id,
                'pedido_id' => $pedido->id,
                'status' => 'ativo',
            ]);
        }

        $request->validate([
            'item_id' => 'required|exists:cardapio_itens,id',
            'quantidade' => 'required|integer|min:1',
            'observacoes' => 'nullable|string|max:255',
        ]);

        $cardapioItem = CardapioItem::findOrFail($request->item_id);

        $precoUnitario = $cardapioItem->preco;
        $valorTotal = $precoUnitario * $request->quantidade;

        if ($request->observacoes) {
            $novoItem = PedidoItem::create([
                'pedido_id' => $pedido->id,
                'item_id' => $cardapioItem->id,
                'quantidade' => $request->quantidade,
                'preco_unitario' => $precoUnitario,
                'valor_total' => $valorTotal,
                'observacoes' => $request->observacoes,
                'setor' => $cardapioItem->setor ?? 'cozinha',
                'status_kds' => 'pendente',
            ]);
        } else {
            $itemExistente = PedidoItem::where('pedido_id', $pedido->id)
                ->where('item_id', $cardapioItem->id)
                ->whereNull('observacoes')
                ->first();

            if ($itemExistente) {
                $itemExistente->quantidade += $request->quantidade;
                $itemExistente->valor_total += $valorTotal;
                $itemExistente->save();
                $novoItem = $itemExistente;
            } else {
                $novoItem = PedidoItem::create([
                    'pedido_id' => $pedido->id,
                    'item_id' => $cardapioItem->id,
                    'quantidade' => $request->quantidade,
                    'preco_unitario' => $precoUnitario,
                    'valor_total' => $valorTotal,
                    'setor' => $cardapioItem->setor ?? 'cozinha',
                    'status_kds' => 'pendente',
                ]);
            }
        }

        $this->atualizarTotalPedido($pedido);

        broadcast(new PedidoItemAtualizadoEvent($pedido, $novoItem ?? $itemExistente, 'criado'));

        return redirect()->back()->with('success', 'Item adicionado!');
    }

    public function removerItem(PedidoItem $item)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $garcomId = session('garcom_id');

        if (! $garcomId) {
            return back()->with('error', 'Você precisa estar logado!');
        }

        $pedido = $item->pedido;
        $mesa = $pedido->mesa;

        $atendimento = Atendimento::where('mesa_id', $mesa->id)
            ->where('status', 'ativo')
            ->whereNull('encerrado_em')
            ->first();

        if ($atendimento && $atendimento->garcom_id != $garcomId) {
            return back()->with('error', 'Esta mesa está sendo atendida por outro garçom!');
        }

        if ($item->status_kds !== 'pendente') {
            return back()->with('error', 'Este item já está em preparo e não pode ser removido!');
        }

        $item->update([
            'cancelado_em' => now(),
            'motivo_cancelamento' => 'Cancelado pelo garçom',
            'cancelado_por' => $garcomId,
        ]);
        $this->atualizarTotalPedido($pedido);

        return redirect()->back();
    }

    public function fecharPedido(Pedido $pedido)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $garcomId = session('garcom_id');

        if (! $garcomId) {
            return back()->with('error', 'Você precisa estar logado!');
        }

        $mesa = $pedido->mesa;

        $atendimento = Atendimento::where('mesa_id', $mesa->id)
            ->where('status', 'ativo')
            ->whereNull('encerrado_em')
            ->first();

        if ($atendimento && $atendimento->garcom_id != $garcomId) {
            return back()->with('error', 'Esta mesa está sendo atendida por outro garçom!');
        }

        $pedido->update(['status' => 'pago']);
        $mesa->update(['status' => 'livre']);

        Pedido::where('mesa_id', $mesa->id)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->update(['status' => 'pago']);

        if ($atendimento) {
            $atendimento->update(['status' => 'encerrado', 'encerrado_em' => now()]);
        }

        return redirect()->route('garcom.app.index')->with('success', 'Conta fechada!');
    }

    private function atualizarTotalPedido(Pedido $pedido)
    {
        $total = $pedido->itens()
            ->whereNull('cancelado_em')
            ->sum('valor_total');
        $pedido->update(['total' => $total]);
    }
}
