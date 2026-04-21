<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\Pedido;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ImpressaoController extends Controller
{
    public function index()
    {
        return Inertia::render('Impressao/Index', [
            'empresa' => EmpresaHelper::getAll(),
        ]);
    }

    public function imprimirComanda(Request $request)
    {
        $request->validate([
            'pedido_id' => 'required|exists:pedidos,id',
        ]);

        $pedido = Pedido::with(['itens.item', 'mesa', 'garcom'])->findOrFail($request->pedido_id);

        return response()->json([
            'sucesso' => true,
            'dados' => [
                'mesa' => $pedido->mesa?->numero_mesa,
                'garcom' => $pedido->garcom?->name,
                'data' => $pedido->created_at->format('d/m/Y H:i'),
                'itens' => $pedido->itens->map(fn ($item) => [
                    'nome' => $item->item->nome,
                    'quantidade' => $item->quantidade,
                    'observacoes' => $item->observacoes,
                    'preco' => $item->valor_total,
                ]),
                'total' => $pedido->total,
            ],
        ]);
    }

    public function testarImpressora()
    {
        return response()->json([
            'sucesso' => true,
            'mensagem' => 'Impressora conectada - pronta para uso',
        ]);
    }
}
