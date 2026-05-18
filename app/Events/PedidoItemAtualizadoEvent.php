<?php

namespace App\Events;

use App\Models\Pedido;
use App\Models\PedidoItem;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PedidoItemAtualizadoEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $pedido;

    public $item;

    public $acao;

    public function __construct(Pedido $pedido, PedidoItem $item, string $acao = 'criado')
    {
        $this->pedido = $pedido;
        $this->item = $item;
        $this->acao = $acao;
    }

    public function broadcastOn(): array
    {
        $setor = $this->item->setor ?? 'cozinha';
        $empresaId = $this->pedido->empresa_id ?? $this->item->empresa_id;

        // Canal privado por empresa: apenas usuários autenticados da empresa
        // recebem eventos do KDS daquele setor.
        return [
            new PrivateChannel("empresa.{$empresaId}.kds.{$setor}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'pedido.atualizado';
    }

    public function broadcastWith(): array
    {
        return [
            'acao' => $this->acao,
            'pedido_id' => $this->pedido->id,
            'mesa_numero' => $this->pedido->mesa?->numero_mesa,
            'item' => [
                'id' => $this->item->id,
                'nome' => $this->item->item?->nome ?? 'Item',
                'quantidade' => $this->item->quantidade,
                'setor' => $this->item->setor,
                'status_kds' => $this->item->status_kds,
                'observacoes' => $this->item->observacoes,
            ],
            'timestamp' => now()->toIso8601String(),
        ];
    }
}
