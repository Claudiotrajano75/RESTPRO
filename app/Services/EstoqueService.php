<?php

namespace App\Services;

use App\Models\CardapioItem;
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
        // 1) Tenta custo direto via estoque_item_id (bebidas/prod. acabados)
        $cardapioItem = $item->item;
        if ($cardapioItem && $cardapioItem->estoque_item_id) {
            $estoqueItem = $cardapioItem->estoqueItem;
            if ($estoqueItem && $estoqueItem->custo_unitario) {
                return $estoqueItem->custo_unitario * $item->quantidade;
            }
        }

        // 2) Fallback: Ficha Técnica (ingredientes)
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
            $cardapioItem = $item->item;

            // 1) Verifica estoque direto (bebidas/prod. acabados)
            if ($cardapioItem && $cardapioItem->estoque_item_id) {
                $estoqueItem = $cardapioItem->estoqueItem;
                if ($estoqueItem) {
                    $qtdNecessaria = $item->quantidade;
                    if ($estoqueItem->quantidade_atual < $qtdNecessaria) {
                        $itensInsuficientes[] = [
                            'produto'     => $cardapioItem->nome,
                            'ingrediente' => $estoqueItem->nome,
                            'necessario'  => $qtdNecessaria,
                            'disponivel'  => $estoqueItem->quantidade_atual,
                            'unidade'     => $estoqueItem->unidade_medida,
                        ];
                    }
                }
                continue;
            }

            // 2) Verifica via Ficha Técnica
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
        $alertas = [];

        foreach ($pedido->itens as $item) {
            $cardapioItem = $item->item;

            // 1) Baixa direta via estoque_item_id (bebidas/prod. acabados)
            if ($cardapioItem && $cardapioItem->estoque_item_id) {
                $estoqueItem = $cardapioItem->estoqueItem;
                if ($estoqueItem) {
                    $qtdNecessaria = $item->quantidade;

                    if ($estoqueItem->quantidade_atual < $qtdNecessaria) {
                        $alertas[] = [
                            'produto'    => $cardapioItem->nome,
                            'ingrediente'=> $estoqueItem->nome,
                            'necessario' => $qtdNecessaria,
                            'disponivel' => $estoqueItem->quantidade_atual,
                            'unidade'    => $estoqueItem->unidade_medida,
                        ];

                        \Illuminate\Support\Facades\Log::warning(
                            '[EstoqueService] Baixa de bebida com estoque negativo',
                            [
                                'pedido_id'          => $pedido->id,
                                'produto_nome'       => $cardapioItem->nome,
                                'estoque_item_id'    => $estoqueItem->id,
                                'quantidade_atual'   => $estoqueItem->quantidade_atual,
                                'quantidade_necessaria' => $qtdNecessaria,
                            ]
                        );
                    }

                    $estoqueItem->quantidade_atual -= $qtdNecessaria;
                    $estoqueItem->save();

                    MovimentacaoEstoque::create([
                        'estoque_item_id' => $estoqueItem->id,
                        'tipo' => 'saida',
                        'quantidade' => $qtdNecessaria,
                        'motivo' => "Venda - {$cardapioItem->nome} ({$item->quantidade}x)",
                        'usuario_id' => $usuarioId,
                        'pedido_id' => $pedido->id,
                        'empresa_id' => $pedido->empresa_id,
                    ]);

                    $itensBaixados[] = [
                        'ingrediente' => $estoqueItem->nome,
                        'quantidade'  => $qtdNecessaria,
                        'unidade'     => $estoqueItem->unidade_medida,
                        'custo'       => $qtdNecessaria * ($estoqueItem->custo_unitario ?? 0),
                    ];
                }
                continue;
            }

            // 2) Baixa via Ficha Técnica (ingredientes compostos)
            $fichaTecnicas = FichaTecnica::where('produto_id', $item->item_id)->get();

            if ($fichaTecnicas->isEmpty()) {
                continue;
            }

            foreach ($fichaTecnicas as $ficha) {
                $quantidadeNecessaria = $ficha->quantidade * $item->quantidade;
                $ingrediente = $ficha->ingrediente;

                if ($ingrediente->quantidade_atual < $quantidadeNecessaria) {
                    $alertas[] = [
                        'produto'    => $item->item->nome,
                        'ingrediente'=> $ingrediente->nome,
                        'necessario' => $quantidadeNecessaria,
                        'disponivel' => $ingrediente->quantidade_atual,
                        'unidade'    => $ingrediente->unidade_medida,
                    ];

                    \Illuminate\Support\Facades\Log::warning(
                        '[EstoqueService] Baixa com estoque negativo',
                        [
                            'pedido_id'          => $pedido->id,
                            'ingrediente_id'     => $ingrediente->id,
                            'ingrediente_nome'   => $ingrediente->nome,
                            'quantidade_atual'   => $ingrediente->quantidade_atual,
                            'quantidade_necessaria' => $quantidadeNecessaria,
                        ]
                    );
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
                    'empresa_id' => $pedido->empresa_id,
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
            'completo'       => true,
            'alertas'        => $alertas,
            'sucesso'        => empty($alertas),
            'itens_baixados' => $itensBaixados,
            'erros'          => $alertas,
        ];
    }

    public function getIngredientesBaixoEstoque(): Collection
    {
        return EstoqueItem::baixoEstoque()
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
