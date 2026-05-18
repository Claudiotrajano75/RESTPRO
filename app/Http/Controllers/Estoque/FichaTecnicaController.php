<?php

namespace App\Http\Controllers\Estoque;

use App\Http\Controllers\Controller;
use App\Models\CardapioItem;
use App\Models\EstoqueItem;
use App\Models\FichaTecnica;
use Illuminate\Http\Request;

class FichaTecnicaController extends Controller
{
    public function index()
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

    public function store(Request $request)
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

    public function destroy(FichaTecnica $ficha)
    {
        $ficha->delete();

        return redirect()->back()->with('success', 'Item removido da ficha técnica!');
    }

    public function calcularCusto(CardapioItem $produto)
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
}
