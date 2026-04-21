<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\PedidoItem;
use App\Models\Transferencia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class MesaController extends Controller
{
    public function index()
    {
        try {
            $mesas = Mesa::orderBy('numero_mesa')->get();
        } catch (\Exception $e) {
            $mesas = [];
        }

        return Inertia::render('Mesas/Index', [
            'empresa' => EmpresaHelper::getAll(),
            'mesas' => $mesas,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'numero_mesa' => 'required|integer|min:1|unique:mesas,numero_mesa',
            'capacidade' => 'required|integer|min:1|max:20',
        ]);

        Mesa::create($validated);

        return redirect()->route('mesas.index');
    }

    public function update(Request $request, Mesa $mesa)
    {
        $validated = $request->validate([
            'numero_mesa' => 'required|integer|min:1|unique:mesas,numero_mesa,'.$mesa->id,
            'capacidade' => 'required|integer|min:1|max:20',
        ]);

        $mesa->update($validated);

        return redirect()->route('mesas.index');
    }

    public function abrir(Mesa $mesa)
    {
        if ($mesa->status === 'ocupada') {
            return redirect()->back()->with('error', 'Mesa já está ocupada.');
        }

        $mesa->update(['status' => 'ocupada']);

        $user = auth()->user();
        $garcomId = ($user && $user->is_garcom) ? $user->id : null;

        Pedido::create([
            'mesa_id' => $mesa->id,
            'garcom_id' => $garcomId,
            'status' => 'pendente',
            'total' => 0,
        ]);

        return redirect()->route('pdv.show', $mesa->id);
    }

    public function confirmarChegada(Mesa $mesa)
    {
        if ($mesa->status !== 'reservada') {
            return redirect()->back()->with('error', 'Esta mesa não está reservada.');
        }

        $mesa->update(['status' => 'ocupada']);

        $user = auth()->user();
        $garcomId = ($user && $user->is_garcom) ? $user->id : null;

        Pedido::create([
            'mesa_id' => $mesa->id,
            'garcom_id' => $garcomId,
            'status' => 'pendente',
            'total' => 0,
        ]);

        return redirect()->route('pdv.show', $mesa->id);
    }

    public function transferir(Request $request, Mesa $mesa)
    {
        $validated = $request->validate([
            'mesa_destino_id' => 'required|uuid|exists:mesas,id',
        ]);

        $mesaDestino = Mesa::findOrFail($validated['mesa_destino_id']);

        if ($mesa->id === $mesaDestino->id) {
            return redirect()->back()->with('error', 'Não é possível transferir para a mesma mesa.');
        }

        if ($mesa->status !== 'ocupada') {
            return redirect()->back()->with('error', 'A mesa de origem não está ocupada.');
        }

        $pedidoOrigem = Pedido::where('mesa_id', $mesa->id)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->first();

        if (! $pedidoOrigem) {
            return redirect()->back()->with('error', 'Não há pedido ativo na mesa de origem.');
        }

        $pedidoDestino = Pedido::where('mesa_id', $mesaDestino->id)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->first();

        if (! $pedidoDestino) {
            DB::table('pedidos')
                ->where('id', $pedidoOrigem->id)
                ->update(['mesa_id' => $mesaDestino->id]);

            $mesa->update(['status' => 'livre']);
            $mesaDestino->update(['status' => 'ocupada']);

            Transferencia::create([
                'mesa_origem_id' => $mesa->id,
                'mesa_destino_id' => $mesaDestino->id,
                'pedido_origem_id' => $pedidoOrigem->id,
                'pedido_destino_id' => $pedidoOrigem->id,
                'usuario_id' => auth()->id(),
                'tipo' => 'transferencia',
                'valor_transferido' => $pedidoOrigem->total,
            ]);

            return redirect()->route('mesas.index')->with('success', "Itens transferidos para Mesa {$mesaDestino->numero_mesa}.");
        }

        $itensOrigem = PedidoItem::where('pedido_id', $pedidoOrigem->id)->get();

        foreach ($itensOrigem as $item) {
            $itemExistente = PedidoItem::where('pedido_id', $pedidoDestino->id)
                ->where('item_id', $item->item_id)
                ->whereNull('observacoes')
                ->first();

            if ($itemExistente) {
                $itemExistente->increment('quantidade', $item->quantidade);
                $itemExistente->increment('valor_total', $item->valor_total);
                $itemExistente->save();
                $item->delete();
            } else {
                $item->update(['pedido_id' => $pedidoDestino->id]);
            }
        }

        $novoTotal = PedidoItem::where('pedido_id', $pedidoDestino->id)->sum('valor_total');
        $pedidoDestino->update(['total' => $novoTotal]);

        $pedidoOrigem->delete();
        $mesa->update(['status' => 'livre']);

        return redirect()->route('mesas.index')->with('success', "Itens mesclados para Mesa {$mesaDestino->numero_mesa}.");
    }

    public function moverItens(Request $request, Pedido $pedido)
    {
        $validated = $request->validate([
            'mesa_destino_id' => 'required|uuid|exists:mesas,id',
            'itens' => 'required|array|min:1',
        ]);

        $mesaOrigem = $pedido->mesa;
        $mesaDestino = Mesa::findOrFail($validated['mesa_destino_id']);

        if ($mesaOrigem->id === $mesaDestino->id) {
            return redirect()->back()->with('error', 'Não é possível mover para a mesma mesa.');
        }

        $pedidoDestino = Pedido::where('mesa_id', $mesaDestino->id)
            ->where('status', 'pendente')
            ->first();

        if (! $pedidoDestino) {
            $mesaDestino->update(['status' => 'ocupada']);
            $pedidoDestino = Pedido::create([
                'mesa_id' => $mesaDestino->id,
                'status' => 'pendente',
                'total' => 0,
            ]);
        }

        DB::transaction(function () use ($pedido, $pedidoDestino, $validated, $mesaOrigem) {
            foreach ($validated['itens'] as $itemId) {
                $item = PedidoItem::find($itemId);

                if (! $item) {
                    continue;
                }

                if ($item->pedido_id !== $pedido->id) {
                    continue;
                }

                $itemExistente = PedidoItem::where('pedido_id', $pedidoDestino->id)
                    ->where('item_id', $item->item_id)
                    ->whereNull('observacoes')
                    ->first();

                if ($itemExistente) {
                    $itemExistente->quantidade += $item->quantidade;
                    $itemExistente->valor_total += $item->valor_total;
                    $itemExistente->save();
                    $item->delete();
                } else {
                    $item->pedido_id = $pedidoDestino->id;
                    $item->save();
                }
            }

            $novoTotalOrigem = PedidoItem::where('pedido_id', $pedido->id)->sum('valor_total');
            $pedido->total = $novoTotalOrigem;

            if ($novoTotalOrigem == 0) {
                $pedido->delete();
                $mesaOrigem->update(['status' => 'livre']);
            } else {
                $pedido->save();
            }

            $novoTotalDestino = PedidoItem::where('pedido_id', $pedidoDestino->id)->sum('valor_total');
            $pedidoDestino->total = $novoTotalDestino;
            $pedidoDestino->save();
        });

        return redirect()->back()
            ->with('success', "Itens movidos para Mesa {$mesaDestino->numero_mesa}.");
    }

    public function agrupar(Request $request, Mesa $mesa)
    {
        $mesaPrincipalId = $request->get('mesa_principal_id');

        if (! $mesaPrincipalId) {
            return redirect()->back()->with('error', 'Selecione a mesa principal para agrupar.');
        }

        $mesaPrincipal = Mesa::find($mesaPrincipalId);

        if (! $mesaPrincipal) {
            return redirect()->back()->with('error', 'Mesa principal não encontrada.');
        }

        if ($mesa->id === $mesaPrincipal->id) {
            return redirect()->back()->with('error', 'Não pode agrupar a mesa com ela mesma.');
        }

        if ($mesa->status === 'livre' && $mesaPrincipal->status === 'livre') {
            return redirect()->back()->with('error', 'Ambas as mesas estão livres. Abra um pedido primeiro.');
        }

        $mesa->update([
            'mesa_agrupada_id' => $mesaPrincipal->id,
            'é_principal' => false,
        ]);

        $mesaPrincipal->update(['é_principal' => true]);

        return redirect()->back()->with('success', "Mesa {$mesa->numero_mesa} agrupada com Mesa {$mesaPrincipal->numero_mesa}.");
    }

    public function desagrupar(Mesa $mesa)
    {
        $mesaPrincipal = $mesa->mesaAgrupada;

        $mesa->update([
            'mesa_agrupada_id' => null,
            'é_principal' => false,
        ]);

        if ($mesaPrincipal && ! $mesaPrincipal->mesaAgrupada) {
            $outrasAgrupadas = Mesa::where('mesa_agrupada_id', $mesaPrincipal->id)->count();
            if ($outrasAgrupadas === 0) {
                $mesaPrincipal->update(['é_principal' => false]);
            }
        }

        return redirect()->back()->with('success', "Mesa {$mesa->numero_mesa} desagrupada.");
    }
}
