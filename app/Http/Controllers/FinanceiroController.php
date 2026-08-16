<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\ContaPagar;
use App\Models\Pagamento;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class FinanceiroController extends Controller
{
    // ─── Dashboard Financeiro ────────────────────────────────────────────────

    public function index(Request $request)
    {
        $mes = $request->get('mes', now()->month);
        $ano = $request->get('ano', now()->year);

        $inicio = Carbon::createFromDate($ano, $mes, 1)->startOfMonth();
        $fim    = Carbon::createFromDate($ano, $mes, 1)->endOfMonth();

        // ── Entradas (vendas do restaurante) ─────────────────────────────────
        $entradas = Pagamento::whereHas('pedido', function ($q) use ($inicio, $fim) {
            $q->whereBetween('created_at', [$inicio, $fim])
              ->whereIn('status', ['pago', 'finalizado']);
        })->sum('valor');

        // ── Saídas (contas pagas no período) ─────────────────────────────────
        $saidas = ContaPagar::whereBetween('pago_em', [$inicio->toDateString(), $fim->toDateString()])
            ->sum('valor');

        // ── Contas vencidas ───────────────────────────────────────────────────
        $contasVencidas = ContaPagar::vencidas()->count();

        // ── A vencer em 7 dias ────────────────────────────────────────────────
        $aVencer7dias = ContaPagar::whereNull('pago_em')
            ->whereBetween('vencimento', [now()->toDateString(), now()->addDays(7)->toDateString()])
            ->get();

        // ── Resumo por categoria (despesas do mês) ────────────────────────────
        $despesasPorCategoria = ContaPagar::whereMonth('vencimento', $mes)
            ->whereYear('vencimento', $ano)
            ->select('categoria', DB::raw('SUM(valor) as total'), DB::raw('COUNT(*) as quantidade'))
            ->groupBy('categoria')
            ->get()
            ->map(fn($item) => [
                'categoria' => $item->categoria,
                'nome'      => (new ContaPagar(['categoria' => $item->categoria]))->categoria_nome,
                'total'     => (float) $item->total,
                'quantidade'=> (int) $item->quantidade,
            ]);

        // ── Evolução mensal (últimos 6 meses) ─────────────────────────────────
        $evolucao = collect();
        for ($i = 5; $i >= 0; $i--) {
            $data = now()->subMonths($i);
            $mRef = $data->month;
            $aRef = $data->year;
            $inicioRef = Carbon::createFromDate($aRef, $mRef, 1)->startOfMonth();
            $fimRef    = Carbon::createFromDate($aRef, $mRef, 1)->endOfMonth();

            $entrada = Pagamento::whereHas('pedido', function ($q) use ($inicioRef, $fimRef) {
                $q->whereBetween('created_at', [$inicioRef, $fimRef])
                  ->whereIn('status', ['pago', 'finalizado']);
            })->sum('valor');

            $saida = ContaPagar::whereBetween('pago_em', [$inicioRef->toDateString(), $fimRef->toDateString()])
                ->sum('valor');

            $evolucao->push([
                'mes'     => $data->format('M/y'),
                'entrada' => (float) $entrada,
                'saida'   => (float) $saida,
                'lucro'   => (float) ($entrada - $saida),
            ]);
        }

        $mesesDisponiveis = [
            1 => 'Janeiro', 2 => 'Fevereiro', 3 => 'Março',    4 => 'Abril',
            5 => 'Maio',    6 => 'Junho',     7 => 'Julho',    8 => 'Agosto',
            9 => 'Setembro',10 => 'Outubro',  11 => 'Novembro',12 => 'Dezembro',
        ];

        return Inertia::render('Financeiro/Index', [
            'empresa'              => EmpresaHelper::getAll(),
            'resumo'               => [
                'entradas'         => (float) $entradas,
                'saidas'           => (float) $saidas,
                'lucro'            => (float) ($entradas - $saidas),
                'contas_vencidas'  => $contasVencidas,
            ],
            'aVencer7dias'         => $aVencer7dias->map(fn($c) => [
                'id'          => $c->id,
                'descricao'   => $c->descricao,
                'valor'       => (float) $c->valor,
                'vencimento'  => $c->vencimento->format('d/m/Y'),
                'categoria'   => $c->categoria_nome,
            ]),
            'despesasPorCategoria' => $despesasPorCategoria,
            'evolucao'             => $evolucao,
            'mesSelecionado'       => (int) $mes,
            'anoSelecionado'       => (int) $ano,
            'mesesDisponiveis'     => $mesesDisponiveis,
        ]);
    }

    // ─── Contas a Pagar — Lista ───────────────────────────────────────────────

    public function contasPagar(Request $request)
    {
        $status   = $request->get('status', 'todos');
        $mes      = $request->get('mes');
        $ano      = $request->get('ano', now()->year);
        $categoria= $request->get('categoria');

        $query = ContaPagar::query()->orderBy('vencimento', 'asc');

        if ($status === 'pendente') {
            $query->pendentes();
        } elseif ($status === 'vencido') {
            $query->vencidas();
        } elseif ($status === 'pago') {
            $query->pagas();
        }

        if ($mes) {
            $query->whereMonth('vencimento', $mes)->whereYear('vencimento', $ano);
        } elseif ($ano) {
            $query->whereYear('vencimento', $ano);
        }

        if ($categoria) {
            $query->where('categoria', $categoria);
        }

        $contas = $query->paginate(20)->withQueryString();

        // Totais do filtro atual (sem paginação)
        $queryTotais = ContaPagar::query();
        if ($status === 'pendente') $queryTotais->pendentes();
        elseif ($status === 'vencido') $queryTotais->vencidas();
        elseif ($status === 'pago') $queryTotais->pagas();
        if ($mes) $queryTotais->whereMonth('vencimento', $mes)->whereYear('vencimento', $ano);
        if ($categoria) $queryTotais->where('categoria', $categoria);

        $totais = [
            'total'    => (float) $queryTotais->sum('valor'),
            'pendente' => (float) ContaPagar::pendentes()->sum('valor'),
            'vencido'  => (float) ContaPagar::vencidas()->sum('valor'),
            'pago_mes' => (float) ContaPagar::pagas()->whereMonth('pago_em', now()->month)->sum('valor'),
        ];

        $meses = [
            1 => 'Jan', 2 => 'Fev', 3 => 'Mar', 4 => 'Abr',
            5 => 'Mai', 6 => 'Jun', 7 => 'Jul', 8 => 'Ago',
            9 => 'Set', 10 => 'Out', 11 => 'Nov', 12 => 'Dez',
        ];

        return Inertia::render('Financeiro/ContasPagar', [
            'empresa'    => EmpresaHelper::getAll(),
            'contas'     => $contas->through(fn($c) => [
                'id'           => $c->id,
                'descricao'    => $c->descricao,
                'categoria'    => $c->categoria,
                'categoria_nome'=> $c->categoria_nome,
                'valor'        => (float) $c->valor,
                'vencimento'   => $c->vencimento->format('Y-m-d'),
                'vencimento_br'=> $c->vencimento->format('d/m/Y'),
                'pago_em'      => $c->pago_em?->format('Y-m-d'),
                'pago_em_br'   => $c->pago_em?->format('d/m/Y'),
                'forma_pagamento'     => $c->forma_pagamento,
                'forma_pagamento_nome'=> $c->forma_pagamento_nome,
                'recorrente'   => $c->recorrente,
                'observacoes'  => $c->observacoes,
                'status'       => $c->status,
            ]),
            'totais'     => $totais,
            'filtros'    => [
                'status'    => $status,
                'mes'       => $mes ? (int) $mes : null,
                'ano'       => (int) $ano,
                'categoria' => $categoria,
            ],
            'meses'      => $meses,
            'anos'       => range(now()->year, now()->year - 3),
        ]);
    }

    // ─── Contas a Pagar — CRUD ────────────────────────────────────────────────

    public function storeContaPagar(Request $request)
    {
        $data = $request->validate([
            'descricao'       => 'required|string|max:255',
            'categoria'       => 'required|in:fixo,variavel,pessoal,impostos,fornecedor,manutencao,marketing,outros',
            'valor'           => 'required|numeric|min:0.01',
            'vencimento'      => 'required|date',
            'recorrente'      => 'boolean',
            'observacoes'     => 'nullable|string|max:500',
        ]);

        $data['created_by'] = auth()->id();

        ContaPagar::create($data);

        return back()->with('success', 'Conta cadastrada com sucesso!');
    }

    public function updateContaPagar(Request $request, ContaPagar $conta)
    {
        $data = $request->validate([
            'descricao'   => 'required|string|max:255',
            'categoria'   => 'required|in:fixo,variavel,pessoal,impostos,fornecedor,manutencao,marketing,outros',
            'valor'       => 'required|numeric|min:0.01',
            'vencimento'  => 'required|date',
            'recorrente'  => 'boolean',
            'observacoes' => 'nullable|string|max:500',
        ]);

        $conta->update($data);

        return back()->with('success', 'Conta atualizada com sucesso!');
    }

    public function pagarConta(Request $request, ContaPagar $conta)
    {
        $data = $request->validate([
            'pago_em'         => 'required|date',
            'forma_pagamento' => 'required|in:dinheiro,pix,cartao_credito,cartao_debito,transferencia,boleto,outros',
        ]);

        $conta->update([
            'pago_em'         => $data['pago_em'],
            'forma_pagamento' => $data['forma_pagamento'],
        ]);

        // Se for recorrente, cria próximo mês automaticamente
        if ($conta->recorrente) {
            ContaPagar::create([
                'empresa_id'  => $conta->empresa_id,
                'descricao'   => $conta->descricao,
                'categoria'   => $conta->categoria,
                'valor'       => $conta->valor,
                'vencimento'  => $conta->vencimento->addMonth()->toDateString(),
                'recorrente'  => true,
                'observacoes' => $conta->observacoes,
                'created_by'  => auth()->id(),
            ]);
        }

        return back()->with('success', 'Conta marcada como paga!');
    }

    public function destroyContaPagar(ContaPagar $conta)
    {
        $conta->delete();

        return back()->with('success', 'Conta excluída.');
    }

    // ─── Fluxo de Caixa ──────────────────────────────────────────────────────

    public function fluxoCaixa(Request $request)
    {
        $mes = $request->get('mes', now()->month);
        $ano = $request->get('ano', now()->year);

        $inicio = Carbon::createFromDate($ano, $mes, 1)->startOfMonth();
        $fim    = Carbon::createFromDate($ano, $mes, 1)->endOfMonth();

        // Entradas por dia (vendas)
        $entradasPorDia = Pagamento::whereHas('pedido', function ($q) use ($inicio, $fim) {
            $q->whereBetween('created_at', [$inicio, $fim])
              ->whereIn('status', ['pago', 'finalizado']);
        })
        ->selectRaw('DATE(created_at) as data, SUM(valor) as total')
        ->groupBy(DB::raw('DATE(created_at)'))
        ->pluck('total', 'data');

        // Saídas por dia (contas pagas)
        $saidasPorDia = ContaPagar::whereBetween('pago_em', [$inicio->toDateString(), $fim->toDateString()])
            ->selectRaw('pago_em as data, SUM(valor) as total')
            ->groupBy('pago_em')
            ->pluck('total', 'data');

        // Monta linha do tempo dia a dia
        $dias = [];
        $saldoAcumulado = 0;
        $periodo = Carbon::parse($inicio)->daysUntil($fim);

        foreach ($periodo as $dia) {
            $dataStr  = $dia->toDateString();
            $entrada  = (float) ($entradasPorDia[$dataStr] ?? 0);
            $saida    = (float) ($saidasPorDia[$dataStr] ?? 0);
            $saldoAcumulado += ($entrada - $saida);

            $dias[] = [
                'data'            => $dia->format('d/m'),
                'data_completa'   => $dataStr,
                'entrada'         => $entrada,
                'saida'           => $saida,
                'saldo_dia'       => $entrada - $saida,
                'saldo_acumulado' => $saldoAcumulado,
            ];
        }

        $totalEntradas = array_sum(array_column($dias, 'entrada'));
        $totalSaidas   = array_sum(array_column($dias, 'saida'));

        $mesesDisponiveis = [
            1 => 'Janeiro', 2 => 'Fevereiro', 3 => 'Março',    4 => 'Abril',
            5 => 'Maio',    6 => 'Junho',     7 => 'Julho',    8 => 'Agosto',
            9 => 'Setembro',10 => 'Outubro',  11 => 'Novembro',12 => 'Dezembro',
        ];

        return Inertia::render('Financeiro/FluxoCaixa', [
            'empresa'          => EmpresaHelper::getAll(),
            'dias'             => $dias,
            'totais'           => [
                'entradas' => $totalEntradas,
                'saidas'   => $totalSaidas,
                'saldo'    => $totalEntradas - $totalSaidas,
            ],
            'mesSelecionado'   => (int) $mes,
            'anoSelecionado'   => (int) $ano,
            'mesesDisponiveis' => $mesesDisponiveis,
            'anos'             => range(now()->year, now()->year - 3),
        ]);
    }
}
