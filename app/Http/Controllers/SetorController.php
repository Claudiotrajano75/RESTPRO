<?php

namespace App\Http\Controllers;

use App\Models\Setor;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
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
        $empresaId = auth()->user()->empresa_id;

        $validated = $request->validate([
            'nome' => [
                'required',
                'string',
                'max:100',
                // Unico por empresa (escopo multi-tenant)
                Rule::unique('setors', 'nome')->where(fn ($q) => $q->where('empresa_id', $empresaId)),
            ],
            'cor'   => 'nullable|string|max:20',
            'icone' => 'nullable|string|max:50',
            'ordem' => 'nullable|integer|min:0',
        ], [
            'nome.unique' => 'Já existe um setor com esse nome na sua empresa.',
        ]);

        Setor::create($validated);

        return redirect()->back()->with('success', 'Setor criado com sucesso!');
    }

    public function update(Request $request, Setor $setor)
    {
        $empresaId = auth()->user()->empresa_id;

        $validated = $request->validate([
            'nome' => [
                'required',
                'string',
                'max:100',
                Rule::unique('setors', 'nome')
                    ->where(fn ($q) => $q->where('empresa_id', $empresaId))
                    ->ignore($setor->id),
            ],
            'cor'   => 'nullable|string|max:20',
            'icone' => 'nullable|string|max:50',
            'ativo' => 'nullable|boolean',
            'ordem' => 'nullable|integer|min:0',
        ], [
            'nome.unique' => 'Já existe um setor com esse nome na sua empresa.',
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
