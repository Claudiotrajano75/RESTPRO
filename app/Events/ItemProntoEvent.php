<?php

namespace App\Events;

use App\Models\PedidoItem;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ItemProntoEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public array $itemData;
    public array $pedidoData;
    public int $empresaId;

    public function __construct(PedidoItem $item)
    {
        $pedido = $item->pedido;
        $mesa   = $pedido?->mesa;

        $this->empresaId = (int) ($pedido->empresa_id ?? 0);

        $this->itemData = [
            'id'          => $item->id,
            'nome'        => $item->item?->nome ?? 'Item',
            'quantidade'  => $item->quantidade,
            'setor'       => $item->setor,
            'status_kds'  => $item->status_kds,
            'observacoes' => $item->observacoes,
        ];

        $this->pedidoData = [
            'id'          => $pedido?->id,
            'mesa_numero' => $mesa?->numero_mesa,
            'comanda_nome' => $pedido?->comanda_nome,
            'mesa_id'     => $mesa?->id,
        ];
    }

    /**
     * Canal público escopado por empresa para o painel do garçom.
     * O mesmo canal usado pelo ContaSolicitadaEvent.
     */
    public function broadcastOn(): array
    {
        if ($this->empresaId <= 0) {
            return [];
        }

        return [
            new Channel("empresa.{$this->empresaId}.garcom-alertas"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'item.pronto';
    }

    public function broadcastWith(): array
    {
        return [
            'item'      => $this->itemData,
            'pedido'    => $this->pedidoData,
            'timestamp' => now()->toIso8601String(),
        ];
    }
}
