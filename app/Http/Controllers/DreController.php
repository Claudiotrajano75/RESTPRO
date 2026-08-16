<?php

namespace App\Http\Controllers;

use App\Helpers\ConfigHelper;
use App\Helpers\EmpresaHelper;
use App\Models\ContaPagar;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DreController extends Controller
{
    public function index(Request $request)
    {
        $ano = $request->get('ano', now()->year);
        $mes = $request->get('mes');

        $dataInicio = Carbon::createFromDate($ano, $mes ?? 1, 1)->startOfMonth();
        $dataFim = $mes
            ? Carbon::createFromDate($ano, $mes, 1)->endOfMonth()
            : Carbon::createFromDate($ano, 12, 31)->endOfMonth();

        $pedidosPagos = Pedido::whereIn('status', ['pago', 'finalizado'])
            ->whereBetween('created_at', [$dataInicio, $dataFim]);

        $faturamentoBruto = $pedidosPagos->sum('total');
        $taxaServicoTotal = $pedidosPagos->sum('taxa_servico');
        $quantidadePedidos = $pedidosPagos->count();
        $ticketMedio = $quantidadePedidos > 0 ? $faturamentoBruto / $quantidadePedidos : 0;

        $custoProdutos = PedidoItem::whereHas('pedido', function ($q) use ($dataInicio, $dataFim) {
            $q->whereIn('status', ['pago', 'finalizado'])
                ->whereBetween('created_at', [$dataInicio, $dataFim]);
        })
            ->join('cardapio_itens', 'pedido_itens.item_id', '=', 'cardapio_itens.id')
            ->selectRaw('SUM(pedido_itens.quantidade * COALESCE(cardapio_itens.custo, 0)) as custo_total')
            ->value('custo_total') ?? 0;

        $comissaoGarcons = $faturamentoBruto * ConfigHelper::comissaoGarcomFracao();

        // Despesas operacionais reais (contas pagas no período)
        $despesasOperacionais = ContaPagar::pagas()
            ->whereBetween('pago_em', [$dataInicio->toDateString(), $dataFim->toDateString()])
            ->sum('valor');

        // Despesas por categoria para o gráfico
        $despesasPorCategoria = ContaPagar::pagas()
            ->whereBetween('pago_em', [$dataInicio->toDateString(), $dataFim->toDateString()])
            ->select('categoria', DB::raw('SUM(valor) as total'))
            ->groupBy('categoria')
            ->get()
            ->map(fn($item) => [
                'categoria' => $item->categoria,
                'total'     => (float) $item->total,
            ]);

        $lucroBruto   = $faturamentoBruto - $custoProdutos;
        $lucroLiquido = $lucroBruto - $despesasOperacionais - $comissaoGarcons;

        $vendasPorDia = $this->getVendasPorDia($dataInicio, $dataFim);
        $vendasPorMes = $this->getVendasPorMes($ano);
        $custosPorMes = $this->getCustosPorMes($ano);
        $lucroPorMes  = $this->getLucroPorMes($ano);

        $anosDisponiveis = range(now()->year, now()->year - 5);
        $mesesDisponiveis = [
            1 => 'Janeiro', 2 => 'Fevereiro', 3 => 'Março', 4 => 'Abril',
            5 => 'Maio', 6 => 'Junho', 7 => 'Julho', 8 => 'Agosto',
            9 => 'Setembro', 10 => 'Outubro', 11 => 'Novembro', 12 => 'Dezembro',
        ];

        return inertia('Dre/Index', [
            'empresa' => EmpresaHelper::getAll(),
            'dre' => [
                'faturamento_bruto'       => (float) $faturamentoBruto,
                'taxa_servico'            => (float) $taxaServicoTotal,
                'custo_produtos'          => (float) $custoProdutos,
                'comissao_garcons'        => (float) $comissaoGarcons,
                'despesas_operacionais'   => (float) $despesasOperacionais,
                'lucro_bruto'             => (float) $lucroBruto,
                'lucro_liquido'           => (float) $lucroLiquido,
                'quantidade_pedidos'      => (int) $quantidadePedidos,
                'ticket_medio'            => (float) $ticketMedio,
                'margem_lucro'            => $faturamentoBruto > 0 ? ($lucroLiquido / $faturamentoBruto) * 100 : 0,
                'comissao_percentual'     => ConfigHelper::comissaoGarcomPercentual(),
                'despesas_por_categoria'  => $despesasPorCategoria,
            ],
            'vendasPorDia'     => $vendasPorDia,
            'vendasPorMes'     => $vendasPorMes,
            'custosPorMes'     => $custosPorMes,
            'lucroPorMes'      => $lucroPorMes,
            'anoSelecionado'   => (int) $ano,
            'mesSelecionado'   => $mes ? (int) $mes : null,
            'anosDisponiveis'  => $anosDisponiveis,
            'mesesDisponiveis' => $mesesDisponiveis,
        ]);
    }

    private function getVendasPorDia($dataInicio, $dataFim)
    {
        return Pedido::whereIn('status', ['pago', 'finalizado'])
            ->whereBetween('created_at', [$dataInicio, $dataFim])
            ->select(
                DB::raw('DATE(created_at) as data'),
                DB::raw("DATE_FORMAT(created_at, '%d/%m') as dia"),
                DB::raw('SUM(total) as valor')
            )
            ->groupBy(DB::raw('DATE(created_at)'), DB::raw("DATE_FORMAT(created_at, '%d/%m')"))
            ->orderBy('data')
            ->get()
            ->map(fn ($item) => [
                'dia' => $item->dia,
                'valor' => (float) $item->valor,
            ]);
    }

    private function getVendasPorMes($ano)
    {
        $vendas = Pedido::whereIn('status', ['pago', 'finalizado'])
            ->whereYear('created_at', $ano)
            ->select(
                DB::raw('MONTH(created_at) as mes'),
                DB::raw('SUM(total) as valor')
            )
            ->groupBy(DB::raw('MONTH(created_at)'))
            ->orderBy('mes')
            ->get();

        $resultado = [];
        for ($i = 1; $i <= 12; $i++) {
            $venda = $vendas->firstWhere('mes', $i);
            $resultado[] = [
                'mes' => $i,
                'nome' => $this->getNomeMes($i),
                'valor' => $venda ? (float) $venda->valor : 0,
            ];
        }

        return $resultado;
    }

    private function getCustosPorMes($ano)
    {
        $custos = PedidoItem::whereHas('pedido', function ($q) use ($ano) {
            $q->whereIn('status', ['pago', 'finalizado'])
                ->whereYear('pedido_itens.created_at', $ano);
        })
            ->join('cardapio_itens', 'pedido_itens.item_id', '=', 'cardapio_itens.id')
            ->join('pedidos', 'pedido_itens.pedido_id', '=', 'pedidos.id')
            ->whereYear('pedido_itens.created_at', $ano)
            ->select(
                DB::raw('MONTH(pedido_itens.created_at) as mes'),
                DB::raw('SUM(pedido_itens.quantidade * COALESCE(cardapio_itens.custo, 0)) as custo')
            )
            ->groupBy(DB::raw('MONTH(pedido_itens.created_at)'))
            ->orderBy('mes')
            ->get();

        $resultado = [];
        for ($i = 1; $i <= 12; $i++) {
            $custo = $custos->firstWhere('mes', $i);
            $resultado[] = [
                'mes' => $i,
                'nome' => $this->getNomeMes($i),
                'valor' => $custo ? (float) $custo->custo : 0,
            ];
        }

        return $resultado;
    }

    private function getLucroPorMes($ano)
    {
        $vendas = $this->getVendasPorMes($ano);
        $custos = $this->getCustosPorMes($ano);

        return array_map(function ($venda, $custo) {
            return [
                'mes' => $venda['mes'],
                'nome' => $venda['nome'],
                'valor' => $venda['valor'] - $custo['valor'],
            ];
        }, $vendas, $custos);
    }

    private function getNomeMes($mes)
    {
        $nomes = ['', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

        return $nomes[$mes] ?? '';
    }
}
