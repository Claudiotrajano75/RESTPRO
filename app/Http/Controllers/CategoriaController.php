<?php

namespace App\Http\Controllers;

use App\Models\Categoria;
use Illuminate\Http\Request;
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
        $validated = $request->validate([
            'nome' => 'required|string|max:100|unique:categorias,nome',
            'cor' => 'nullable|string|max:7',
        ]);

        Categoria::create($validated);

        return redirect()->route('cadastros.categorias.index');
    }

    public function update(Request $request, Categoria $categoria)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:100|unique:categorias,nome,'.$categoria->id,
            'cor' => 'nullable|string|max:7',
        ]);

        $categoria->update($validated);

        return redirect()->route('cadastros.categorias.index');
    }

    public function destroy(Categoria $categoria)
    {
        if ($categoria->itens()->count() > 0) {
            return redirect()->back()->with('error', 'Não é possível excluir categoria com produtos vinculados.');
        }

        $categoria->delete();

        return redirect()->route('cadastros.categorias.index');
    }
}
