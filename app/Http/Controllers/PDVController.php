<?php

namespace App\Http\Controllers;

use App\Events\PedidoItemAtualizadoEvent;
use App\Models\Auditoria;
use App\Models\Caixa;
use App\Models\CardapioItem;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PDVController extends Controller
{
    public function show(Mesa $mesa)
    {
        $caixaAberto = Caixa::hasCaixaAberto();
        
        if (!$caixaAberto) {
            return redirect()->route('caixa.index')->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        if ($mesa->status !== 'ocupada') {
            return redirect()->route('mesas.index')->with('error', 'A mesa não está aberta.');
        }

        // ── Mesas agrupadas (mesas físicas diferentes) ──────────────────
        $mesaIds = [$mesa->id];
        if ($mesa->é_principal) {
            $mesasAgrupadas = Mesa::where('mesa_agrupada_id', $mesa->id)->pluck('id')->toArray();
            $mesaIds = array_merge($mesaIds, $mesasAgrupadas);
        }
        if ($mesa->mesa_agrupada_id) {
            $mesaIds[] = $mesa->mesa_agrupada_id;
        }

        // Busca todos os pedidos: das mesas agrupadas + comandas da mesa atual
        $todosPedidos = Pedido::whereIn('mesa_id', $mesaIds)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->with(['itens.item', 'mesa', 'garcom'])
            ->orderBy('comanda_numero')
            ->get();

        // ── Múltiplas comandas da MESMA mesa ───────────────────────────
        // Separa as comandas da mesa atual das de outras mesas (agrupamento)
        $comandasDaMesa = $todosPedidos->where('mesa_id', $mesa->id)->values();
        $pedidosDeOutrasMesas = $todosPedidos->where('mesa_id', '!=', $mesa->id)->values();

        if ($todosPedidos->isEmpty()) {
            // Mesa sem pedido → cria um pedido em branco
            $user = auth()->user();
            $garcomId = ($user && $user->is_garcom) ? $user->id : null;
            $pedido = Pedido::create([
                'mesa_id'        => $mesa->id,
                'empresa_id'     => $mesa->empresa_id,
                'garcom_id'      => $garcomId,
                'status'         => 'pendente',
                'total'          => 0,
                'comanda_numero' => 1,
            ]);
            $comandasDaMesa = collect([$pedido]);
        }

        // Pedido ativo = primeira comanda da mesa (para compatibilidade)
        $pedido = $comandasDaMesa->first();

        // ── Mesas agrupadas: mescla itens de outras mesas no pedido ────
        if ($pedidosDeOutrasMesas->isNotEmpty()) {
            $todosItens = $pedido->itens->values()->all();
            $totalGeral = $pedido->total;
            foreach ($pedidosDeOutrasMesas as $p) {
                foreach ($p->itens as $item) {
                    $item->mesa_numero = $p->mesa->numero_mesa;
                    $todosItens[] = $item;
                    $totalGeral += floatval($item->valor_total);
                }
            }
            // Usa setRelation para garantir que Inertia serializa corretamente
            $pedido->setRelation('itens', collect($todosItens));
            $pedido->total = $totalGeral;
            $pedido->pedidos_agrupados = $todosPedidos->count();
        }

        $todasMesas = Mesa::orderBy('numero_mesa')->get();
        $mesasAgrupadasInfo = $todasMesas->filter(function ($m) use ($mesa) {
            return $m->id === $mesa->id || $m->mesa_agrupada_id === $mesa->id;
        })->values();

        $categorias = CardapioItem::pluck('categoria')->unique()->values();
        $cardapio   = CardapioItem::orderBy('nome')->get();
        $mesas      = Mesa::orderBy('numero_mesa')->get();

        return Inertia::render('PDV/Index', [
            'mesa'          => $mesa,
            'mesasAgrupadas'=> $mesasAgrupadasInfo,
            'pedido'        => $pedido,
            'pedidos'       => $comandasDaMesa,   // ← NOVO: todas as comandas da mesa
            'cardapio'      => $cardapio,
            'categorias'    => $categorias,
            'mesas'         => $mesas,
        ]);
    }


    public function adicionarItem(Request $request, Pedido $pedido)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $request->validate([
            'item_id' => 'required|exists:cardapio_itens,id',
            'quantidade' => 'required|integer|min:1',
            'observacoes' => 'nullable|string|max:500',
        ]);

        $cardapioItem = CardapioItem::findOrFail($request->item_id);
        $observacoes = $request->observacoes ? trim($request->observacoes) : null;

        $precoUnitario = $cardapioItem->preco;
        $valorTotal = $precoUnitario * $request->quantidade;

        // Only combine items if they have no modifications
        if (! $observacoes) {
            $itemExistente = PedidoItem::where('pedido_id', $pedido->id)
                ->where('item_id', $cardapioItem->id)
                ->whereNull('observacoes')
                ->first();

            if ($itemExistente) {
                $itemExistente->quantidade += $request->quantidade;
                $itemExistente->valor_total += $valorTotal;
                $itemExistente->save();

                broadcast(new PedidoItemAtualizadoEvent($pedido, $itemExistente, 'atualizado'));

                $this->atualizarTotalPedido($pedido);

                return redirect()->back();
            }
        }

        $novoItem = PedidoItem::create([
            'pedido_id' => $pedido->id,
            'item_id' => $cardapioItem->id,
            'quantidade' => $request->quantidade,
            'preco_unitario' => $precoUnitario,
            'valor_total' => $valorTotal,
            'observacoes' => $observacoes,
            'setor' => $cardapioItem->setor ?? 'cozinha',
            'status_kds' => 'pendente',
        ]);

        broadcast(new PedidoItemAtualizadoEvent($pedido, $novoItem, 'criado'));

        $this->atualizarTotalPedido($pedido);

        return redirect()->back();
    }

    public function updateItem(Request $request, PedidoItem $item)
    {
        $request->validate([
            'observacoes' => 'nullable|string|max:500',
        ]);

        $observacoes = $request->observacoes ? trim($request->observacoes) : null;
        $item->update(['observacoes' => $observacoes]);

        broadcast(new PedidoItemAtualizadoEvent($item->pedido, $item->fresh(), 'atualizado'));

        return redirect()->back();
    }

    public function updateQuantidade(Request $request, PedidoItem $item)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $request->validate([
            'quantidade' => 'required|integer|min:1',
        ]);

        $item->update([
            'quantidade' => $request->quantidade,
            'valor_total' => $item->preco_unitario * $request->quantidade,
        ]);

        $this->atualizarTotalPedido($item->pedido);

        broadcast(new PedidoItemAtualizadoEvent($item->pedido, $item->fresh(), 'atualizado'));

        return redirect()->back();
    }

    public function removerItem(Request $request, PedidoItem $item)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        if ($item->status_kds !== 'pendente') {
            return back()->with('error', 'Este item já está em preparo e não pode ser removido.');
        }

        $pedido = $item->pedido;
        
        $dadosAntes = [
            'quantidade' => $item->quantidade,
            'valor_total' => $item->valor_total,
            'status_kds' => $item->status_kds,
        ];

        $item->update([
            'cancelado_em' => now(),
            'motivo_cancelamento' => $request->motivo ?? 'Removido pelo operador',
            'cancelado_por' => auth()->id(),
        ]);

        Auditoria::registrar([
            'tipo_acao' => 'cancelar_item',
            'modulo' => 'PedidoItem',
            'registro_id' => $item->id,
            'tabela' => 'pedido_itens',
            'dados_antes' => $dadosAntes,
            'dados_depois' => ['cancelado_em' => now()->toDateTimeString()],
            'descricao' => "Removeu item: {$item->item->nome} (Qtd: {$item->quantidade})",
            'empresa_id' => $item->empresa_id,
        ]);

        $this->atualizarTotalPedido($pedido);

        return redirect()->back()->with('success', 'Item removido!');
    }

    public function cancelarItem(Request $request, PedidoItem $item)
    {
        \Illuminate\Support\Facades\Log::info('cancelarItem START', [
            'item_id' => $item->id,
            'status_kds' => $item->status_kds,
            'has_caixa' => Caixa::hasCaixaAberto(),
        ]);
        
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        if ($item->status_kds !== 'pendente') {
            return back()->with('error', 'Este item já está em preparo e não pode ser cancelado.');
        }

        $pedido = $item->pedido;
        
        $dadosAntes = [
            'quantidade' => $item->quantidade,
            'valor_total' => $item->valor_total,
            'status_kds' => $item->status_kds,
        ];

        $item->update([
            'cancelado_em' => now(),
            'motivo_cancelamento' => $request->motivo ?? 'Cancelado pelo operador',
            'cancelado_por' => auth()->id(),
        ]);
        Auditoria::registrar([
            'tipo_acao' => 'cancelar_item',
            'modulo' => 'PedidoItem',
            'registro_id' => $item->id,
            'tabela' => 'pedido_itens',
            'dados_antes' => $dadosAntes,
            'dados_depois' => ['cancelado_em' => now()->toDateTimeString()],
            'descricao' => "Cancelou item: {$item->item->nome} (Qtd: {$item->quantidade})",
            'empresa_id' => $item->empresa_id,
        ]);

        $this->atualizarTotalPedido($pedido);

        return back()->with('success', 'Item cancelado!');
    }

    public function fecharConta(Request $request, Pedido $pedido)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $pedido->update(['status' => 'pago']);
        $mesa = $pedido->mesa;

        // Verificar se ainda há comandas abertas nesta mesa
        $comandasAbertas = Pedido::where('mesa_id', $mesa->id)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->count();

        if ($comandasAbertas === 0) {
            // Última comanda: libera a mesa e encerra o atendimento
            $mesa->update(['status' => 'livre']);

            \App\Models\Atendimento::where('mesa_id', $mesa->id)
                ->where('status', 'ativo')
                ->update(['status' => 'encerrado', 'encerrado_em' => now()]);

            return redirect()->route('mesas.index')->with('success', 'Todas as comandas foram fechadas!');
        }

        // Ainda há comandas abertas: volta para o PDV da mesa
        return redirect()->route('pdv.show', $mesa->id)
            ->with('success', 'Comanda fechada! ' . $comandasAbertas . ' comanda(s) restante(s).');
    }

    public function cancelarPedido(Mesa $mesa)
    {
        $pedido = Pedido::where('mesa_id', $mesa->id)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->first();

        if ($pedido) {
            $dadosAntes = [
                'status' => $pedido->status,
                'mesa_id' => $pedido->mesa_id,
                'total' => $pedido->total,
            ];

            $pedido->update(['status' => 'cancelado']);
            $mesa->update(['status' => 'livre']);

            \App\Models\Atendimento::where('mesa_id', $mesa->id)
                ->where('status', 'ativo')
                ->update(['status' => 'encerrado', 'encerrado_em' => now()]);

            Auditoria::registrar([
                'tipo_acao' => 'cancelar',
                'modulo' => 'Pedido',
                'registro_id' => $pedido->id,
                'tabela' => 'pedidos',
                'dados_antes' => $dadosAntes,
                'dados_depois' => ['status' => 'cancelado'],
                'descricao' => "Cancelou pedido da Mesa {$mesa->numero_mesa}",
                'empresa_id' => $pedido->empresa_id,
            ]);
        }

        return redirect()->route('mesas.index')->with('success', 'Pedido cancelado com sucesso!');
    }

    public function sair(Mesa $mesa)
    {
        // Pega a última comanda pendente desta mesa
        $pedido = Pedido::where('mesa_id', $mesa->id)
            ->where('status', 'pendente')
            ->withCount('itens')
            ->orderBy('id', 'desc')
            ->first();

        // Se o pedido existir, não tiver itens e o total for zero
        if ($pedido && $pedido->itens_count === 0 && floatval($pedido->total) === 0.0) {
            $pedido->delete(); // Apaga o fantasma do banco silenciosamente
            
            // Verifica se tem outras comandas na mesa
            $comandasAtivas = Pedido::where('mesa_id', $mesa->id)
                ->whereIn('status', ['pendente', 'em_preparo'])
                ->count();
                
            // Se não tem mais nada, a mesa volta a ficar livre
            if ($comandasAtivas === 0) {
                $mesa->update(['status' => 'livre']);
                
                \App\Models\Atendimento::where('mesa_id', $mesa->id)
                    ->where('status', 'ativo')
                    ->update(['status' => 'encerrado', 'encerrado_em' => now()]);
            }
            
            return redirect()->route('mesas.index');
        }

        // Se tinha itens, não apaga, apenas volta
        return redirect()->route('mesas.index');
    }

    private function atualizarTotalPedido(Pedido $pedido)
    {
        $total = $pedido->itens()
            ->whereNull('cancelado_em')
            ->sum('valor_total');
        $pedido->update(['total' => $total]);
    }
}
