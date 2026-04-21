<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\Pedido;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PedidoController extends Controller
{
    public function index(Request $request)
    {
        $query = Pedido::with(['mesa', 'itens.item'])->orderBy('created_at', 'desc');

        if ($request->filled('busca')) {
            $busca = $request->busca;
            $query->where(function ($q) use ($busca) {
                $q->where('id', 'like', "%{$busca}%")
                    ->orWhereHas('mesa', function ($q) use ($busca) {
                        $q->where('numero_mesa', 'like', "%{$busca}%");
                    });
            });
        }

        if ($request->filled('data_inicio')) {
            $query->whereDate('created_at', '>=', $request->data_inicio);
        }

        if ($request->filled('data_fim')) {
            $query->whereDate('created_at', '<=', $request->data_fim);
        }

        if ($request->filled('status') && $request->status !== 'Todos') {
            $query->where('status', $request->status);
        }

        try {
            $pedidos = $query->get();
        } catch (\Exception $e) {
            $pedidos = [];
        }

        return Inertia::render('Pedidos/Index', [
            'empresa' => EmpresaHelper::getAll(),
            'pedidos' => $pedidos,
            'filtros' => $request->only(['busca', 'data_inicio', 'data_fim', 'status']),
        ]);
    }
}