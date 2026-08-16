<?php

namespace App\Http\Controllers;

use App\Events\DashboardUpdatedEvent;
use App\Events\PedidoItemAtualizadoEvent;
use App\Http\Requests\Pdv\AdicionarItemRequest;
use App\Http\Requests\Pdv\AtualizarItemRequest;
use App\Http\Requests\Pdv\AtualizarQuantidadeRequest;
use App\Http\Requests\Pdv\CancelarItemRequest;
use App\Jobs\ImprimirComandaJob;
use App\Models\Auditoria;
use App\Models\Caixa;
use App\Models\CardapioItem;
use App\Models\Categoria;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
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
        if ($mesa->is_principal) {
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

        // ── Cache do cardápio e categorias (5 min) ──────────────────────
        $cacheKey = "pdv.{$mesa->empresa_id}.catalog";
        $cached = Cache::remember($cacheKey, 300, function () use ($mesa) {
            $categorias = Categoria::whereHas('itens', function ($q) use ($mesa) {
                    $q->where('empresa_id', $mesa->empresa_id);
                })
                ->orderBy('nome')
                ->get(['id', 'nome', 'cor'])
                ->map(fn ($cat) => ['id' => $cat->id, 'nome' => $cat->nome, 'cor' => $cat->cor])
                ->values();
            $cardapio = CardapioItem::with('categoria')
                ->orderBy('nome')
                ->get();
            return ['categorias' => $categorias, 'cardapio' => $cardapio];
        });
        $categorias = $cached['categorias'];
        $cardapio   = $cached['cardapio'];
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


    public function adicionarItem(AdicionarItemRequest $request, Pedido $pedido)
    {
        if (!Caixa::hasCaixaAberto()) {
            return response()->json(['success' => false, 'message' => 'É necessário abrir o caixa antes de fazer vendas.'], 403);
        }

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

                // Otimizado: calcula o novo total em PHP (sem SUM query)
                $this->atualizarTotalPedido($pedido, $valorTotal);

                // Só imprime se for a primeira criação (não em combinação)
                // ImprimirComandaJob::dispatch($pedido->id); ← removido para evitar reimpressão em combinação

                $pedido->load('itens.item');
                return response()->json(['success' => true, 'pedido' => $pedido]);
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
        // DashboardUpdatedEvent removido: queries pesadas são desnecessárias no PDV,
        // pois o dashboard tem seu próprio canal de broadcast separado.

        // Otimizado: calcula o novo total em PHP (sem SUM query)
        $this->atualizarTotalPedido($pedido, $valorTotal);

        // Imprime automaticamente o item recém-adicionado (apenas itens NOVOS, não combinados)
        ImprimirComandaJob::dispatch($pedido->id);

        $pedido->load('itens.item');
        return response()->json(['success' => true, 'pedido' => $pedido]);
    }

    public function updateItem(AtualizarItemRequest $request, PedidoItem $item)
    {
        $observacoes = $request->observacoes ? trim($request->observacoes) : null;
        $item->update(['observacoes' => $observacoes]);

        broadcast(new PedidoItemAtualizadoEvent($item->pedido, $item->fresh(), 'atualizado'));

        $pedido = $item->pedido;
        $pedido->load('itens.item');
        return response()->json(['success' => true, 'pedido' => $pedido]);
    }

    public function updateQuantidade(AtualizarQuantidadeRequest $request, PedidoItem $item)
    {
        if (!Caixa::hasCaixaAberto()) {
            return response()->json(['success' => false, 'message' => 'É necessário abrir o caixa antes de fazer vendas.'], 403);
        }

        $novoValorTotal = $item->preco_unitario * $request->quantidade;
        $diferencaTotal = $novoValorTotal - $item->valor_total;

        $item->update([
            'quantidade' => $request->quantidade,
            'valor_total' => $novoValorTotal,
        ]);

        // Otimizado: calcula a diferença em PHP (sem SUM query)
        $pedido = $item->pedido;
        $this->atualizarTotalPedido($pedido, $diferencaTotal);

        broadcast(new PedidoItemAtualizadoEvent($pedido, $item->fresh(), 'atualizado'));

        $pedido->load('itens.item');
        return response()->json(['success' => true, 'pedido' => $pedido]);
    }

    public function removerItem(CancelarItemRequest $request, PedidoItem $item)
    {
        if (!Caixa::hasCaixaAberto()) {
            return response()->json(['success' => false, 'message' => 'É necessário abrir o caixa antes de fazer vendas.'], 403);
        }

        if ($item->status_kds !== 'pendente') {
            return response()->json(['success' => false, 'message' => 'Este item já está em preparo e não pode ser removido.'], 422);
        }

        $pedido = $item->pedido;
        $valorRemovido = $item->valor_total;
        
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

        // Otimizado: subtrai o valor em PHP
        $this->atualizarTotalPedido($pedido, -$valorRemovido);

        $pedido->load('itens.item');
        return response()->json(['success' => true, 'pedido' => $pedido]);
    }


    public function cancelarItem(CancelarItemRequest $request, PedidoItem $item)
    {
        if (!Caixa::hasCaixaAberto()) {
            return response()->json(['success' => false, 'message' => 'É necessário abrir o caixa antes de fazer vendas.'], 403);
        }

        if ($item->status_kds !== 'pendente') {
            return response()->json(['success' => false, 'message' => 'Este item já está em preparo e não pode ser cancelado.'], 422);
        }

        $pedido = $item->pedido;
        $valorRemovido = $item->valor_total;
        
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

        // Otimizado: subtrai o valor em PHP
        $this->atualizarTotalPedido($pedido, -$valorRemovido);

        $pedido->load('itens.item');
        return response()->json(['success' => true, 'pedido' => $pedido]);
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
            // Última comanda: libera a mesa, encerra o atendimento e desagrega
            $mesaPrincipal = $mesa->mesaAgrupada;

            $mesa->update([
                'status' => 'livre',
                'mesa_agrupada_id' => null,
                'is_principal' => false,
            ]);

            if ($mesaPrincipal) {
                $outrasAgrupadas = Mesa::where('mesa_agrupada_id', $mesaPrincipal->id)->count();
                if ($outrasAgrupadas === 0) {
                    $mesaPrincipal->update(['is_principal' => false]);
                }
            }

            \App\Models\Atendimento::where('mesa_id', $mesa->id)
                ->where('status', 'ativo')
                ->update(['status' => 'encerrado', 'encerrado_em' => now()]);

            broadcast(new DashboardUpdatedEvent($pedido->empresa_id));

        return redirect()->route('mesas.index')->with('success', 'Todas as comandas foram fechadas!');
        }

        // Ainda há comandas abertas: volta para o PDV da mesa
        broadcast(new DashboardUpdatedEvent($pedido->empresa_id));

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
            
            $mesaPrincipal = $mesa->mesaAgrupada;
            $mesa->update([
                'status' => 'livre',
                'mesa_agrupada_id' => null,
                'is_principal' => false,
            ]);

            if ($mesaPrincipal) {
                $outrasAgrupadas = Mesa::where('mesa_agrupada_id', $mesaPrincipal->id)->count();
                if ($outrasAgrupadas === 0) {
                    $mesaPrincipal->update(['is_principal' => false]);
                }
            }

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

        broadcast(new DashboardUpdatedEvent(auth()->user()->empresa_id));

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
                
            // Se não tem mais nada, a mesa volta a ficar livre e desagrega
            if ($comandasAtivas === 0) {
                $mesaPrincipal = $mesa->mesaAgrupada;
                $mesa->update([
                    'status' => 'livre',
                    'mesa_agrupada_id' => null,
                    'is_principal' => false,
                ]);

                if ($mesaPrincipal) {
                    $outrasAgrupadas = Mesa::where('mesa_agrupada_id', $mesaPrincipal->id)->count();
                    if ($outrasAgrupadas === 0) {
                        $mesaPrincipal->update(['is_principal' => false]);
                    }
                }
                
                \App\Models\Atendimento::where('mesa_id', $mesa->id)
                    ->where('status', 'ativo')
                    ->update(['status' => 'encerrado', 'encerrado_em' => now()]);
            }
            
            return redirect()->route('mesas.index');
        }

        // Se tinha itens, não apaga, apenas volta
        return redirect()->route('mesas.index');
    }

    /**
     * Atualiza o total do pedido.
     * 
     * Se $diferenca for passado, calcula em PHP (mais rápido, sem SUM query).
     * Caso contrário, faz fallback para o SUM no banco (segurança).
     */
    private function atualizarTotalPedido(Pedido $pedido, ?float $diferenca = null): void
    {
        if ($diferenca !== null) {
            $pedido->increment('total', $diferenca);
        } else {
            $total = $pedido->itens()
                ->whereNull('cancelado_em')
                ->sum('valor_total');
            $pedido->update(['total' => $total]);
        }
    }
}
