<?php

namespace App\Events;

use App\Models\PedidoItem;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ItemStatusChangedEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    /**
     * Código QR da mesa (ex: M5XK2L9) — usado como nome do canal público.
     */
    public string $codigoMesa;

    /**
     * Dados do item que teve status alterado.
     */
    public array $itemData;

    /**
     * Dados resumidos do pedido.
     */
    public array $pedidoData;

    public function __construct(PedidoItem $item)
    {
        $pedido = $item->pedido;
        $mesa   = $pedido?->mesa;

        $this->codigoMesa = $mesa?->codigo_qr ?? '';

        $this->itemData = [
            'id'          => $item->id,
            'nome'        => $item->item?->nome ?? 'Item',
            'quantidade'  => $item->quantidade,
            'setor'       => $item->setor,
            'status_kds'  => $item->status_kds,
            'observacoes' => $item->observacoes,
        ];

        $this->pedidoData = [
            'id'         => $pedido?->id,
            'total'      => (float) ($pedido?->total ?? 0),
            'status'     => $pedido?->status,
            'mesa_numero' => $mesa?->numero_mesa,
        ];
    }

    /**
     * Canal público por mesa (codigo_qr). Qualquer pessoa com o QR code
     * pode escutar este canal — o próprio código funciona como "senha"
     * de acesso, já que é único e só quem tem o QR impresso o conhece.
     */
    public function broadcastOn(): array
    {
        if (empty($this->codigoMesa)) {
            return [];
        }

        return [
            new Channel("mesa.{$this->codigoMesa}.status"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'item.status.changed';
    }

    public function broadcastWith(): array
    {
        return [
            'acao'     => $this->itemData['status_kds'],
            'item'     => $this->itemData,
            'pedido'   => $this->pedidoData,
            'timestamp' => now()->toIso8601String(),
        ];
    }
}
