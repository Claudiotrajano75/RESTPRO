<?php

namespace App\Http\Controllers;

use App\Events\DashboardUpdatedEvent;
use App\Events\PedidoItemAtualizadoEvent;
use App\Models\Atendimento;
use App\Models\Caixa;
use App\Models\CardapioItem;
use App\Models\Pedido;
use App\Models\PedidoItem;
use App\Scopes\EmpresaScope;
use App\Services\ImpressaoService;
use App\Jobs\ImprimirComandaJob;
use Illuminate\Http\Request;

class GarcomAppController extends Controller
{
    public function __construct(private ImpressaoService $impressao) {}

    /**
     * Retorna o id do garcom autenticado na sessao, ou null.
     */
    private function garcomId(): ?string
    {
        return session('garcom_id');
    }

    /**
     * Retorna o empresa_id do garcom logado na sessao. Usado para validar
     * que o garcom so opera em recursos da propria empresa, mesmo em rotas
     * publicas (sem auth web). Defesa critica de multi-tenancy.
     */
    private function garcomEmpresaId(): ?string
    {
        $sessionEmpresa = session('garcom_empresa_id');
        if ($sessionEmpresa) {
            return (string) $sessionEmpresa;
        }

        // Fallback para sessoes antigas (anteriores ao fix do login):
        // resolve pelo proprio user.
        $garcomId = $this->garcomId();
        if (! $garcomId) {
            return null;
        }

        return optional(\App\Models\User::find($garcomId))->empresa_id;
    }

    /**
     * Aborta com 403 se o recurso nao pertence a empresa do garcom logado.
     */
    private function garantirMesmaEmpresa($recurso): void
    {
        if (! $recurso || ! property_exists($recurso, 'empresa_id') && ! isset($recurso->empresa_id)) {
            return;
        }

        $empresaGarcom = $this->garcomEmpresaId();
        if (! $empresaGarcom) {
            abort(403, 'Sessao do garcom invalida.');
        }

        if ((string) $recurso->empresa_id !== (string) $empresaGarcom) {
            abort(403, 'Recurso de outra empresa.');
        }
    }

    public function adicionarItem(Request $request, Pedido $pedido)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $garcomId = session('garcom_id');

        if (! $garcomId) {
            return back()->with('error', 'Você precisa estar logado!');
        }

        $this->garantirMesmaEmpresa($pedido);

        if (! $pedido->garcom_id) {
            $pedido->update(['garcom_id' => $garcomId]);
        }

        $mesa = $pedido->mesa;

        $atendimento = Atendimento::withoutGlobalScopes()
            ->where('mesa_id', $mesa->id)
            ->where('status', 'ativo')
            ->whereNull('encerrado_em')
            ->first();

        if ($atendimento && (string) $atendimento->garcom_id !== (string) $garcomId) {
            return back()->with('error', 'Esta mesa está sendo atendida por outro garçom!');
        }

        if (! $atendimento) {
            $atendimento = Atendimento::create([
                'garcom_id' => $garcomId,
                'mesa_id' => $mesa->id,
                'pedido_id' => $pedido->id,
                'status' => 'ativo',
                'empresa_id' => $mesa->empresa_id,
            ]);
        }

        $request->validate([
            'item_id' => 'required|exists:cardapio_itens,id',
            'quantidade' => 'required|integer|min:1|max:99',
            'observacoes' => 'nullable|string|max:255',
        ]);

        $cardapioItem = CardapioItem::findOrFail($request->item_id);

        $precoUnitario = $cardapioItem->preco;
        $valorTotal = $precoUnitario * $request->quantidade;

        if ($request->observacoes) {
            $novoItem = PedidoItem::create([
                'pedido_id' => $pedido->id,
                'empresa_id' => $pedido->empresa_id,
                'item_id' => $cardapioItem->id,
                'quantidade' => $request->quantidade,
                'preco_unitario' => $precoUnitario,
                'valor_total' => $valorTotal,
                'observacoes' => $request->observacoes,
                'setor' => $cardapioItem->setor ?? 'cozinha',
                'status_kds' => 'pendente',
            ]);
        } else {
            $itemExistente = PedidoItem::withoutGlobalScope(EmpresaScope::class)
                ->where('pedido_id', $pedido->id)
                ->where('item_id', $cardapioItem->id)
                ->whereNull('observacoes')
                ->first();

            if ($itemExistente) {
                $itemExistente->quantidade += $request->quantidade;
                $itemExistente->valor_total += $valorTotal;
                $itemExistente->save();
                $novoItem = $itemExistente;
            } else {
                $novoItem = PedidoItem::create([
                    'pedido_id' => $pedido->id,
                    'empresa_id' => $pedido->empresa_id,
                    'item_id' => $cardapioItem->id,
                    'quantidade' => $request->quantidade,
                    'preco_unitario' => $precoUnitario,
                    'valor_total' => $valorTotal,
                    'setor' => $cardapioItem->setor ?? 'cozinha',
                    'status_kds' => 'pendente',
                ]);
            }
        }

        $this->atualizarTotalPedido($pedido);

        broadcast(new PedidoItemAtualizadoEvent($pedido, $novoItem ?? $itemExistente, 'criado'));
        broadcast(new DashboardUpdatedEvent($pedido->empresa_id));

        // Impressão automática no setor do produto (assíncrona)
        try {
            ImprimirComandaJob::dispatch($pedido->id);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('Falha ao despachar impressao: ' . $e->getMessage());
        }

        return redirect()->back()->with('success', 'Item adicionado!');
    }

    public function removerItem(PedidoItem $item)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $garcomId = session('garcom_id');

        if (! $garcomId) {
            return back()->with('error', 'Você precisa estar logado!');
        }

        $this->garantirMesmaEmpresa($item);

        $pedido = $item->pedido;
        $mesa = $pedido->mesa;

        $atendimento = Atendimento::withoutGlobalScopes()
            ->where('mesa_id', $mesa->id)
            ->where('status', 'ativo')
            ->whereNull('encerrado_em')
            ->first();

        if ($atendimento && (string) $atendimento->garcom_id !== (string) $garcomId) {
            return back()->with('error', 'Esta mesa está sendo atendida por outro garçom!');
        }

        if ($item->status_kds !== 'pendente') {
            return back()->with('error', 'Este item já está em preparo e não pode ser removido!');
        }

        $item->update([
            'cancelado_em' => now(),
            'motivo_cancelamento' => 'Cancelado pelo garçom',
            'cancelado_por' => $garcomId,
        ]);
        $this->atualizarTotalPedido($pedido);

        broadcast(new DashboardUpdatedEvent($pedido->empresa_id));

        return redirect()->back();
    }

    public function fecharPedido(Pedido $pedido)
    {
        if (!Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $garcomId = session('garcom_id');

        if (! $garcomId) {
            return back()->with('error', 'Você precisa estar logado!');
        }

        $this->garantirMesmaEmpresa($pedido);

        $mesa = $pedido->mesa;

        $atendimento = Atendimento::withoutGlobalScopes()
            ->where('mesa_id', $mesa->id)
            ->where('status', 'ativo')
            ->whereNull('encerrado_em')
            ->first();

        if ($atendimento && (string) $atendimento->garcom_id !== (string) $garcomId) {
            return back()->with('error', 'Esta mesa está sendo atendida por outro garçom!');
        }

        $itensEmPreparo = $pedido->itens()
            ->whereNull('cancelado_em')
            ->whereIn('status_kds', ['pendente', 'em_preparo'])
            ->count();

        if ($itensEmPreparo > 0) {
            return back()->with('error', "Existem {$itensEmPreparo} item(ns) ainda não preparados. Aguarde a cozinha/bar finalizar antes de fechar a comanda.");
        }

        $pedido->update(['status' => 'pago']);

        // Só libera a mesa se não houver mais comandas abertas
        $comandasAbertas = Pedido::where('mesa_id', $mesa->id)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->count();

        if ($comandasAbertas === 0) {
            $mesa->update(['status' => 'livre']);

            if ($atendimento) {
                $atendimento->update(['status' => 'encerrado', 'encerrado_em' => now()]);
            }
        }

        broadcast(new DashboardUpdatedEvent($pedido->empresa_id));

        return redirect()->route('garcom.app.index')->with('success', 'Comanda fechada!');
    }

    private function atualizarTotalPedido(Pedido $pedido)
    {
        $total = $pedido->itens()
            ->whereNull('cancelado_em')
            ->sum('valor_total');
        $pedido->update(['total' => $total]);
    }

    /**
     * Cria uma nova comanda dentro de uma mesa já ocupada
     */
    public function novaComanda(Request $request, \App\Models\Mesa $mesa)
    {
        if (!\App\Models\Caixa::hasCaixaAberto()) {
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $garcomId = session('garcom_id');
        if (!$garcomId) {
            return back()->with('error', 'Você precisa estar logado!');
        }

        $this->garantirMesmaEmpresa($mesa);

        $request->validate([
            'comanda_nome' => 'nullable|string|max:100',
        ]);

        // Transação com lock para evitar dois garçons criando a mesma comanda
        $pedido = \Illuminate\Support\Facades\DB::transaction(function () use ($request, $mesa, $garcomId) {
            // Calcula o próximo número dentro da transação (lock evita números iguais)
            $numeroComanda = \App\Models\Pedido::where('mesa_id', $mesa->id)
                ->lockForUpdate()
                ->max('comanda_numero') + 1;

            return \App\Models\Pedido::create([
                'mesa_id'        => $mesa->id,
                'empresa_id'     => $mesa->empresa_id,
                'garcom_id'      => $garcomId,
                'status'         => 'pendente',
                'total'          => 0,
                'origem'         => 'garcom',
                'comanda_numero' => $numeroComanda,
                'comanda_nome'   => $request->comanda_nome ?: null,
            ]);
        });

        return redirect()->route('garcom.app.pedido', $pedido->id)
            ->with('success', 'Nova comanda criada: ' . $pedido->label_comanda . '!');
    }

    /**
     * Abre a primeira comanda de uma mesa livre (com nome opcional)
     */
    public function abrirMesa(Request $request, \App\Models\Mesa $mesa)
    {
        \Illuminate\Support\Facades\Log::info('abrirMesa chamado', [
            'mesa_id' => $mesa->id,
            'garcom_id' => session('garcom_id'),
            'caixa_aberto' => \App\Models\Caixa::hasCaixaAberto(),
        ]);

        if (!\App\Models\Caixa::hasCaixaAberto()) {
            \Illuminate\Support\Facades\Log::warning('abrirMesa: caixa NÃO aberto');
            return back()->with('error', 'É necessário abrir o caixa antes de fazer vendas.');
        }

        $garcomId = session('garcom_id');
        if (!$garcomId) {
            \Illuminate\Support\Facades\Log::warning('abrirMesa: garcom_id NÃO encontrado na sessão');
            return redirect()->route('garcom.login');
        }

        $this->garantirMesmaEmpresa($mesa);

        $request->validate([
            'comanda_nome' => 'nullable|string|max:100',
        ]);

        // Usa transação com lock para evitar duplicatas por clique duplo ou requisições paralelas
        $pedido = \Illuminate\Support\Facades\DB::transaction(function () use ($request, $mesa, $garcomId) {
            // Bloqueia a linha da mesa para evitar race condition
            $mesaLocked = \App\Models\Mesa::lockForUpdate()->find($mesa->id);

            // Verifica se já existe alguma comanda aberta
            $pedidoExistente = \App\Models\Pedido::where('mesa_id', $mesaLocked->id)
                ->whereIn('status', ['pendente', 'em_preparo'])
                ->first();

            if ($pedidoExistente) {
                // Já existe — retorna ela (evita duplicata)
                return $pedidoExistente;
            }

            $pedido = \App\Models\Pedido::create([
                'mesa_id'        => $mesaLocked->id,
                'empresa_id'     => $mesaLocked->empresa_id,
                'garcom_id'      => $garcomId,
                'status'         => 'pendente',
                'total'          => 0,
                'origem'         => 'garcom',
                'comanda_numero' => 1,
                'comanda_nome'   => $request->comanda_nome ?: null,
            ]);

            // Cria atendimento para o garçom que abriu a mesa
            Atendimento::create([
                'garcom_id' => $garcomId,
                'mesa_id'   => $mesaLocked->id,
                'pedido_id' => $pedido->id,
                'status'    => 'ativo',
                'empresa_id' => $mesaLocked->empresa_id,
            ]);

            $mesaLocked->update(['status' => 'ocupada']);

            return $pedido;
        });

        return redirect()->route('garcom.app.pedido', $pedido->id)
            ->with('success', 'Mesa aberta!');
    }
}
