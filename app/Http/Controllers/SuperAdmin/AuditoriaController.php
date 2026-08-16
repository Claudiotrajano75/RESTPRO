<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Auditoria;
use App\Models\Empresa;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AuditoriaController extends Controller
{
    /**
     * Exibe os logs de auditoria de todas as empresas (Super Admin).
     */
    public function index(Request $request)
    {
        $query = Auditoria::orderBy('created_at', 'desc');

        // Filtro por empresa
        if ($request->filled('empresa_id')) {
            $query->where('empresa_id', $request->empresa_id);
        }

        // Filtro por módulo
        if ($request->filled('modulo')) {
            $query->where('modulo', $request->modulo);
        }

        // Filtro por tipo de ação
        if ($request->filled('tipo_acao')) {
            $query->where('tipo_acao', $request->tipo_acao);
        }

        // Filtro por data
        if ($request->filled('data_inicio')) {
            $query->whereDate('created_at', '>=', $request->data_inicio);
        }
        if ($request->filled('data_fim')) {
            $query->whereDate('created_at', '<=', $request->data_fim);
        }

        // Filtro por busca textual
        if ($request->filled('busca')) {
            $query->where(function ($q) use ($request) {
                $q->where('descricao', 'like', "%{$request->busca}%")
                    ->orWhere('usuario_nome', 'like', "%{$request->busca}%");
            });
        }

        $registros = $query->paginate(50)->withQueryString();

        // Dados para os dropdowns de filtro
        $empresas = Empresa::orderBy('nome')->get(['id', 'nome']);
        $modulos = Auditoria::distinct()->pluck('modulo')->filter()->values();
        $tiposAcao = Auditoria::distinct()->pluck('tipo_acao')->filter()->values();

        return Inertia::render('SuperAdmin/Configuracoes/Auditoria', [
            'registros' => $registros,
            'empresas' => $empresas,
            'modulos' => $modulos,
            'tiposAcao' => $tiposAcao,
            'filtros' => $request->only(['empresa_id', 'modulo', 'tipo_acao', 'data_inicio', 'data_fim', 'busca']),
        ]);
    }

    /**
     * Exibe detalhes de um registro de auditoria.
     */
    public function show(Auditoria $auditoria)
    {
        $auditoria->load('empresa:id,nome');

        return Inertia::render('SuperAdmin/Configuracoes/AuditoriaShow', [
            'registro' => $auditoria,
        ]);
    }
}
