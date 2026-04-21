<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\Caixa;
use App\Models\CaixaFechamento;
use App\Models\CaixaMovimento;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CaixaController extends Controller
{
    public function index()
    {
        return inertia('Caixa/Index', [
            'empresa' => EmpresaHelper::getAll(),
        ]);
    }

    public function abrir(Request $request)
    {
        if (Caixa::hasCaixaAberto()) {
            return response()->json([
                'sucesso' => false,
                'mensagem' => 'Já existe um caixa aberto. Feche-o antes de abrir outro.',
            ], 422);
        }

        $validated = $request->validate([
            'saldo_inicial' => 'required|numeric|min:0',
            'observacao' => 'nullable|string|max:500',
        ]);

        $caixa = Caixa::abrir(
            (float) $validated['saldo_inicial'],
            $validated['observacao'] ?? null,
            auth()->id()
        );

        return response()->json([
            'sucesso' => true,
            'caixa' => $caixa,
            'mensagem' => 'Caixa aberto com sucesso!',
        ]);
    }

    public function fechar(Request $request)
    {
        $caixa = Caixa::getDia();
        
        if (!$caixa || $caixa->status !== 'aberto') {
            return response()->json([
                'sucesso' => false,
                'mensagem' => 'Nenhum caixa aberto para fechar.',
            ], 422);
        }

        $validated = $request->validate([
            'saldo_contado' => 'required|numeric|min:0',
            'observacao' => 'nullable|string|max:500',
        ]);

        $resultado = $caixa->fechar(
            (float) $validated['saldo_contado'],
            $validated['observacao'] ?? null,
            auth()->id()
        );

        return response()->json([
            'sucesso' => true,
            'mensagem' => 'Caixa fechado com sucesso!',
            'resultado' => $resultado,
        ]);
    }

    public function movimento(Request $request)
    {
        $caixa = Caixa::getDia();
        
        if (!$caixa || $caixa->status !== 'aberto') {
            return response()->json([
                'sucesso' => false,
                'mensagem' => 'Nenhum caixa aberto.',
            ], 422);
        }

        $validated = $request->validate([
            'tipo' => 'required|in:suprimento,sangria,desconto,cancelamento,retirada,estorno',
            'valor' => 'required|numeric|min:0.01',
            'subtipo' => 'nullable|in:dinheiro,pix,cartao,voucher',
            'motivo' => 'nullable|string|max:500',
        ]);

        $caixa->registrarMovimento(
            $validated['tipo'],
            (float) $validated['valor'],
            $validated['subtipo'] ?? null,
            $validated['motivo'] ?? null,
            auth()->id()
        );

        return response()->json([
            'sucesso' => true,
            'mensagem' => 'Movimento registrado com sucesso!',
            'caixa' => $caixa->fresh(),
        ]);
    }

    public function registrarVenda(Request $request)
    {
        $caixa = Caixa::getDia();
        
        if (!$caixa || $caixa->status !== 'aberto') {
            return response()->json([
                'sucesso' => false,
                'mensagem' => 'Nenhum caixa aberto.',
            ], 422);
        }

        $validated = $request->validate([
            'forma_pagamento' => 'required|in:dinheiro,pix,cartao,voucher',
            'valor' => 'required|numeric|min:0.01',
        ]);

        $caixa->atualizarVendas($validated['forma_pagamento'], (float) $validated['valor']);

        return response()->json([
            'sucesso' => true,
            'caixa' => $caixa->fresh(),
        ]);
    }

    public function getMovimentos()
    {
        $caixa = Caixa::getDia();
        
        if (!$caixa) {
            return response()->json(['movimentos' => []]);
        }

        $movimentos = CaixaMovimento::with('usuario')
            ->where('caixa_id', $caixa->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['movimentos' => $movimentos]);
    }

    public function getCaixaAtual()
    {
        $caixa = Caixa::getDia();
        
        return response()->json([
            'caixa' => $caixa,
            'movimentos' => $caixa ? $caixa->movimentos()->with('usuario')->orderBy('created_at', 'desc')->get() : [],
        ]);
    }

    public function historico(Request $request)
    {
        $query = Caixa::with(['usuario', 'fechamento', 'fechamento.usuario'])
            ->orderBy('data', 'desc');

        if ($request->filled('data_inicio')) {
            $query->whereDate('data', '>=', $request->data_inicio);
        }

        if ($request->filled('data_fim')) {
            $query->whereDate('data', '<=', $request->data_fim);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $caixas = $query->paginate(15)->withQueryString();

        return inertia('Caixa/Historico', [
            'empresa' => EmpresaHelper::getAll(),
            'caixas' => $caixas,
            'filtros' => $request->only(['data_inicio', 'data_fim', 'status']),
        ]);
    }

    public function detalhes(Caixa $caixa)
    {
        $caixa->load(['movimentos.usuario', 'fechamento', 'fechamento.usuario', 'usuario']);

        return inertia('Caixa/Detalhes', [
            'empresa' => EmpresaHelper::getAll(),
            'caixa' => $caixa,
        ]);
    }
}