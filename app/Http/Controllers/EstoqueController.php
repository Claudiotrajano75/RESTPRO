<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\CardapioItem;
use App\Models\EstoqueItem;
use App\Models\FichaTecnica;
use App\Models\MovimentacaoEstoque;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class EstoqueController extends Controller
{
    public function index()
    {
        $itens = EstoqueItem::orderBy('nome')->get();
        $produtos = CardapioItem::with('categoria')->orderBy('nome')->get();

        return inertia('Estoque/Index', [
            'empresa' => EmpresaHelper::getAll(),
            'itens' => $itens,
            'produtos' => $produtos,
        ]);
    }

    public function alertasEstoque()
    {
        $itensBaixoEstoque = EstoqueItem::whereColumn('quantidade_atual', '<=', 'quantidade_minima')
            ->orderBy('quantidade_atual', 'asc')
            ->get();

        return response()->json([
            'alertas' => $itensBaixoEstoque,
            'total' => $itensBaixoEstoque->count(),
        ]);
    }

    public function storeItem(Request $request)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'unidade_medida' => 'required|string|max:50',
            'quantidade_atual' => 'required|numeric|min:0',
            'quantidade_minima' => 'required|numeric|min:0',
            'custo_unitario' => 'nullable|numeric|min:0',
        ]);

        $item = EstoqueItem::create($validated);

        if ($validated['quantidade_atual'] > 0) {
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

    public function updateItem(Request $request, EstoqueItem $item)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'unidade_medida' => 'required|string|max:50',
            'quantidade_minima' => 'required|numeric|min:0',
            'custo_unitario' => 'nullable|numeric|min:0',
        ]);

        $item->update($validated);

        return redirect()->back()->with('success', 'Item atualizado!');
    }

    public function destroyItem(EstoqueItem $item)
    {
        $item->delete();

        return redirect()->back()->with('success', 'Item removido!');
    }

    public function adicionarEstoque(Request $request, EstoqueItem $item)
    {
        $validated = $request->validate([
            'quantidade' => 'required|numeric|min:0.001',
            'motivo' => 'nullable|string|max:255',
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

    public function baixarEstoque(Request $request, EstoqueItem $item)
    {
        $validated = $request->validate([
            'quantidade' => 'required|numeric|min:0.001',
            'motivo' => 'nullable|string|max:255',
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

    public function fichaTecnicaIndex()
    {
        $fichas = FichaTecnica::with(['produto', 'ingrediente'])
            ->get()
            ->groupBy('produto_id');

        $produtos = CardapioItem::with('categoria')->orderBy('nome')->get();
        $ingredientes = EstoqueItem::orderBy('nome')->get();

        return inertia('Estoque/FichaTecnica', [
            'fichas' => $fichas,
            'produtos' => $produtos,
            'ingredientes' => $ingredientes,
        ]);
    }

    public function storeFichaTecnica(Request $request)
    {
        $validated = $request->validate([
            'produto_id' => 'required|exists:cardapio_itens,id',
            'ingrediente_id' => 'required|exists:estoque_itens,id',
            'quantidade' => 'required|numeric|min:0.001',
        ]);

        $existing = FichaTecnica::where('produto_id', $validated['produto_id'])
            ->where('ingrediente_id', $validated['ingrediente_id'])
            ->first();

        if ($existing) {
            return redirect()->back()->with('error', 'Este ingrediente já está na ficha técnica deste produto!');
        }

        FichaTecnica::create($validated);

        return redirect()->back()->with('success', 'Ingrediente adicionado à ficha técnica!');
    }

    public function destroyFichaTecnica(FichaTecnica $ficha)
    {
        $ficha->delete();

        return redirect()->back()->with('success', 'Item removido da ficha técnica!');
    }

    public function calcularCustoProduto(CardapioItem $produto)
    {
        $fichas = FichaTecnica::where('produto_id', $produto->id)
            ->with('ingrediente')
            ->get();

        $custoTotal = 0;
        foreach ($fichas as $ficha) {
            $custoTotal += $ficha->quantidade * ($ficha->ingrediente->custo_unitario ?? 0);
        }

        return response()->json([
            'custo' => $custoTotal,
            'margem' => $produto->preco > 0 ? (($produto->preco - $custoTotal) / $produto->preco) * 100 : 0,
        ]);
    }

    public function movimentacoes()
    {
        $movimentacoes = MovimentacaoEstoque::with(['item', 'usuario'])
            ->orderBy('created_at', 'desc')
            ->limit(100)
            ->get();

        return inertia('Estoque/Movimentacoes', [
            'movimentacoes' => $movimentacoes,
        ]);
    }

    public function itensBaixoEstoque()
    {
        $itens = EstoqueItem::whereColumn('quantidade_atual', '<=', 'quantidade_minima')
            ->orderBy('quantidade_atual')
            ->get();

        return response()->json($itens);
    }
}
