<?php

namespace App\Http\Controllers;

use App\Models\Atendimento;
use App\Models\Auditoria;
use App\Models\Caixa;
use App\Models\Pagamento;
use App\Models\Pedido;
use App\Models\PedidoItem;
use App\Services\EstoqueService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FechamentoController extends Controller
{
    protected EstoqueService $estoqueService;

    public function __construct(EstoqueService $estoqueService)
    {
        $this->estoqueService = $estoqueService;
    }

    public function show(Pedido $pedido)
    {
        $pedido->load(['itens' => function ($query) {
            $query->with('item');
        }, 'mesa']);

        $atendimento = Atendimento::where('mesa_id', $pedido->mesa_id)
            ->whereNull('encerrado_em')
            ->with('garcom')
            ->first();

        $taxaServico = $pedido->total * 0.10;
        $totalComTaxa = $pedido->total + $taxaServico;

        $verificacaoEstoque = $this->estoqueService->verificarEstoque($pedido);
        $lucroEstimado = $this->estoqueService->calcularLucroEstimado($pedido);
        $itensBaixoEstoque = $this->estoqueService->getIngredientesBaixoEstoque();

        return inertia('PDV/Fechamento', [
            'pedido' => $pedido,
            'atendimento' => $atendimento,
            'subtotal' => $pedido->total,
            'taxaServico' => $taxaServico,
            'totalComTaxa' => $totalComTaxa,
            'verificacaoEstoque' => $verificacaoEstoque,
            'lucroEstimado' => $lucroEstimado,
            'itensBaixoEstoque' => $itensBaixoEstoque,
        ]);
    }

    public function processarPagamento(Request $request, Pedido $pedido)
    {
        if (!Caixa::hasCaixaAberto()) {
            return redirect()->route('caixa.index')->with('error', 'É necessário abrir o caixa antes de processar pagamentos.');
        }

        $request->validate([
            'forma_pagamento' => 'required|in:dinheiro,pix,cartao_credito,cartao_debito',
            'valor' => 'required|numeric|min:0.01',
            'troco' => 'nullable|numeric|min:0',
            'taxa_servico' => 'nullable|numeric|min:0',
            'desconto' => 'nullable|numeric|min:0',
            'observacoes' => 'nullable|string|max:500',
            'fechar_conta' => 'nullable|string',
        ]);

        \Illuminate\Support\Facades\Log::info('processarPagamento called', [
            'pedido_id' => $pedido->id,
            'forma_pagamento' => $request->forma_pagamento,
            'valor' => $request->valor,
            'desconto' => $request->desconto,
            'taxa_servico' => $request->taxa_servico,
            'fechar_conta' => $request->fechar_conta,
        ]);

        try {
            DB::beginTransaction();

            $pedido->load('mesa');
            if (! $pedido->mesa) {
                throw new \Exception('Mesa não encontrada.');
            }

            $atendimento = Atendimento::where('mesa_id', $pedido->mesa_id)
                ->whereNull('encerrado_em')
                ->first();

            $taxaServicoRaw = (float) ($request->taxa_servico ?? 0);
            $desconto = (float) ($request->desconto ?? 0);
            $valorPago = (float) $request->valor;

            // Se taxa_servico não veio no request mas é um fechamento total, calculamos
            if ($request->fechar_conta === 'true' && ! $request->has('taxa_servico')) {
                $taxaServicoRaw = $pedido->total * 0.10;
            }

            $totalComTaxa = (float) $pedido->total + $taxaServicoRaw - $desconto;

            // Criar pagamento
            $pagamento = Pagamento::create([
                'pedido_id' => $pedido->id,
                'atendimento_id' => $atendimento?->id,
                'valor' => $valorPago,
                'forma_pagamento' => $request->forma_pagamento,
                'status' => 'confirmado',
                'observacoes' => $request->observacoes ?? '',
            ]);

            // Somar todos os pagamentos já feitos para este pedido
            $totalPagoAteAgora = (float) Pagamento::where('pedido_id', $pedido->id)
                ->where('status', 'confirmado')
                ->sum('valor');

            // Lógica de fechamento total com margem de 0.01
            $ehFechamentoTotal = ($totalPagoAteAgora >= ($totalComTaxa - 0.01)) || ($request->fechar_conta === 'true');

            \Illuminate\Support\Facades\Log::info('Fechamento check', [
                'totalPagoAteAgora' => $totalPagoAteAgora,
                'totalComTaxa' => $totalComTaxa,
                'ehFechamentoTotal' => $ehFechamentoTotal,
                'taxaServicoRaw' => $taxaServicoRaw,
                'desconto' => $desconto,
                'pedidoTotalOriginal' => $pedido->total,
            ]);

            if ($ehFechamentoTotal) {
                // Atualizar pedido
                $pedido->update([
                    'status' => 'pago',
                    'taxa_servico' => $taxaServicoRaw,
                    'desconto' => $desconto,
                    'total' => $totalComTaxa,
                ]);

                // Liberar mesa
                $pedido->mesa->update(['status' => 'livre']);

                \Illuminate\Support\Facades\Log::info('Mesa liberated', ['mesa_id' => $pedido->mesa_id]);

                if ($atendimento) {
                    $atendimento->update(['encerrado_em' => now()]);
                }

                // Atualizar caixa se estiver aberto
                $caixa = Caixa::getDia();
                if ($caixa && $caixa->status === 'aberto') {
                    $formaPagamento = match ($request->forma_pagamento) {
                        'dinheiro' => 'dinheiro',
                        'pix' => 'pix',
                        'cartao_credito', 'cartao_debito' => 'cartao',
                        default => 'dinheiro',
                    };
                    $caixa->atualizarVendas($formaPagamento, $valorPago);
                }
            }

            DB::commit();

            return redirect()->route('mesas.index')->with('success', 'Pagamento registrado com sucesso!');

        } catch (\Exception $e) {
            DB::rollBack();
            \Illuminate\Support\Facades\Log::error('processarPagamento error', ['message' => $e->getMessage()]);

            return redirect()->back()->with('error', 'Erro ao processar pagamento: '.$e->getMessage());
        }
    }

    public function dividirConta(Request $request, Pedido $pedido)
    {
        $request->validate([
            'divisao' => 'required|in:itens,pessoas',
            'quantidade_pessoas' => 'nullable|integer|min:2|max:20',
            'itens_selecionados' => 'nullable|array',
            'forma_pagamento' => 'required|in:dinheiro,pix,cartao_credito,cartao_debito',
        ]);

        $pedido->load(['itens.item', 'mesa']);
        $taxaServico = $pedido->total * 0.10;
        $totalComTaxa = $pedido->total + $taxaServico;

        $atendimento = Atendimento::where('mesa_id', $pedido->mesa_id)
            ->whereNull('encerrado_em')
            ->first();

        if ($request->divisao === 'pessoas') {
            $quantidade = $request->quantidade_pessoas ?? 2;
            $valorPorPessoa = $totalComTaxa / $quantidade;

            return redirect()->back()->with([
                'divisao_ativa' => true,
                'tipo_divisao' => 'pessoas',
                'quantidade_pessoas' => $quantidade,
                'valor_por_pessoa' => $valorPorPessoa,
                'forma_pagamento' => $request->forma_pagamento,
            ]);
        }

        if ($request->divisao === 'itens' && $request->itens_selecionados) {
            $valorItensSelecionados = PedidoItem::whereIn('id', $request->itens_selecionados)
                ->sum('valor_total');

            $proporcao = $totalComTaxa / $pedido->total;
            $valorComTaxa = $valorItensSelecionados * $proporcao;

            return redirect()->back()->with([
                'divisao_ativa' => true,
                'tipo_divisao' => 'itens',
                'valor_divisao' => $valorComTaxa,
                'itens_selecionados' => $request->itens_selecionados,
                'forma_pagamento' => $request->forma_pagamento,
            ]);
        }

        return redirect()->back()->with('error', 'Selecione os itens para dividir a conta.');
    }

    public function imprimirComanda(Pedido $pedido)
    {
        $pedido->load(['itens.item', 'mesa']);
        $atendimento = Atendimento::where('mesa_id', $pedido->mesa_id)
            ->whereNull('encerrado_em')
            ->with('garcom')
            ->first();

        $taxaServico = $pedido->total * 0.10;
        $totalComTaxa = $pedido->total + $taxaServico;

        return inertia('PDV/Comanda', [
            'pedido' => $pedido,
            'atendimento' => $atendimento,
            'subtotal' => $pedido->total,
            'taxaServico' => $taxaServico,
            'totalComTaxa' => $totalComTaxa,
        ]);
    }
}
