<?php

namespace App\Http\Controllers\Estoque;

use App\Helpers\EmpresaHelper;
use App\Http\Controllers\Controller;
use App\Models\CardapioItem;
use App\Models\EstoqueItem;
use App\Models\MovimentacaoEstoque;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class IngredientesController extends Controller
{
    public function index(Request $request)
    {
        $tipo = $request->input('tipo', 'todos');

        // Sempre retorna TODOS os itens — a filtragem por tipo é feita
        // 100% no frontend (client-side) para evitar race condition
        // quando o usuário alterna entre as abas.
        $itens = EstoqueItem::orderBy('nome')->get();
        $produtos = CardapioItem::with('categoria', 'estoqueItem')->orderBy('nome')->get();

        // Agrupar categorias de bebida para os filtros
        $categoriasDisponiveis = EstoqueItem::whereNotNull('categoria')
            ->distinct()
            ->pluck('categoria')
            ->filter()
            ->values();

        return inertia('Estoque/Index', [
            'empresa'              => EmpresaHelper::getAll(),
            'itens'                => $itens,
            'produtos'             => $produtos,
            'filtroTipo'           => $tipo,
            'categoriasDisponiveis' => $categoriasDisponiveis,
        ]);
    }

    public function alertas()
    {
        $itensBaixoEstoque = EstoqueItem::baixoEstoque()
            ->orderBy('quantidade_atual', 'asc')
            ->get();

        return response()->json([
            'alertas' => $itensBaixoEstoque,
            'total' => $itensBaixoEstoque->count(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nome'             => 'required|string|max:255',
            'tipo'             => ['required', Rule::in(array_keys(EstoqueItem::tipos()))],
            'categoria'        => 'nullable|string|max:100',
            'unidade_medida'   => 'required|string|max:50',
            'quantidade_atual' => 'required|numeric|min:0',
            'quantidade_minima'=> 'required|numeric|min:0',
            'custo_unitario'   => 'nullable|numeric|min:0',
        ]);

        $item = EstoqueItem::create($validated);

        if ((float) $validated['quantidade_atual'] > 0) {
            MovimentacaoEstoque::create([
                'estoque_item_id' => $item->id,
                'tipo' => 'entrada',
                'quantidade' => $validated['quantidade_atual'],
                'motivo' => 'Estoque inicial',
                'usuario_id' => Auth::id(),
            ]);
        }

        return redirect()->back()->with('success', 'Item adicionado ao estoque!');
    }

    public function update(Request $request, EstoqueItem $item)
    {
        $validated = $request->validate([
            'nome'             => 'required|string|max:255',
            'tipo'             => ['required', Rule::in(array_keys(EstoqueItem::tipos()))],
            'categoria'        => 'nullable|string|max:100',
            'unidade_medida'   => 'required|string|max:50',
            'quantidade_minima'=> 'required|numeric|min:0',
            'custo_unitario'   => 'nullable|numeric|min:0',
        ]);

        $item->update($validated);

        return redirect()->back()->with('success', 'Item atualizado!');
    }

    public function destroy(EstoqueItem $item)
    {
        $item->delete();

        return redirect()->back()->with('success', 'Item removido!');
    }

    public function adicionar(Request $request, EstoqueItem $item)
    {
        $validated = $request->validate([
            'quantidade' => 'required|numeric|min:0.001',
            'motivo'     => 'nullable|string|max:255',
        ]);

        $item->quantidade_atual += $validated['quantidade'];
        $item->save();

        MovimentacaoEstoque::create([
            'estoque_item_id' => $item->id,
            'tipo' => 'entrada',
            'quantidade' => $validated['quantidade'],
            'motivo' => $validated['motivo'] ?? 'Entrada manual',
            'usuario_id' => Auth::id(),
        ]);

        return redirect()->back()->with('success', 'Entrada registrada!');
    }

    public function baixar(Request $request, EstoqueItem $item)
    {
        $validated = $request->validate([
            'quantidade' => 'required|numeric|min:0.001',
            'motivo'     => 'nullable|string|max:255',
        ]);

        if ($validated['quantidade'] > $item->quantidade_atual) {
            return redirect()->back()->with('error', 'Quantidade maior que o estoque disponível!');
        }

        $item->quantidade_atual -= $validated['quantidade'];
        $item->save();

        MovimentacaoEstoque::create([
            'estoque_item_id' => $item->id,
            'tipo' => 'saida',
            'quantidade' => $validated['quantidade'],
            'motivo' => $validated['motivo'] ?? 'Baixa manual',
            'usuario_id' => Auth::id(),
        ]);

        return redirect()->back()->with('success', 'Baixa registrada!');
    }
}
