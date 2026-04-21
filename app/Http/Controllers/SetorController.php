<?php

namespace App\Http\Controllers;

use App\Models\Setor;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SetorController extends Controller
{
    public function index()
    {
        $setores = Setor::orderBy('ordem')->get();

        return Inertia::render('Setores/Index', ['setores' => $setores]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:100|unique:setors,nome',
            'cor' => 'nullable|string|max:20',
            'icone' => 'nullable|string|max:50',
            'ordem' => 'nullable|integer|min:0',
        ]);

        Setor::create($validated);

        return redirect()->back()->with('success', 'Setor criado com sucesso!');
    }

    public function update(Request $request, Setor $setor)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:100|unique:setors,nome,'.$setor->id,
            'cor' => 'nullable|string|max:20',
            'icone' => 'nullable|string|max:50',
            'ativo' => 'nullable|boolean',
            'ordem' => 'nullable|integer|min:0',
        ]);

        $setor->update($validated);

        return redirect()->back()->with('success', 'Setor atualizado!');
    }

    public function destroy(Setor $setor)
    {
        $setor->delete();

        return redirect()->back()->with('success', 'Setor removido!');
    }
}
