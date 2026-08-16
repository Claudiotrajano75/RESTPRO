<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Empresa;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class EmpresaController extends Controller
{
    public function index(Request $request)
    {
        $query = Empresa::with(['assinatura.plano', 'usuarios'])
            ->orderBy('created_at', 'desc');

        if ($request->filled('busca')) {
            $busca = $request->busca;
            $query->where(function ($q) use ($busca) {
                $q->where('nome', 'like', "%{$busca}%")
                  ->orWhere('email', 'like', "%{$busca}%")
                  ->orWhere('cnpj', 'like', "%{$busca}%");
            });
        }

        if ($request->filled('status') && $request->status !== 'todos') {
            $query->where('ativa', $request->status === 'ativas');
        }

        $empresas = $query->paginate(20);

        return Inertia::render('SuperAdmin/Empresas/Index', [
            'empresas' => $empresas,
            'filtros' => $request->only(['busca', 'status']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:empresas',
            'email' => 'nullable|email|max:255',
            'telefone' => 'nullable|string|max:20',
            'cnpj' => 'nullable|string|max:20',
            'endereco' => 'nullable|string',
            'ativa' => 'nullable',
            'trial_dias' => 'nullable|integer|min:1|max:30',
        ]);

        $slug = $validated['slug'] ?? Str::slug($validated['nome']);
        $trialAte = isset($validated['trial_dias']) ? now()->addDays($validated['trial_dias']) : null;
        $ativa = $validated['ativa'] ?? true;

        $empresa = Empresa::create([
            'nome' => $validated['nome'],
            'slug' => $slug,
            'email' => $validated['email'] ?? null,
            'telefone' => $validated['telefone'] ?? null,
            'cnpj' => $validated['cnpj'] ?? null,
            'endereco' => $validated['endereco'] ?? null,
            'ativa' => $ativa,
            'trial_ate' => $trialAte,
        ]);

        // Se forneceu email, criar usuário admin automaticamente
        if (!empty($validated['email'])) {
            $adminEmail = $validated['email'];
            $tempPassword = 'empresa123';
            
            \App\Models\User::create([
                'name' => 'Admin',
                'email' => $adminEmail,
                'password' => bcrypt($tempPassword),
                'empresa_id' => $empresa->id,
                'role' => 'admin',
                'ativo' => true,
            ]);

            return redirect()->route('empresas.index')
                ->with('success', "Empresa criada! Admin: {$adminEmail} / {$tempPassword}");
        }

        return redirect()->route('empresas.index')
            ->with('success', 'Empresa criada com sucesso!');
    }

    public function update(Request $request, Empresa $empresa)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:empresas,slug,' . $empresa->id,
            'email' => 'nullable|email|max:255',
            'telefone' => 'nullable|string|max:20',
            'cnpj' => 'nullable|string|max:20',
            'endereco' => 'nullable|string',
            'ativa' => 'nullable',
        ]);

        $ativa = filter_var($validated['ativa'] ?? $empresa->ativa, FILTER_VALIDATE_BOOLEAN);

        $empresa->update([
            'nome' => $validated['nome'],
            'slug' => $validated['slug'] ?? $empresa->slug,
            'email' => $validated['email'] ?? null,
            'telefone' => $validated['telefone'] ?? null,
            'cnpj' => $validated['cnpj'] ?? null,
            'endereco' => $validated['endereco'] ?? null,
            'ativa' => $ativa,
        ]);

        return redirect()->route('empresas.index')
            ->with('success', 'Empresa atualizada com sucesso!');
    }

    public function destroy(Empresa $empresa)
    {
        $empresa->delete();

        return redirect()->route('empresas.index')
            ->with('success', 'Empresa removida com sucesso!');
    }

    public function toggleStatus(Empresa $empresa)
    {
        $empresa->update(['ativa' => !$empresa->ativa]);

        return redirect()->route('empresas.index')
            ->with('success', 'Status da empresa alterado com sucesso!');
    }
}
