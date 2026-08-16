<?php

namespace App\Http\Controllers;

use App\Events\PedidoItemAtualizadoEvent;
use App\Helpers\EmpresaHelper;
use App\Jobs\ImprimirContaJob;
use App\Models\Caixa;
use App\Models\CardapioItem;
use App\Models\Categoria;
use App\Models\Pagamento;
use App\Models\Pedido;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;

class BalcaoController extends Controller
{
    public function index()
    {
        if (!Caixa::hasCaixaAberto()) {
            return redirect()->route('caixa.index')->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        // ── Cache do cardápio e categorias (5 min) ──────────────────────
        $cacheKey = 'balcao.' . auth()->user()->empresa_id . '.catalog';
        $cached = Cache::remember($cacheKey, 300, function () {
            $categorias = Categoria::orderBy('nome')->get();
            $cardapio = CardapioItem::with('categoria')->orderBy('nome')->get();
            return ['categorias' => $categorias, 'cardapio' => $cardapio];
        });

        // Último pedido (para botão Reimprimir e modal de comandas)
        $ultimoPedido = Pedido::orderBy('created_at', 'desc')
            ->with(['itens.item', 'pagamentos'])
            ->first();

        return Inertia::render('Balcao/Index', [
            'empresa' => EmpresaHelper::getAll(),
            'categorias' => $cached['categorias'],
            'cardapio'   => $cached['cardapio'],
            'ultimoPedido' => $ultimoPedido,
        ]);
    }

    public function carrinho(Request $request)
    {
        if (!Caixa::hasCaixaAberto()) {
            return response()->json(['success' => false, 'message' => 'É necessário abrir o caixa antes de fazer vendas.'], 403);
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

        // Cria todos os itens e faz broadcast único (evita N+1 broadcasts)
        $itensCriados = collect();
        foreach ($itensParaCriar as $itemData) {
            $itemData['empresa_id'] = $pedido->empresa_id;
            $item = $pedido->itens()->create($itemData);
            $item->load('item');
            $itensCriados->push($item);
        }

        // Broadcast único para o KDS com todos os itens
        if ($itensCriados->isNotEmpty()) {
            broadcast(new PedidoItemAtualizadoEvent($pedido, $itensCriados->first(), 'criado'));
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

        // DashboardUpdatedEvent removido: queries pesadas são desnecessárias aqui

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

        // ── Impressão do comprovante direto do backend ──────────────────
        // Dispara impressão do comprovante (assíncrona via queue)
        ImprimirContaJob::dispatch($pedido->id, 'comprovante');

        // Invalida cache do catálogo para refletir mudanças
        Cache::forget('balcao.' . auth()->user()->empresa_id . '.catalog');

        return response()->json([
            'success' => true,
            'message' => 'Venda concluída! R$ ' . number_format($total, 2, ',', '.'),
            'pedido' => $pedido,
        ]);
    }
}
