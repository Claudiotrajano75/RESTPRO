<?php

namespace App\Http\Controllers;

use App\Models\CardapioItem;
use App\Models\Categoria;
use App\Models\Setor;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class CardapioItemController extends Controller
{
    public function index()
    {
        $categorias = Categoria::orderBy('nome')->get();
        $setores = Setor::ativos()->orderBy('ordem')->get();
        $cardapio = CardapioItem::with('categoria')->orderBy('nome')->get();

        return Inertia::render('Cadastros/Produtos/Index', [
            'itens' => $cardapio,
            'categorias' => $categorias,
            'setores' => $setores,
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
            'setor' => 'nullable|in:cozinha,bar',
            'setor_impressao' => 'nullable|string|max:100',
            'imagem' => 'nullable|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'tipo' => 'nullable|in:normal,combo',
            'itens_combo' => 'nullable|array',
            'itens_combo.*' => 'exists:cardapio_itens,id',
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
            $validated['setor'] = 'cozinha';
        }

        if (empty($validated['tipo'])) {
            $validated['tipo'] = 'normal';
        }

        if ($request->tipo === 'combo' && $request->itens_combo) {
            $validated['itens_combo'] = json_encode($request->itens_combo);
        }

        CardapioItem::create($validated);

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
            'setor' => 'nullable|in:cozinha,bar',
            'setor_impressao' => 'nullable|string|max:100',
            'imagem' => 'nullable|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'tipo' => 'nullable|in:normal,combo',
            'itens_combo' => 'nullable|array',
            'itens_combo.*' => 'exists:cardapio_itens,id',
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

        if ($request->tipo === 'combo' && $request->itens_combo) {
            $validated['itens_combo'] = json_encode($request->itens_combo);
        } else {
            $validated['itens_combo'] = null;
        }

        $produto->update($validated);

        return redirect()->route('cadastros.produtos.index');
    }

    public function destroy(CardapioItem $produto)
    {
        if ($produto->imagem && file_exists(public_path($produto->imagem))) {
            unlink(public_path($produto->imagem));
        }

        $produto->delete();

        return redirect()->route('cadastros.produtos.index');
    }
}
