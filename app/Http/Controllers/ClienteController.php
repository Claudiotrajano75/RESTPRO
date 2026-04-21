<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\Cliente;
use App\Models\Pedido;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClienteController extends Controller
{
    public function index(Request $request)
    {
        $query = Cliente::orderBy('nome');

        if ($request->filled('busca')) {
            $busca = $request->busca;
            $query->where(function ($q) use ($busca) {
                $q->where('nome', 'like', "%{$busca}%")
                    ->orWhere('telefone', 'like', "%{$busca}%")
                    ->orWhere('email', 'like', "%{$busca}%");
            });
        }

        $clientes = $query->get();

        return Inertia::render('Clientes/Index', [
            'empresa' => EmpresaHelper::getAll(),
            'clientes' => $clientes,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'telefone' => 'required|string|max:20',
            'email' => 'nullable|email|max:255',
            'data_nascimento' => 'nullable|date',
            'observacoes' => 'nullable|string|max:500',
        ]);

        Cliente::create($validated);

        return redirect()->route('clientes.index')->with('success', 'Cliente cadastrado com sucesso!');
    }

    public function update(Request $request, Cliente $cliente)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'telefone' => 'required|string|max:20',
            'email' => 'nullable|email|max:255',
            'data_nascimento' => 'nullable|date',
            'observacoes' => 'nullable|string|max:500',
        ]);

        $cliente->update($validated);

        return redirect()->route('clientes.index')->with('success', 'Cliente atualizado com sucesso!');
    }

    public function destroy(Cliente $cliente)
    {
        $cliente->delete();

        return redirect()->route('clientes.index')->with('success', 'Cliente excluído com sucesso!');
    }

    public function historico(Cliente $cliente)
    {
        $pedidos = Pedido::whereHas('itens', function ($query) use ($cliente) {
            $query->whereHas('item', function ($q) use ($cliente) {
                $q->where('cliente_id', $cliente->id);
            });
        })
            ->with(['mesa', 'itens.item'])
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get();

        return Inertia::render('Clientes/Historico', [
            'cliente' => $cliente,
            'pedidos' => $pedidos,
        ]);
    }
}
