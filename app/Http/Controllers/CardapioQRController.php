<?php

namespace App\Http\Controllers;

use App\Events\DashboardUpdatedEvent;
use App\Events\ItemStatusChangedEvent;
use App\Models\CardapioItem;
use App\Models\Categoria;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Inertia\Inertia;

class CardapioQRController extends Controller
{
    /**
     * Prefixo do cache do cardápio público.
     */
    private const CACHE_PREFIX = 'cardapio_';
    private const CACHE_TTL = 300; // 5 minutos

    /**
     * Cache key para o cardápio de uma empresa.
     */
    public static function cacheKey(int $empresaId): string
    {
        return self::CACHE_PREFIX . $empresaId . '_categorias';
    }

    /**
     * Invalida o cache do cardápio de uma empresa.
     */
    public static function forgetCache(int $empresaId): void
    {
        Cache::forget(self::cacheKey($empresaId));
    }

    /**
     * Exibe o cardápio digital para o cliente (público)
     */
    public function cardapio(string $codigo)
    {
        $mesa = Mesa::where('codigo_qr', $codigo)
            ->where('qr_ativo', true)
            ->first();

        if (!$mesa) {
            return Inertia::render('CardapioQR/Invalido', [
                'mensagem' => 'QR Code inválido ou mesa desativada.'
            ]);
        }

        $empresa = $mesa->empresa;

        // Cardápio cacheado por 5 minutos para reduzir consultas ao banco.
        // Invalida automaticamente quando produtos/categorias são alterados.
        $categorias = Cache::remember(self::cacheKey($empresa->id), self::CACHE_TTL, function () use ($empresa) {
            return Categoria::where('empresa_id', $empresa->id)
                ->with(['itens' => function ($query) use ($empresa) {
                    $query->where('empresa_id', $empresa->id)
                        ->where('visivel_cardapio', true)
                        ->orderBy('nome');
                }])
                ->orderBy('nome')
                ->get();
        });

        // Buscar TODAS as comandas abertas da mesa (não apenas a primeira)
        $comandasAbertas = Pedido::where('mesa_id', $mesa->id)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->with('itens.item')
            ->orderBy('comanda_numero')
            ->get()
            ->map(fn($p) => [
                'id'             => $p->id,
                'comanda_numero' => $p->comanda_numero,
                'comanda_nome'   => $p->comanda_nome,
                'label'          => $p->comanda_nome ?: "Comanda {$p->comanda_numero}",
                'total'          => $p->total,
                'itens'          => $p->itens,
            ]);

        // Primeira comanda ativa (compat. com código legado)
        $pedidoAberto = $comandasAbertas->first();

        return Inertia::render('CardapioQR/Cardapio', [
            'mesa'          => $mesa,
            'empresa'       => [
                'nome'     => $empresa->nome,
                'logo'     => $empresa->logo,
                'telefone' => $empresa->telefone,
            ],
            'categorias'    => $categorias,
            'pedidoAberto'  => $pedidoAberto,
            'comandas'      => $comandasAbertas,   // ← NOVO: lista de comandas para seleção
            'codigo'        => $codigo,
        ]);
    }

    /**
     * Adiciona item ao pedido via QR Code
     */
    public function adicionarItem(Request $request, string $codigo)
    {
        $request->validate([
            'produto_id'   => 'required|uuid',
            'quantidade'   => 'required|integer|min:1|max:20',
            'observacoes'  => 'nullable|string|max:500',
            'modificacoes' => 'nullable|array',
            'pedido_id'    => 'nullable|uuid',   // ← NOVO: comanda específica do cliente
        ]);

        $mesa = Mesa::where('codigo_qr', $codigo)
            ->where('qr_ativo', true)
            ->firstOrFail();

        $pedidoIdSolicitado = $request->pedido_id;

        // Busca ou cria o pedido dentro de uma transação com lock para evitar duplicatas
        $pedido = \Illuminate\Support\Facades\DB::transaction(function () use ($request, $mesa, $pedidoIdSolicitado) {
            
            // Bloqueia a linha da mesa para evitar race condition na criação simultânea
            $mesaLocked = \App\Models\Mesa::lockForUpdate()->find($mesa->id);

            // 1) Se o cliente informou explicitamente a comanda (múltiplas comandas), usa ela
            if ($pedidoIdSolicitado) {
                $pedido = Pedido::where('id', $pedidoIdSolicitado)
                    ->where('mesa_id', $mesaLocked->id)
                    ->whereIn('status', ['pendente', 'em_preparo'])
                    ->first();

                if ($pedido) return $pedido;
            }

            // 2) Busca a única comanda aberta existente
            $pedido = Pedido::where('mesa_id', $mesaLocked->id)
                ->whereIn('status', ['pendente', 'em_preparo'])
                ->first();

            if ($pedido) return $pedido;

            // 3) Nenhuma comanda aberta: cria a primeira via QR Code
            $pedido = Pedido::create([
                'mesa_id'        => $mesaLocked->id,
                'empresa_id'     => $mesaLocked->empresa_id,
                'origem'         => 'qr_code',
                'status'         => 'pendente',
                'total'          => 0,
                'comanda_numero' => 1,
                'comanda_nome'   => null,
            ]);

            // Marca a mesa como ocupada
            $mesaLocked->update(['status' => 'ocupada']);

            return $pedido;
        });


        $produto = CardapioItem::findOrFail($request->produto_id);

        // Tratar modificacoes
        $observacoesFinal = $request->observacoes;
        if ($request->modificacoes && is_array($request->modificacoes) && count($request->modificacoes) > 0) {
            $obsModificacoes = implode(', ', $request->modificacoes);
            $observacoesFinal = $observacoesFinal ? $observacoesFinal . "\nMods: " . $obsModificacoes : "Mods: " . $obsModificacoes;
        }

        // Criar item do pedido
        $item = PedidoItem::create([
            'empresa_id'     => $mesa->empresa_id,
            'pedido_id'      => $pedido->id,
            'item_id'        => $produto->id,
            'quantidade'     => $request->quantidade,
            'preco_unitario' => $produto->preco,
            'observacoes'    => $observacoesFinal,
            'setor'          => $produto->setor ?? 'cozinha',
            'status_kds'     => 'pendente',
            'valor_total'    => $produto->preco * $request->quantidade,
        ]);

        // Atualizar total do pedido (apenas itens não cancelados)
        $pedido->total = PedidoItem::where('pedido_id', $pedido->id)
            ->whereNull('cancelado_em')
            ->sum('valor_total');
        $pedido->save();

        // Disparar evento para KDS (WebSocket)
        broadcast(new \App\Events\PedidoItemAtualizadoEvent($pedido, $item, 'criado'));
        broadcast(new ItemStatusChangedEvent($item));
        broadcast(new DashboardUpdatedEvent($mesa->empresa_id));

        return response()->json([
            'success'  => true,
            'mensagem' => 'Item adicionado com sucesso!',
            'pedido'   => $pedido->load('itens.item'),
        ]);
    }

    /**
     * Verifica status do pedido
     */
    public function statusPedido(string $codigo)
    {
        $mesa = Mesa::where('codigo_qr', $codigo)->firstOrFail();

        $pedido = Pedido::where('mesa_id', $mesa->id)
            ->whereIn('status', ['pendente', 'em_preparo', 'pago', 'fechado'])
            ->with('itens.item')
            ->latest()
            ->first();

        return response()->json([
            'pedido' => $pedido,
            'mesa' => $mesa->only(['id', 'nome', 'numero']),
        ]);
    }

    /**
     * Solicitar conta
     */
    public function solicitarConta(Request $request, string $codigo)
    {
        $mesa = Mesa::where('codigo_qr', $codigo)->firstOrFail();

        $query = Pedido::where('mesa_id', $mesa->id)
            ->whereIn('status', ['pendente', 'em_preparo']);
            
        if ($request->filled('pedido_id')) {
            $query->where('id', $request->pedido_id);
        }
            
        $pedido = $query->first();

        if ($pedido) {
            // Notificar garçom via WebSocket
            broadcast(new \App\Events\ContaSolicitadaEvent($pedido))->toOthers();
        }

        return response()->json([
            'success' => true,
            'mensagem' => 'Garçom chamado! Aguarde um momento.',
        ]);
    }

    /**
     * Gerar QR Code para uma mesa (admin)
     */
    public function gerarQR(Request $request, Mesa $mesa)
    {
        if (!$mesa->codigo_qr) {
            $codigo = 'M' . $mesa->numero_mesa . strtoupper(Str::random(6));
            
            $mesa->update([
                'codigo_qr' => $codigo,
                'qr_ativo' => true,
                'link_qr' => url('/cardapio/' . $codigo),
            ]);
        }

        return redirect()->back()
            ->with('success', 'QR Code gerado com sucesso!');
    }

    /**
     * Imprimir/Baixar o QR Code
     */
    public function imprimirQR(Mesa $mesa)
    {
        if (!$mesa->codigo_qr) {
            abort(404, 'QR Code não gerado para esta mesa.');
        }

        $url = url('/cardapio/' . $mesa->codigo_qr);
        $qrCode = \SimpleSoftwareIO\QrCode\Facades\QrCode::format('svg')
            ->size(400)
            ->generate($url);

        return response($qrCode)->header('Content-Type', 'image/svg+xml');
    }

    /**
     * Ativar/Desativar QR Code
     */
    public function toggleQR(Mesa $mesa)
    {
        $mesa->update(['qr_ativo' => !$mesa->qr_ativo]);

        return redirect()->back()
            ->with('success', 'QR Code ' . ($mesa->qr_ativo ? 'ativado' : 'desativado') . ' com sucesso!');
    }

    /**
     * Tela de Gerenciamento de QR Codes para Impressão
     */
    public function gerenciar()
    {
        // Forçar o escopo da empresa mesmo para SuperAdmin para evitar duplicatas de teste
        $empresaId = auth()->user()->empresa_id;
        $mesas = Mesa::where('empresa_id', $empresaId)->orderBy('numero_mesa')->get();

        return Inertia::render('Mesas/QrCodes', [
            'mesas' => $mesas,
        ]);
    }

    /**
     * Tela de Impressão em Lote
     */
    public function imprimirLote(Request $request)
    {
        $mesaIds = $request->input('mesas', []);
        $empresaId = auth()->user()->empresa_id;
        
        $query = Mesa::where('empresa_id', $empresaId)
            ->where('qr_ativo', true)
            ->orderBy('numero_mesa');
        
        if (!empty($mesaIds) && $mesaIds !== 'todas') {
            $query->whereIn('id', explode(',', $mesaIds));
        }

        $mesas = $query->get()->map(function ($mesa) {
            // Gerar o SVG do QR Code usando a URL dinâmica
            $qrSvg = null;
            if ($mesa->codigo_qr) {
                $url = url('/cardapio/' . $mesa->codigo_qr);
                $qrSvg = \SimpleSoftwareIO\QrCode\Facades\QrCode::format('svg')
                    ->size(400)
                    ->margin(0)
                    ->generate($url);
                // Converter para base64 para evitar problemas de renderização no React
                $qrSvg = 'data:image/svg+xml;base64,' . base64_encode($qrSvg);
            }

            return [
                'id' => $mesa->id,
                'numero_mesa' => $mesa->numero_mesa,
                'link_qr' => url('/cardapio/' . $mesa->codigo_qr),
                'qr_svg' => $qrSvg,
            ];
        });

        return Inertia::render('Mesas/PrintQr', [
            'mesas' => $mesas,
            'empresa' => \App\Helpers\EmpresaHelper::getAll()
        ]);
    }
}
