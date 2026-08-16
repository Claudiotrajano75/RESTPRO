<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\Auditoria;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AuditoriaController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();

        // Base query — o EmpresaScope já aplica filtro por empresa_id para usuários tenant.
        // Adicionamos também um where() explícito como camada de segurança extra para
        // garantir isolamento mesmo em casos onde o scope não seja acionado corretamente.
        $query = Auditoria::orderBy('created_at', 'desc')
            ->whereNotNull('empresa_id'); // garante que registros órfãos nunca aparecem

        if (! $user->isSuperAdmin()) {
            $query->where('auditorias.empresa_id', $user->empresa_id);
        }

        if ($request->modulo) {
            $query->where('modulo', $request->modulo);
        }

        if ($request->tipo_acao) {
            $query->where('tipo_acao', $request->tipo_acao);
        }

        if ($request->data_inicio) {
            $query->whereDate('created_at', '>=', $request->data_inicio);
        }

        if ($request->data_fim) {
            $query->whereDate('created_at', '<=', $request->data_fim);
        }

        if ($request->busca) {
            $query->where(function ($q) use ($request) {
                $q->where('descricao', 'like', "%{$request->busca}%")
                    ->orWhere('usuario_nome', 'like', "%{$request->busca}%");
            });
        }

        $registros = $query->paginate(50)->withQueryString();

        // Dropdowns de filtro também filtrados pela empresa do usuário
        $modulosQuery    = Auditoria::distinct()->whereNotNull('empresa_id');
        $tiposAcaoQuery  = Auditoria::distinct()->whereNotNull('empresa_id');

        if (! $user->isSuperAdmin()) {
            $modulosQuery->where('empresa_id', $user->empresa_id);
            $tiposAcaoQuery->where('empresa_id', $user->empresa_id);
        }

        $modulos    = $modulosQuery->pluck('modulo')->filter()->values();
        $tiposAcao  = $tiposAcaoQuery->pluck('tipo_acao')->filter()->values();

        return Inertia::render('Auditoria/Index', [
            'empresa'    => EmpresaHelper::getAll(),
            'registros'  => $registros,
            'modulos'    => $modulos,
            'tiposAcao'  => $tiposAcao,
            'filtros'    => $request->only(['modulo', 'tipo_acao', 'data_inicio', 'data_fim', 'busca']),
        ]);
    }

    public function show(Auditoria $auditoria)
    {
        $user = auth()->user();

        // Impede acesso cross-tenant: um tenant só pode ver auditorias da sua empresa
        if (! $user->isSuperAdmin() && $auditoria->empresa_id !== $user->empresa_id) {
            abort(403, 'Acesso não autorizado a este registro de auditoria.');
        }

        return Inertia::render('Auditoria/Show', [
            'registro' => $auditoria,
        ]);
    }
}
