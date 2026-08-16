<?php

namespace App\Http\Controllers;

use App\Models\Categoria;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CategoriaController extends Controller
{
    public function index()
    {
        $categorias = Categoria::orderBy('nome')->get();

        return Inertia::render('Cadastros/Categorias/Index', [
            'categorias' => $categorias,
        ]);
    }

    public function store(Request $request)
    {
        $empresaId = auth()->user()->empresa_id;

        $validated = $request->validate([
            'nome' => [
                'required',
                'string',
                'max:100',
                // Unico por empresa (escopo multi-tenant)
                Rule::unique('categorias', 'nome')->where(fn ($q) => $q->where('empresa_id', $empresaId)),
            ],
            'cor' => 'nullable|string|max:7',
        ], [
            'nome.unique' => 'Já existe uma categoria com esse nome na sua empresa.',
        ]);

        Categoria::create($validated);

        // Invalida cache do cardápio público
        CardapioQRController::forgetCache(auth()->user()->empresa_id);

        return redirect()->route('cadastros.categorias.index');
    }

    public function update(Request $request, Categoria $categoria)
    {
        $empresaId = auth()->user()->empresa_id;

        $validated = $request->validate([
            'nome' => [
                'required',
                'string',
                'max:100',
                Rule::unique('categorias', 'nome')
                    ->where(fn ($q) => $q->where('empresa_id', $empresaId))
                    ->ignore($categoria->id),
            ],
            'cor' => 'nullable|string|max:7',
        ], [
            'nome.unique' => 'Já existe uma categoria com esse nome na sua empresa.',
        ]);

        $categoria->update($validated);

        // Invalida cache do cardápio público
        CardapioQRController::forgetCache(auth()->user()->empresa_id);

        return redirect()->route('cadastros.categorias.index');
    }

    public function destroy(Categoria $categoria)
    {
        if ($categoria->itens()->count() > 0) {
            return redirect()->back()->with('error', 'Não é possível excluir categoria com produtos vinculados.');
        }

        $categoria->delete();

        // Invalida cache do cardápio público
        CardapioQRController::forgetCache(auth()->user()->empresa_id);

        return redirect()->route('cadastros.categorias.index');
    }
}
