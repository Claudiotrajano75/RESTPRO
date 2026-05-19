<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\Caixa;
use App\Models\CardapioItem;
use App\Models\Categoria;
use App\Models\Pagamento;
use App\Models\Pedido;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BalcaoController extends Controller
{
    public function index()
    {
        if (!Caixa::hasCaixaAberto()) {
            return redirect()->route('caixa.index')->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $categorias = Categoria::orderBy('nome')->get();
        $cardapio = CardapioItem::with('categoria')->orderBy('nome')->get();

        // Último pedido para imprimir
        $ultimoPedido = Pedido::orderBy('created_at', 'desc')
            ->with(['itens.item', 'pagamentos'])
            ->first();

        return Inertia::render('Balcao/Index', [
            'empresa' => EmpresaHelper::getAll(),
            'categorias' => $categorias,
            'cardapio' => $cardapio,
            'ultimoPedido' => $ultimoPedido ?? (object) ['id' => 'balcao-'.time(), 'itens' => []],
        ]);
    }

    public function carrinho(Request $request)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $request->validate([
            'itens' => 'required|array|min:1',
            'itens.*.item_id' => 'required|exists:cardapio_itens,id',
            'itens.*.quantidade' => 'required|integer|min:1',
            'itens.*.observacoes' => 'nullable|string|max:500',
            'forma_pagamento' => 'required|in:dinheiro,pix,cartao_credito,cartao_debito',
            'taxa_servico' => 'nullable|numeric|min:0',
            'valor_recebido' => 'nullable|numeric|min:0',
            'troco' => 'nullable|numeric|min:0',
        ]);

        $subtotal = 0;
        $itensParaCriar = [];

        foreach ($request->itens as $item) {
            $produto = CardapioItem::find($item['item_id']);
            $valorItem = $produto->preco * $item['quantidade'];
            $subtotal += $valorItem;

            $itensParaCriar[] = [
                'item_id' => $produto->id,
                'quantidade' => $item['quantidade'],
                'preco_unitario' => $produto->preco,
                'valor_total' => $valorItem,
                'observacoes' => $item['observacoes'] ?? null,
                'setor' => $produto->setor ?? 'cozinha',
                'status_kds' => 'pendente',
            ];
        }

        $taxaServico = (float) ($request->taxa_servico ?? 0);
        $total = round($subtotal + $taxaServico, 2);

        $pedido = Pedido::create([
            'mesa_id' => null,
            'empresa_id' => auth()->user()->empresa_id,
            'total' => $total,
            'taxa_servico' => $taxaServico,
            'status' => 'pago',
            'tipo' => 'balcao',
            'observacoes' => $request->observacoes ?? 'Venda balcão',
        ]);

        foreach ($itensParaCriar as $itemData) {
            $itemData['empresa_id'] = $pedido->empresa_id;
            $item = $pedido->itens()->create($itemData);
            $item->load('item');
        }

        $pedido->load(['itens.item', 'pagamentos']);

        $valorRecebido = $request->forma_pagamento === 'dinheiro'
            ? (float) ($request->valor_recebido ?? $total)
            : $total;
        $troco = $request->forma_pagamento === 'dinheiro' && $valorRecebido > $total
            ? round($valorRecebido - $total, 2)
            : 0.0;

        Pagamento::create([
            'pedido_id'      => $pedido->id,
            'empresa_id'     => $pedido->empresa_id,
            'valor'          => $total,
            'valor_recebido' => $valorRecebido,
            'troco'          => $troco,
            'forma_pagamento' => $request->forma_pagamento,
            'status'         => 'confirmado',
            'observacoes'    => 'Pagamento balcão',
        ]);

        // Reload with fresh pagamento
        $pedido->load(['itens.item', 'pagamentos']);

        // Atualizar caixa se estiver aberto
        $caixa = Caixa::getDia();
        if ($caixa && $caixa->status === 'aberto') {
            $formaPagamento = match ($request->forma_pagamento) {
                'dinheiro' => 'dinheiro',
                'pix' => 'pix',
                'cartao_credito', 'cartao_debito' => 'cartao',
                default => 'dinheiro',
            };
            $caixa->atualizarVendas($formaPagamento, $total);
        }

        return redirect()->route('balcao.index')->with('success', 'Venda concluída! R$ '.number_format($total, 2, ',', '.'))
            ->with('pedido_imprimir', $pedido);
    }
}
