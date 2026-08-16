<?php

namespace App\Http\Controllers;

use App\Models\CardapioItem;
use App\Models\Categoria;
use App\Models\EstoqueItem;
use App\Models\Setor;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class CardapioItemController extends Controller
{
    /**
     * Gera o próximo código numérico disponível para uma empresa.
     * Formato: somente números, baseado no maior código existente + 1.
     */
    private function gerarProximoCodigo(int $empresaId): string
    {
        // Busca o maior código numérico já usado nesta empresa
        $ultimo = CardapioItem::where('empresa_id', $empresaId)
            ->whereNotNull('codigo')
            ->where('codigo', '!=', '')
            ->pluck('codigo')
            ->map(fn ($c) => (int) preg_replace('/[^0-9]/', '', $c))
            ->max() ?? 0;

        // Garante que começa de um número razoável
        $proximo = max($ultimo + 1, $empresaId * 1000 + 1);

        // Garante unicidade (caso raro de concorrência)
        while (CardapioItem::where('codigo', (string) $proximo)->exists()) {
            $proximo++;
        }

        return (string) $proximo;
    }

    public function index()
    {
        $categorias = Categoria::orderBy('nome')->get();
        $setores = Setor::ativos()->orderBy('ordem')->get();
        $cardapio = CardapioItem::with('categoria', 'estoqueItem')->orderBy('nome')->get();

        // Itens de estoque para vincular (bebidas e produtos acabados)
        $estoqueItens = EstoqueItem::whereIn('tipo', ['bebida', 'produto_acabado'])
            ->orderBy('nome')
            ->get(['id', 'nome', 'tipo', 'quantidade_atual', 'unidade_medida']);

        return Inertia::render('Cadastros/Produtos/Index', [
            'itens' => $cardapio,
            'categorias' => $categorias,
            'setores' => $setores,
            'estoqueItens' => $estoqueItens,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'descricao' => 'nullable|string|max:500',
            'preco' => 'required|numeric|min:0.01',
            'custo' => 'nullable|numeric|min:0',
            'categoria' => 'required|string|max:100',
            'setor' => 'nullable|string|max:100',
            'imagem' => 'nullable|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'tipo'         => 'nullable|in:normal,combo',
            'itens_combo'  => 'nullable|array',
            'itens_combo.*' => 'exists:cardapio_itens,id',
            'codigo'       => 'nullable|string|max:50',
            'visivel_cardapio' => 'nullable|boolean',
            'estoque_item_id' => 'nullable|exists:estoque_itens,id',
        ]);

        if ($request->tipo === 'combo' && empty($request->itens_combo)) {
            return back()->with('error', 'Para criar um combo, selecione pelo menos 1 item.');
        }

        if ($request->hasFile('imagem')) {
            $file = $request->file('imagem');
            $filename = Str::slug($request->nome).'-'.time().'.'.$file->getClientOriginalExtension();
            $file->move(public_path('images/produtos'), $filename);
            $validated['imagem'] = 'images/produtos/'.$filename;
        } else {
            unset($validated['imagem']);
        }

        if (empty($validated['setor'])) {
            $validated['setor'] = 'Cozinha';
        }

        if (empty($validated['tipo'])) {
            $validated['tipo'] = 'normal';
        }

        // Auto-gera código numérico se não informado
        if (empty($validated['codigo'])) {
            $validated['codigo'] = $this->gerarProximoCodigo(auth()->user()->empresa_id);
        }

        if ($request->tipo === 'combo' && $request->itens_combo) {
            $validated['itens_combo'] = json_encode($request->itens_combo);
        }

        CardapioItem::create($validated);

        // Invalida cache do cardápio público
        CardapioQRController::forgetCache(auth()->user()->empresa_id);

        return redirect()->route('cadastros.produtos.index');
    }

    public function update(Request $request, CardapioItem $produto)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'descricao' => 'nullable|string|max:500',
            'preco' => 'required|numeric|min:0.01',
            'custo' => 'nullable|numeric|min:0',
            'categoria' => 'required|string|max:100',
            'setor' => 'nullable|string|max:100',
            'imagem' => 'nullable|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'tipo'         => 'nullable|in:normal,combo',
            'itens_combo'  => 'nullable|array',
            'itens_combo.*' => 'exists:cardapio_itens,id',
            'codigo'       => 'nullable|string|max:50',
            'visivel_cardapio' => 'nullable|boolean',
            'estoque_item_id' => 'nullable|exists:estoque_itens,id',
        ]);

        if ($request->hasFile('imagem')) {
            if ($produto->imagem && file_exists(public_path($produto->imagem))) {
                unlink(public_path($produto->imagem));
            }

            $file = $request->file('imagem');
            $filename = Str::slug($request->nome).'-'.time().'.'.$file->getClientOriginalExtension();
            $file->move(public_path('images/produtos'), $filename);
            $validated['imagem'] = 'images/produtos/'.$filename;
        } else {
            unset($validated['imagem']);
        }

        if (empty($validated['tipo'])) {
            $validated['tipo'] = 'normal';
        }

        // Auto-gera código numérico se não informado
        if (empty($validated['codigo'])) {
            $validated['codigo'] = $this->gerarProximoCodigo(auth()->user()->empresa_id);
        }

        if ($request->tipo === 'combo' && $request->itens_combo) {
            $validated['itens_combo'] = json_encode($request->itens_combo);
        } else {
            $validated['itens_combo'] = null;
        }

        $produto->update($validated);

        // Invalida cache do cardápio público
        CardapioQRController::forgetCache(auth()->user()->empresa_id);

        return redirect()->route('cadastros.produtos.index');
    }

    public function destroy(CardapioItem $produto)
    {
        if ($produto->imagem && file_exists(public_path($produto->imagem))) {
            unlink(public_path($produto->imagem));
        }

        $produto->delete();

        // Invalida cache do cardápio público
        CardapioQRController::forgetCache(auth()->user()->empresa_id);

        return redirect()->route('cadastros.produtos.index');
    }
}
