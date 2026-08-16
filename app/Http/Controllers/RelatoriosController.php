<?php

namespace App\Http\Controllers;

use App\Helpers\ConfigHelper;
use App\Models\Pagamento;
use App\Models\Pedido;
use App\Models\PedidoItem;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class RelatoriosController extends Controller
{
    /**
     * Retorna a query base de garcons da empresa do usuario logado.
     * Usado pelos relatorios para evitar vazar garcons de outras empresas
     * (User nao usa Tenantable para nao quebrar o login).
     */
    private function garconsDaEmpresa()
    {
        $empresaId = auth()->user()?->empresa_id;

        $query = User::where('is_garcom', true);

        // Super admin (sem empresa_id) ve todos. Operador comum filtra.
        if ($empresaId) {
            $query->where('empresa_id', $empresaId);
        }

        return $query;
    }

    public function index(Request $request)
    {
        $periodo = $request->get('periodo', 'mes');

        $dataInicio = match ($periodo) {
            'dia' => Carbon::today(),
            'semana' => Carbon::now()->startOfWeek(),
            default => Carbon::now()->startOfMonth(),
        };

        $pedidos = Pedido::where('created_at', '>=', $dataInicio)
            ->whereIn('status', ['pago', 'finalizado']);

        // Subtotal (Faturamento Líquido) = total - taxa_servico + desconto
        $pedidosList = $pedidos->get();
        $faturamentoTotal = $pedidosList->sum(function ($p) {
            return (float) $p->total - (float) ($p->taxa_servico ?? 0) + (float) ($p->desconto ?? 0);
        });
        
        $taxaServico = $pedidosList->sum('taxa_servico');
        $descontosTotal = $pedidosList->sum('desconto');
        $quantidadePedidos = $pedidosList->count();
        $ticketMedio = $quantidadePedidos > 0 ? $faturamentoTotal / $quantidadePedidos : 0;

        $vendasPorDia = Pedido::where('created_at', '>=', $dataInicio)
            ->whereIn('status', ['pago', 'finalizado'])
            ->select(
                DB::raw("DATE_FORMAT(created_at, '%Y-%m-%d') as data"),
                DB::raw("DATE_FORMAT(created_at, '%d/%m') as dia"),
                // Gráfico agora segue a mesma lógica do card: Valor Líquido
                DB::raw('SUM(total - COALESCE(taxa_servico, 0) + COALESCE(desconto, 0)) as valor')
            )
            ->groupBy(DB::raw("DATE_FORMAT(created_at, '%Y-%m-%d')"), DB::raw("DATE_FORMAT(created_at, '%d/%m')"))
            ->orderBy('data')
            ->get()
            ->map(function ($item) {
                return [
                    'dia' => $item->dia,
                    'valor' => (float) $item->valor,
                ];
            });

        if ($vendasPorDia->isEmpty()) {
            $vendasPorDia = collect([
                ['dia' => Carbon::now()->format('d/m'), 'valor' => 0],
            ]);
        }

        $pagamentos = Pagamento::whereHas('pedido', function ($q) use ($dataInicio) {
            $q->where('created_at', '>=', $dataInicio)
                ->whereIn('status', ['pago', 'finalizado']);
        })
            ->select('forma_pagamento', DB::raw('SUM(valor) as valor'))
            ->groupBy('forma_pagamento')
            ->get()
            ->map(function ($item) {
                $nome = match ($item->forma_pagamento) {
                    'dinheiro' => 'Dinheiro',
                    'pix' => 'PIX',
                    'cartao_credito' => 'Cartão Crédito',
                    'cartao_debito' => 'Cartão Débito',
                    default => ucfirst($item->forma_pagamento)
                };

                return [
                    'name' => $nome,
                    'valor' => (float) $item->valor,
                ];
            });

        if ($pagamentos->isEmpty()) {
            $pagamentos = collect([
                ['name' => 'Dinheiro', 'valor' => 0],
                ['name' => 'PIX', 'valor' => 0],
                ['name' => 'Cartão Crédito', 'valor' => 0],
                ['name' => 'Cartão Débito', 'valor' => 0],
            ]);
        }

        $produtosMaisVendidos = PedidoItem::whereHas('pedido', function ($q) use ($dataInicio) {
            $q->where('created_at', '>=', $dataInicio)
                ->whereIn('status', ['pago', 'finalizado']);
        })
            ->join('cardapio_itens', 'pedido_itens.item_id', '=', 'cardapio_itens.id')
            ->select('cardapio_itens.nome')
            ->selectRaw('SUM(pedido_itens.quantidade) as quantidade, SUM(pedido_itens.valor_total) as total')
            ->groupBy('cardapio_itens.id', 'cardapio_itens.nome')
            ->orderByDesc('quantidade')
            ->limit(5)
            ->get()
            ->map(function ($item) {
                return [
                    'nome' => $item->nome,
                    'quantidade' => (int) $item->quantidade,
                    'total' => (float) $item->total,
                ];
            });

        if ($produtosMaisVendidos->isEmpty()) {
            $produtosMaisVendidos = collect([
                ['nome' => 'Espetinho de Carne', 'quantidade' => 0, 'total' => 0],
                ['nome' => 'Coca-Cola 600ml', 'quantidade' => 0, 'total' => 0],
                ['nome' => 'Porção de Batata', 'quantidade' => 0, 'total' => 0],
            ]);
        }

        $comissaoFracao = ConfigHelper::comissaoGarcomFracao();

        $comissaoGarcons = $this->garconsDaEmpresa()
            ->get()
            ->map(function ($user) use ($dataInicio, $comissaoFracao) {
                $pedidosData = Pedido::where('garcom_id', $user->id)
                    ->where('created_at', '>=', $dataInicio)
                    ->whereIn('status', ['pago', 'finalizado'])
                    ->get();

                // Faturamento líquido para base de comissão
                $totalVendasLiquido = $pedidosData->sum(function($p) {
                    return (float) $p->total - (float) ($p->taxa_servico ?? 0) + (float) ($p->desconto ?? 0);
                });
                
                $quantidadePedidos = $pedidosData->count();

                return [
                    'nome' => $user->name,
                    'pedidos' => $quantidadePedidos,
                    'comissao' => $totalVendasLiquido * $comissaoFracao,
                ];
            })
            ->sortByDesc('comissao')
            ->values();

        if ($comissaoGarcons->isEmpty()) {
            $comissaoGarcons = collect([
                ['nome' => 'João Silva', 'pedidos' => 0, 'comissao' => 0],
                ['nome' => 'Maria Santos', 'pedidos' => 0, 'comissao' => 0],
                ['nome' => 'Pedro Oliveira', 'pedidos' => 0, 'comissao' => 0],
                ['nome' => 'Ana Costa', 'pedidos' => 0, 'comissao' => 0],
            ]);
        }

        // Lucro Estimado = Faturamento Líquido (Subtotal de produtos)
        $lucroEstimado = $faturamentoTotal;

        return Inertia::render('Relatorios/Index', [
            'relatorio' => [
                'faturamento_total' => (float) $faturamentoTotal,
                'taxa_servico' => (float) $taxaServico,
                'descontos' => (float) $descontosTotal,
                'quantidade_pedidos' => (int) $quantidadePedidos,
                'ticket_medio' => (float) $ticketMedio,
                'vendas_por_dia' => $vendasPorDia,
                'pagamentos_por_forma' => $pagamentos,
                'produtos_mais_vendidos' => $produtosMaisVendidos,
                'comissao_garcons' => $comissaoGarcons,
                'lucro_estimado' => (float) $lucroEstimado,
                'comissao_percentual' => ConfigHelper::comissaoGarcomPercentual(),
            ],
            'periodo_selecionado' => $periodo,
        ]);
    }

    public function vendas(Request $request)
    {
        $dataInicio = $request->get('data_inicio', now()->format('Y-m-d'));
        $dataFim = $request->get('data_fim', now()->format('Y-m-d'));
        $perPage = $request->get('per_page', 15);

        $pedidos = Pedido::whereBetween('created_at', [
            Carbon::parse($dataInicio)->startOfDay(),
            Carbon::parse($dataFim)->endOfDay(),
        ])
            ->whereIn('status', ['pago', 'finalizado'])
            ->with(['mesa', 'garcom'])
            ->orderBy('created_at', 'desc')
            ->paginate($perPage)
            ->withQueryString();

        // Calcular subtotal (sem taxa) e discounts
        $pedidosList = collect($pedidos->items());
        $subtotalGeral = $pedidosList->sum(function ($p) {
            return (float) $p->total - (float) ($p->taxa_servico ?? 0) + (float) ($p->desconto ?? 0);
        });
        $taxaGeral = $pedidosList->sum('taxa_servico');
        $descontosGeral = $pedidosList->sum('desconto');

        return Inertia::render('Relatorios/Vendas', [
            'pedidos' => $pedidos,
            'filtros' => [
                'data_inicio' => $dataInicio,
                'data_fim' => $dataFim,
                'per_page' => $perPage,
            ],
            'totais' => [
                'subtotal' => $subtotalGeral,
                'faturamento' => $pedidosList->sum('total'),
                'taxa' => $taxaGeral,
                'descontos' => $descontosGeral,
                'pedidos' => $pedidos->total(),
                'ticket_medio' => $pedidos->total() > 0 ? $subtotalGeral / $pedidos->total() : 0,
            ],
        ]);
    }

    public function produtos(Request $request)
    {
        $dataInicio = $request->get('data_inicio', now()->startOfMonth()->format('Y-m-d'));
        $dataFim = $request->get('data_fim', now()->format('Y-m-d'));

        $itens = PedidoItem::whereHas('pedido', function ($query) use ($dataInicio, $dataFim) {
            $query->whereBetween('created_at', [
                Carbon::parse($dataInicio)->startOfDay(),
                Carbon::parse($dataFim)->endOfDay(),
            ])->whereIn('status', ['pago', 'finalizado']);
        })
            ->select(
                'item_id',
                DB::raw('SUM(quantidade) as quantidade_total'),
                DB::raw('SUM(quantidade * preco_unitario) as valor_total')
            )
            ->with('item')
            ->groupBy('item_id')
            ->orderByDesc('quantidade_total')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Relatorios/Produtos', [
            'itens' => $itens,
            'filtros' => [
                'data_inicio' => $dataInicio,
                'data_fim' => $dataFim,
            ],
        ]);
    }

    public function garcons(Request $request)
    {
        $dataInicio = $request->get('data_inicio', now()->startOfMonth()->format('Y-m-d'));
        $dataFim = $request->get('data_fim', now()->format('Y-m-d'));
        $comissaoFracao = ConfigHelper::comissaoGarcomFracao();

        $garcons = $this->garconsDaEmpresa()
            ->withCount(['atendimentos' => function ($query) use ($dataInicio, $dataFim) {
                $query->whereBetween('created_at', [
                    Carbon::parse($dataInicio)->startOfDay(),
                    Carbon::parse($dataFim)->endOfDay(),
                ])->whereNotNull('encerrado_em');
            }])
            ->get()
            ->map(function ($garcom) use ($dataInicio, $dataFim, $comissaoFracao) {
                $vendas = Pedido::where('garcom_id', $garcom->id)
                    ->whereBetween('created_at', [
                        Carbon::parse($dataInicio)->startOfDay(),
                        Carbon::parse($dataFim)->endOfDay(),
                    ])
                    ->whereIn('status', ['pago', 'finalizado'])
                    ->with(['mesa'])
                    ->orderBy('created_at', 'desc')
                    ->get();

                // Subtotal = total - taxa_servico + desconto
                $subtotalGeral = $vendas->sum(function ($pedido) {
                    $total = (float) $pedido->total;
                    $taxa = (float) ($pedido->taxa_servico ?? 0);
                    $desconto = (float) ($pedido->desconto ?? 0);
                    return $total - $taxa + $desconto;
                });

                return [
                    'id' => $garcom->id,
                    'nome' => $garcom->name,
                    'pedidos' => $vendas->count(),
                    'faturamento' => $subtotalGeral,
                    'comissao' => $subtotalGeral * $comissaoFracao,
                    'vendas' => $vendas->map(function ($v) {
                        return [
                            'id' => $v->id,
                            'mesa' => $v->mesa ? $v->mesa->numero_mesa : 'Balcão',
                            'total' => (float) $v->total,
                            'taxa_servico' => (float) ($v->taxa_servico ?? 0),
                            'desconto' => (float) ($v->desconto ?? 0),
                            'subtotal' => (float) $v->total - (float) ($v->taxa_servico ?? 0) + (float) ($v->desconto ?? 0),
                            'created_at' => $v->created_at->format('d/m/Y H:i'),
                        ];
                    }),
                ];
            })
            ->sortByDesc('faturamento')
            ->values();

        return Inertia::render('Relatorios/Garcons', [
            'garcons' => $garcons,
            'filtros' => [
                'data_inicio' => $dataInicio,
                'data_fim' => $dataFim,
            ],
            'totais' => [
                'faturamento' => $garcons->sum('faturamento'),
                'pedidos' => $garcons->sum('pedidos'),
                'comissao' => $garcons->sum('comissao'),
            ],
            'comissao_percentual' => ConfigHelper::comissaoGarcomPercentual(),
        ]);
    }

    public function vendasPdf(Request $request)
    {
        $dataInicio = $request->get('data_inicio', now()->startOfMonth()->format('Y-m-d'));
        $dataFim = $request->get('data_fim', now()->format('Y-m-d'));

        $pedidos = Pedido::whereBetween('created_at', [
            Carbon::parse($dataInicio)->startOfDay(),
            Carbon::parse($dataFim)->endOfDay(),
        ])
            ->whereIn('status', ['pago', 'finalizado'])
            ->with(['mesa', 'garcom'])
            ->orderBy('created_at', 'desc')
            ->get();

        $totalGeral = $pedidos->sum('total');
        $taxaGeral = $pedidos->sum('taxa_servico');

        $html = '<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Relatório de Vendas</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
        .header { text-align: center; margin-bottom: 20px; }
        .header h1 { font-size: 20px; margin-bottom: 5px; }
        .header p { font-size: 12px; color: #666; }
        .filters { background: #f5f5f5; padding: 10px; margin-bottom: 15px; border-radius: 4px; }
        .filters p { font-size: 12px; }
        .summary { display: flex; justify-content: space-between; margin-bottom: 20px; }
        .summary-item { background: #f9f9f9; padding: 10px; border-radius: 4px; text-align: center; flex: 1; margin: 0 5px; }
        .summary-item p { font-size: 10px; color: #666; }
        .summary-item strong { font-size: 14px; color: #333; }
        table { width: 100%; border-collapse: collapse; font-size: 10px; }
        th, td { border: 1px solid #ddd; padding: 6px; text-align: left; }
        th { background: #333; color: white; font-weight: bold; }
        tr:nth-child(even) { background: #f9f9f9; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        @media print {
            body { padding: 0; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Restaurante - Relatório de Vendas</h1>
        <p>Período: '.Carbon::parse($dataInicio)->format('d/m/Y').' a '.Carbon::parse($dataFim)->format('d/m/Y').'</p>
    </div>
    
    <div class="filters">
        <p><strong>Total de Pedidos:</strong> '.$pedidos->count().' | 
        <strong>Faturamento:</strong> R$ '.number_format($totalGeral, 2, ',', '.').' | 
        <strong>Taxa Serviço:</strong> R$ '.number_format($taxaGeral, 2, ',', '.').'</p>
    </div>

    <table>
        <thead>
            <tr>
                <th>Data</th>
                <th>Hora</th>
                <th>Mesa</th>
                <th>Garçom</th>
                <th>Status</th>
                <th class="text-right">Subtotal</th>
                <th class="text-right">Taxa</th>
                <th class="text-right">Total</th>
            </tr>
        </thead>
        <tbody>';

        foreach ($pedidos as $pedido) {
            $mesaNome = $pedido->mesa ? $pedido->mesa->numero_mesa : '-';
            $garcomNome = $pedido->garcom ? $pedido->garcom->name : '-';
            $data = Carbon::parse($pedido->created_at);
            $subtotal = $pedido->total - ($pedido->taxa_servico ?? 0);

            $html .= '
            <tr>
                <td>'.$data->format('d/m/Y').'</td>
                <td>'.$data->format('H:i').'</td>
                <td>'.$mesaNome.'</td>
                <td>'.$garcomNome.'</td>
                <td>'.$pedido->status.'</td>
                <td class="text-right">R$ '.number_format($subtotal, 2, ',', '.').'</td>
                <td class="text-right">R$ '.number_format($pedido->taxa_servico ?? 0, 2, ',', '.').'</td>
                <td class="text-right">R$ '.number_format($pedido->total, 2, ',', '.').'</td>
            </tr>';
        }

        $html .= '
        </tbody>
    </table>

    <div style="margin-top: 20px; text-align: center;">
        <button onclick="window.print()" class="no-print" style="padding: 10px 20px; background: #333; color: white; border: none; border-radius: 4px; cursor: pointer;">Imprimir</button>
        <button onclick="window.close()" class="no-print" style="padding: 10px 20px; background: #666; color: white; border: none; border-radius: 4px; cursor: pointer; margin-left: 10px;">Fechar</button>
    </div>
</body>
</html>';

        return response($html)->header('Content-Type', 'text/html');
    }

    public function produtosPdf(Request $request)
    {
        $dataInicio = $request->get('data_inicio', now()->startOfMonth()->format('Y-m-d'));
        $dataFim = $request->get('data_fim', now()->format('Y-m-d'));

        $itens = PedidoItem::whereHas('pedido', function ($query) use ($dataInicio, $dataFim) {
            $query->whereBetween('created_at', [
                Carbon::parse($dataInicio)->startOfDay(),
                Carbon::parse($dataFim)->endOfDay(),
            ])->whereIn('status', ['pago', 'finalizado']);
        })
            ->select(
                'item_id',
                DB::raw('SUM(quantidade) as quantidade_total'),
                DB::raw('SUM(quantidade * preco_unitario) as valor_total')
            )
            ->with('item')
            ->groupBy('item_id')
            ->orderByDesc('quantidade_total')
            ->get();

        $html = '<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Relatório de Produtos</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 20px; }
        .header { text-align: center; margin-bottom: 20px; }
        .header h1 { font-size: 20px; margin-bottom: 5px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #333; color: white; }
        .text-right { text-align: right; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Restaurante - Produtos Mais Vendidos</h1>
        <p>Período: '.Carbon::parse($dataInicio)->format('d/m/Y').' a '.Carbon::parse($dataFim)->format('d/m/Y').'</p>
    </div>
    <table>
        <thead>
            <tr>
                <th>Produto</th>
                <th class="text-right">Quantidade</th>
                <th class="text-right">Valor Total</th>
            </tr>
        </thead>
        <tbody>';

        foreach ($itens as $item) {
            $nome = $item->item ? $item->item->nome : 'Produto #'.$item->item_id;
            $html .= '
            <tr>
                <td>'.$nome.'</td>
                <td class="text-right">'.$item->quantidade_total.'</td>
                <td class="text-right">R$ '.number_format($item->valor_total, 2, ',', '.').'</td>
            </tr>';
        }

        $html .= '
        </tbody>
    </table>
    <div style="margin-top: 20px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 20px; background: #333; color: white; border: none; border-radius: 4px; cursor: pointer;">Imprimir</button>
        <button onclick="window.close()" style="padding: 10px 20px; background: #666; color: white; border: none; border-radius: 4px; cursor: pointer; margin-left: 10px;">Fechar</button>
    </div>
</body>
</html>';

        return response($html)->header('Content-Type', 'text/html');
    }

public function garconsPdf(Request $request)
    {
        $dataInicio = $request->get('data_inicio', now()->startOfMonth()->format('Y-m-d'));
        $dataFim = $request->get('data_fim', now()->format('Y-m-d'));
        $comissaoFracao = ConfigHelper::comissaoGarcomFracao();
        $comissaoPercentual = ConfigHelper::comissaoGarcomPercentual();

        $garcons = $this->garconsDaEmpresa()
            ->get()
            ->map(function ($garcom) use ($dataInicio, $dataFim, $comissaoFracao) {
                $vendas = Pedido::where('garcom_id', $garcom->id)
                    ->whereBetween('created_at', [
                        Carbon::parse($dataInicio)->startOfDay(),
                        Carbon::parse($dataFim)->endOfDay(),
                    ])
                    ->whereIn('status', ['pago', 'finalizado'])
                    ->get();

                // Subtotal = total - taxa_servico + desconto
                $subtotal = $vendas->sum(function ($p) {
                    return (float) $p->total - (float) ($p->taxa_servico ?? 0) + (float) ($p->desconto ?? 0);
                });

                return [
                    'nome' => $garcom->name,
                    'pedidos' => $vendas->count(),
                    'faturamento' => $subtotal,
                    'comissao' => $subtotal * $comissaoFracao,
                ];
            })
            ->sortByDesc('faturamento')
            ->values();

        $html = '<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Relatório de Garçons</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 20px; }
        .header { text-align: center; margin-bottom: 20px; }
        .header h1 { font-size: 20px; margin-bottom: 5px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #333; color: white; }
        .text-right { text-align: right; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Restaurante - Desempenho Garçons</h1>
        <p>Período: '.Carbon::parse($dataInicio)->format('d/m/Y').' a '.Carbon::parse($dataFim)->format('d/m/Y').'</p>
    </div>
    <table>
        <thead>
            <tr>
                <th>Garçom</th>
                <th class="text-right">Pedidos</th>
                <th class="text-right">Faturamento</th>
                <th class="text-right">Comissão ('.number_format($comissaoPercentual, 0).'%)</th>
            </tr>
        </thead>
        <tbody>';

        foreach ($garcons as $garcom) {
            $html .= '
            <tr>
                <td>'.$garcom['nome'].'</td>
                <td class="text-right">'.$garcom['pedidos'].'</td>
                <td class="text-right">R$ '.number_format($garcom['faturamento'], 2, ',', '.').'</td>
                <td class="text-right">R$ '.number_format($garcom['comissao'], 2, ',', '.').'</td>
            </tr>';
        }

        $html .= '
        </tbody>
    </table>
    <div style="margin-top: 20px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 20px; background: #333; color: white; border: none; border-radius: 4px; cursor: pointer;">Imprimir</button>
        <button onclick="window.close()" style="padding: 10px 20px; background: #666; color: white; border: none; border-radius: 4px; cursor: pointer; margin-left: 10px;">Fechar</button>
    </div>
    </body>
</html>';

        return response($html)->header('Content-Type', 'text/html');
    }

    public function cancelados(Request $request)
    {
        $dataInicio = $request->get('data_inicio', now()->startOfMonth()->format('Y-m-d'));
        $dataFim = $request->get('data_fim', now()->format('Y-m-d'));

        $pedidos = Pedido::where('status', 'cancelado')
            ->whereBetween('created_at', [
                Carbon::parse($dataInicio)->startOfDay(),
                Carbon::parse($dataFim)->endOfDay(),
            ])
            ->with(['mesa', 'garcom', 'itens.item'])
            ->orderBy('created_at', 'desc')
            ->paginate(20, ['*'], 'pedidos_page')
            ->withQueryString();

        $itensCancelados = PedidoItem::whereNotNull('cancelado_em')
            ->whereBetween('cancelado_em', [
                Carbon::parse($dataInicio)->startOfDay(),
                Carbon::parse($dataFim)->endOfDay(),
            ])
            ->with(['pedido.mesa', 'pedido.garcom', 'item', 'cancelador'])
            ->orderBy('cancelado_em', 'desc')
            ->paginate(20, ['*'], 'itens_page')
            ->withQueryString();

        $totalPedidosCancelados = Pedido::where('status', 'cancelado')
            ->whereBetween('created_at', [
                Carbon::parse($dataInicio)->startOfDay(),
                Carbon::parse($dataFim)->endOfDay(),
            ])->sum('total');

        $totalItensCancelados = PedidoItem::whereNotNull('cancelado_em')
             ->whereBetween('cancelado_em', [
                 Carbon::parse($dataInicio)->startOfDay(),
                 Carbon::parse($dataFim)->endOfDay(),
             ])->sum('valor_total');

        return Inertia::render('Relatorios/Cancelados', [
            'pedidos' => $pedidos,
            'itens_cancelados' => $itensCancelados,
            'filtros' => [
                'data_inicio' => $dataInicio,
                'data_fim' => $dataFim,
            ],
            'totais' => [
                'pedidos_qtd' => $pedidos->total(),
                'pedidos_valor' => $totalPedidosCancelados,
                'itens_qtd' => $itensCancelados->total(),
                'itens_valor' => $totalItensCancelados,
            ],
        ]);
    }

    public function canceladosPdf(Request $request)
    {
        $dataInicio = $request->get('data_inicio', now()->startOfMonth()->format('Y-m-d'));
        $dataFim = $request->get('data_fim', now()->format('Y-m-d'));

        $pedidos = Pedido::where('status', 'cancelado')
            ->whereBetween('created_at', [
                Carbon::parse($dataInicio)->startOfDay(),
                Carbon::parse($dataFim)->endOfDay(),
            ])
            ->with(['mesa', 'garcom'])
            ->orderBy('created_at', 'desc')
            ->get();

        $totalCancelado = $pedidos->sum('total');

        $html = '<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Relatório de Pedidos Cancelados</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 20px; }
        .header { text-align: center; margin-bottom: 20px; }
        .header h1 { font-size: 20px; margin-bottom: 5px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #dc2626; color: white; }
        .text-right { text-align: right; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Restaurante - Pedidos Cancelados</h1>
        <p>Período: '.Carbon::parse($dataInicio)->format('d/m/Y').' a '.Carbon::parse($dataFim)->format('d/m/Y').'</p>
    </div>
    <table>
        <thead>
            <tr>
                <th>Data/Hora</th>
                <th>Mesa</th>
                <th>Garçom</th>
                <th class="text-right">Valor</th>
            </tr>
        </thead>
        <tbody>';

        foreach ($pedidos as $pedido) {
            $mesaNome = $pedido->mesa ? $pedido->mesa->numero_mesa : '-';
            $garcomNome = $pedido->garcom ? $pedido->garcom->name : '-';
            $data = Carbon::parse($pedido->created_at);

            $html .= '
            <tr>
                <td>'.$data->format('d/m/Y H:i').'</td>
                <td>Mesa '.$mesaNome.'</td>
                <td>'.$garcomNome.'</td>
                <td class="text-right">R$ '.number_format($pedido->total, 2, ',', '.').'</td>
            </tr>';
        }

        $html .= '
        </tbody>
    </table>
    <div style="margin-top: 20px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 20px; background: #333; color: white; border: none; border-radius: 4px; cursor: pointer;">Imprimir</button>
        <button onclick="window.close()" style="padding: 10px 20px; background: #666; color: white; border: none; border-radius: 4px; cursor: pointer; margin-left: 10px;">Fechar</button>
    </div>
</body>
</html>';

        return response($html)->header('Content-Type', 'text/html');
    }
}
