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
        $query = Auditoria::orderBy('created_at', 'desc');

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

        $modulos = Auditoria::distinct()->pluck('modulo')->filter()->values();
        $tiposAcao = Auditoria::distinct()->pluck('tipo_acao')->filter()->values();

        return Inertia::render('Auditoria/Index', [
            'empresa' => EmpresaHelper::getAll(),
            'registros' => $registros,
            'modulos' => $modulos,
            'tiposAcao' => $tiposAcao,
            'filtros' => $request->only(['modulo', 'tipo_acao', 'data_inicio', 'data_fim', 'busca']),
        ]);
    }

    public function show(Auditoria $auditoria)
    {
        return Inertia::render('Auditoria/Show', [
            'registro' => $auditoria,
        ]);
    }
}
