<?php

namespace App\Http\Controllers;

use App\Models\Atendimento;
use App\Models\CardapioItem;
use App\Models\Categoria;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\User;
use Illuminate\Http\Request;

class GarcomLoginController extends Controller
{
    public function showLogin()
    {
        return inertia('GarcomApp/Login');
    }

    public function login(Request $request)
    {
        $request->validate([
            'codigo' => 'required|string',
        ]);

        $garcom = User::where('codigo_garcom', $request->codigo)->first();

        if (! $garcom) {
            return back()->with('error', 'Código inválido!');
        }

        session(['garcom_id' => $garcom->id, 'garcom_nome' => $garcom->name]);

        return redirect()->route('garcom.app.index');
    }

    public function logout()
    {
        session()->forget(['garcom_id', 'garcom_nome']);

        return redirect()->route('garcom.login');
    }

    public function index()
    {
        $garcomId = session('garcom_id');
        $garcomNome = session('garcom_nome');

        if (! $garcomId) {
            return redirect()->route('garcom.login');
        }

        $mesas = Mesa::where('status', 'livre')->orWhere('status', 'ocupada')
            ->orderBy('numero_mesa')
            ->with(['pedidos' => function ($query) {
                $query->whereIn('status', ['pendente', 'em_preparo'])
                    ->with('itens');
            }])
            ->get();

        foreach ($mesas as $mesa) {
            $atendimento = Atendimento::where('mesa_id', $mesa->id)
                ->where('status', 'ativo')
                ->whereNull('encerrado_em')
                ->with('garcom')
                ->first();
            $mesa->atendente = $atendimento?->garcom;
        }

        $garcom = User::find($garcomId);

        return inertia('GarcomApp/Index', [
            'mesas' => $mesas,
            'garcomLogado' => [
                'id' => $garcomId,
                'nome' => $garcomNome,
            ],
        ]);
    }

    public function atenderMesa(Mesa $mesa)
    {
        $garcomId = session('garcom_id');
        $garcomNome = session('garcom_nome');

        if (! $garcomId) {
            return redirect()->route('garcom.login');
        }

        $mesa->load(['pedidos' => function ($query) {
            $query->whereIn('status', ['pendente', 'em_preparo'])
                ->with('itens');
        }]);

        $pedido = $mesa->pedidos->first();

        if (! $pedido) {
            $pedido = Pedido::create([
                'mesa_id' => $mesa->id,
                'garcom_id' => $garcomId,
                'status' => 'pendente',
                'total' => 0,
            ]);
            $mesa->update(['status' => 'ocupada']);
        }

        $atendimentoExistente = Atendimento::where('mesa_id', $mesa->id)
            ->where('status', 'ativo')
            ->whereNull('encerrado_em')
            ->first();

        $garcomAtual = User::find($garcomId);

        if (! $atendimentoExistente) {
            $atendimentoExistente = Atendimento::create([
                'garcom_id' => $garcomId,
                'mesa_id' => $mesa->id,
                'pedido_id' => $pedido->id,
                'status' => 'ativo',
            ]);
        }

        $categorias = Categoria::orderBy('nome')->get();

        foreach ($categorias as $categoria) {
            $categoria->itens = CardapioItem::where('categoria', $categoria->nome)
                ->orderBy('nome')
                ->get();
        }

        $pedido->load(['itens' => function ($query) {
            $query->with('item');
        }]);

        $atendenteAtual = $atendimentoExistente->garcom_id == $garcomId;

        return inertia('GarcomApp/Mesa', [
            'mesa' => $mesa,
            'pedido' => $pedido,
            'categorias' => $categorias,
            'garcomLogado' => [
                'id' => $garcomId,
                'nome' => $garcomNome,
            ],
            'atendenteAtual' => $atendenteAtual,
            'atendente' => $atendimentoExistente->garcom,
        ]);
    }

    public function encerrarAtendimento(Mesa $mesa)
    {
        $garcomId = session('garcom_id');

        $atendimento = Atendimento::where('mesa_id', $mesa->id)
            ->where('garcom_id', $garcomId)
            ->where('status', 'ativo')
            ->whereNull('encerrado_em')
            ->first();

        if ($atendimento) {
            $atendimento->update(['status' => 'encerrado', 'encerrado_em' => now()]);
        }

        return redirect()->route('garcom.app.index');
    }
}
