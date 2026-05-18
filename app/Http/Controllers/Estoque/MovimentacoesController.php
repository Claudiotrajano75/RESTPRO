<?php

namespace App\Http\Controllers\Estoque;

use App\Http\Controllers\Controller;
use App\Models\MovimentacaoEstoque;

class MovimentacoesController extends Controller
{
    public function index()
    {
        $movimentacoes = MovimentacaoEstoque::with(['item', 'usuario'])
            ->orderBy('created_at', 'desc')
            ->limit(100)
            ->get();

        return inertia('Estoque/Movimentacoes', [
            'movimentacoes' => $movimentacoes,
        ]);
    }
}
