<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Plano;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class PlanoController extends Controller
{
    public function index()
    {
        $planos = Plano::orderBy('ordem')->get();

        return Inertia::render('SuperAdmin/Planos/Index', [
            'planos' => $planos,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:planos',
            'descricao' => 'nullable|string',
            'preco_mensal' => 'required|numeric|min:0',
            'preco_anual' => 'required|numeric|min:0',
            'limite_mesas' => 'nullable|integer|min:0',
            'limite_usuarios' => 'nullable|integer|min:0',
            'limite_produtos' => 'nullable|integer|min:0',
            'recursos' => 'nullable|array',
            'ativo' => 'boolean',
            'ordem' => 'nullable|integer',
        ]);

        $slug = $validated['slug'] ?? Str::slug($validated['nome']);

        Plano::create([
            'nome' => $validated['nome'],
            'slug' => $slug,
            'descricao' => $validated['descricao'] ?? null,
            'preco_mensal' => $validated['preco_mensal'],
            'preco_anual' => $validated['preco_anual'],
            'limite_mesas' => $validated['limite_mesas'] ?? null,
            'limite_usuarios' => $validated['limite_usuarios'] ?? null,
            'limite_produtos' => $validated['limite_produtos'] ?? null,
            'recursos' => $validated['recursos'] ?? [],
            'ativo' => $validated['ativo'] ?? true,
            'ordem' => $validated['ordem'] ?? 0,
        ]);

        return redirect()->route('planos.index')
            ->with('success', 'Plano criado com sucesso!');
    }

    public function update(Request $request, Plano $plano)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:planos,slug,' . $plano->id,
            'descricao' => 'nullable|string',
            'preco_mensal' => 'required|numeric|min:0',
            'preco_anual' => 'required|numeric|min:0',
            'limite_mesas' => 'nullable|integer|min:0',
            'limite_usuarios' => 'nullable|integer|min:0',
            'limite_produtos' => 'nullable|integer|min:0',
            'recursos' => 'nullable|array',
            'ativo' => 'boolean',
            'ordem' => 'nullable|integer',
        ]);

        $plano->update($validated);

        return redirect()->route('planos.index')
            ->with('success', 'Plano atualizado com sucesso!');
    }

    public function destroy(Plano $plano)
    {
        $plano->delete();

        return redirect()->route('planos.index')
            ->with('success', 'Plano removido com sucesso!');
    }
}
