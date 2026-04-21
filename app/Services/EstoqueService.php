<?php

namespace App\Services;

use App\Models\EstoqueItem;
use App\Models\FichaTecnica;
use App\Models\MovimentacaoEstoque;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Illuminate\Support\Collection;

class EstoqueService
{
    public function calcularCustoPedido(Pedido $pedido): float
    {
        $custoTotal = 0;

        foreach ($pedido->itens as $item) {
            $custoTotal += $this->calcularCustoItem($item);
        }

        return $custoTotal;
    }

    public function calcularCustoItem(PedidoItem $item): float
    {
        $fichaTecnicas = FichaTecnica::where('produto_id', $item->item_id)->get();

        $custo = 0;
        foreach ($fichaTecnicas as $ficha) {
            $custo += $ficha->quantidade * $ficha->ingrediente->custo_unitario;
        }

        return $custo * $item->quantidade;
    }

    public function verificarEstoque(Pedido $pedido): array
    {
        $itensInsuficientes = [];
        $itensSemEstoque = [];

        foreach ($pedido->itens as $item) {
            $fichaTecnicas = FichaTecnica::where('produto_id', $item->item_id)->get();

            foreach ($fichaTecnicas as $ficha) {
                $quantidadeNecessaria = $ficha->quantidade * $item->quantidade;
                $quantidadeAtual = $ficha->ingrediente->quantidade_atual;

                if ($quantidadeAtual < $quantidadeNecessaria) {
                    $itensInsuficientes[] = [
                        'produto' => $item->item->nome,
                        'ingrediente' => $ficha->ingrediente->nome,
                        'necessario' => $quantidadeNecessaria,
                        'disponivel' => $quantidadeAtual,
                        'unidade' => $ficha->ingrediente->unidade_medida,
                    ];
                }
            }

            if ($fichaTecnicas->isEmpty()) {
                $itensSemEstoque[] = $item->item->nome;
            }
        }

        return [
            'pode_vender' => empty($itensInsuficientes),
            'itens_insuficientes' => $itensInsuficientes,
            'itens_sem_ficha' => $itensSemEstoque,
        ];
    }

    public function baixarEstoque(Pedido $pedido, ?string $usuarioId = null): array
    {
        $itensBaixados = [];
        $erros = [];

        foreach ($pedido->itens as $item) {
            $fichaTecnicas = FichaTecnica::where('produto_id', $item->item_id)->get();

            if ($fichaTecnicas->isEmpty()) {
                continue;
            }

            foreach ($fichaTecnicas as $ficha) {
                $quantidadeNecessaria = $ficha->quantidade * $item->quantidade;
                $ingrediente = $ficha->ingrediente;

                if ($ingrediente->quantidade_atual < $quantidadeNecessaria) {
                    $erros[] = [
                        'produto' => $item->item->nome,
                        'ingrediente' => $ingrediente->nome,
                        'necessario' => $quantidadeNecessaria,
                        'disponivel' => $ingrediente->quantidade_atual,
                        'unidade' => $ingrediente->unidade_medida,
                    ];
                    // Prosseguimos mesmo com erro conforme solicitado (estoque negativo permitido)
                }

                $ingrediente->quantidade_atual -= $quantidadeNecessaria;
                $ingrediente->save();

                MovimentacaoEstoque::create([
                    'estoque_item_id' => $ingrediente->id,
                    'tipo' => 'saida',
                    'quantidade' => $quantidadeNecessaria,
                    'motivo' => 'Venda - Pedido Mesa (Estoque Negativo Permitido)',
                    'usuario_id' => $usuarioId,
                    'pedido_id' => $pedido->id,
                ]);

                $itensBaixados[] = [
                    'ingrediente' => $ingrediente->nome,
                    'quantidade' => $quantidadeNecessaria,
                    'unidade' => $ingrediente->unidade_medida,
                    'custo' => $quantidadeNecessaria * $ingrediente->custo_unitario,
                ];
            }
        }

        return [
            'sucesso' => empty($erros),
            'itens_baixados' => $itensBaixados,
            'erros' => $erros,
        ];
    }

    public function getIngredientesBaixoEstoque(): Collection
    {
        return EstoqueItem::whereRaw('quantidade_atual <= quantidade_minima')
            ->orderBy('quantidade_atual')
            ->get();
    }

    public function calcularLucroEstimado(Pedido $pedido): array
    {
        $vendaTotal = $pedido->total;
        $custoTotal = $this->calcularCustoPedido($pedido);
        $lucro = $vendaTotal - $custoTotal;
        $margem = $vendaTotal > 0 ? ($lucro / $vendaTotal) * 100 : 0;

        return [
            'venda' => $vendaTotal,
            'custo' => $custoTotal,
            'lucro' => $lucro,
            'margem' => round($margem, 2),
        ];
    }
}
