<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\Cliente;
use App\Models\Mesa;
use App\Models\Reserva;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReservaController extends Controller
{
    public function index(Request $request)
    {
        $query = Reserva::with(['mesa', 'cliente'])
            ->orderBy('data_hora', 'desc');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('data')) {
            $query->whereDate('data_hora', $request->data);
        }

        $reservas = $query->get();
        $mesas = Mesa::orderBy('numero_mesa')->get();
        $clientes = Cliente::orderBy('nome')->get();

        return Inertia::render('Reservas/Index', [
            'empresa' => EmpresaHelper::getAll(),
            'reservas' => $reservas,
            'mesas' => $mesas,
            'clientes' => $clientes,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nome_cliente' => 'required|string|max:255',
            'telefone' => 'required|string|max:20',
            'email' => 'nullable|email|max:255',
            'cliente_id' => 'nullable|exists:clientes,id',
            'data_hora' => 'required|date',
            'quantidade_pessoas' => 'required|integer|min:1|max:20',
            'observacoes' => 'nullable|string|max:500',
            'mesa_id' => 'nullable|string|exists:mesas,id',
        ]);

        if (empty($validated['mesa_id'])) {
            $validated['mesa_id'] = null;
        }
        if (empty($validated['cliente_id'])) {
            $validated['cliente_id'] = null;
        }

        $validated['data_hora'] = Carbon::createFromFormat('Y-m-d\TH:i', substr($validated['data_hora'], 0, 16), 'America/Sao_Paulo');

        Reserva::create($validated);

        return redirect()->route('reservas.index')->with('success', 'Reserva criada com sucesso!');
    }

    public function update(Request $request, Reserva $reserva)
    {
        $validated = $request->validate([
            'nome_cliente' => 'required|string|max:255',
            'telefone' => 'required|string|max:20',
            'email' => 'nullable|email|max:255',
            'cliente_id' => 'nullable|exists:clientes,id',
            'data_hora' => 'required|date',
            'quantidade_pessoas' => 'required|integer|min:1|max:20',
            'observacoes' => 'nullable|string|max:500',
            'mesa_id' => 'nullable|exists:mesas,id',
        ]);

        if (empty($validated['cliente_id'])) {
            $validated['cliente_id'] = null;
        }

        $validated['data_hora'] = Carbon::parse($validated['data_hora'])->setTimezone('America/Sao_Paulo');
        $reserva->update($validated);

        return redirect()->route('reservas.index')->with('success', 'Reserva atualizada com sucesso!');
    }

    public function confirmar(Reserva $reserva)
    {
        $mesa = $reserva->mesa;

        $dataReserva = Carbon::parse($reserva->data_hora)->setTimezone('America/Sao_Paulo')->toDateString();
        $hoje = now()->setTimezone('America/Sao_Paulo')->toDateString();

        $reserva->update(['status' => 'confirmada']);

        if ($mesa && $dataReserva === $hoje) {
            $mesa->update(['status' => 'reservada']);
        }

        return redirect()->route('reservas.index')->with('success', 'Reserva confirmada!');
    }

    public function cancelar(Reserva $reserva)
    {
        $dataReserva = Carbon::parse($reserva->data_hora)->toDateString();
        $hoje = now()->toDateString();

        if ($reserva->mesa_id && $dataReserva === $hoje) {
            $reserva->mesa->update(['status' => 'livre']);
        }

        $reserva->update(['status' => 'cancelada']);

        return redirect()->route('reservas.index')->with('success', 'Reserva cancelada!');
    }

    public function concluir(Reserva $reserva)
    {
        $dataReserva = Carbon::parse($reserva->data_hora)->toDateString();
        $hoje = now()->toDateString();

        if ($reserva->mesa_id && $dataReserva === $hoje) {
            $reserva->mesa->update(['status' => 'livre']);
        }

        $reserva->update(['status' => 'concluida']);

        return redirect()->route('reservas.index')->with('success', 'Reserva concluída!');
    }

    public function destroy(Reserva $reserva)
    {
        $reserva->delete();

        return redirect()->route('reservas.index')->with('success', 'Reserva excluída!');
    }
}
