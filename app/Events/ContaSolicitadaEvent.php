<?php

namespace App\Events;

use App\Models\Pedido;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ContaSolicitadaEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $pedido;

    public function __construct(Pedido $pedido)
    {
        $this->pedido = $pedido;
    }

    public function broadcastOn(): array
    {
        $empresaId = $this->pedido->empresa_id;

        // Canal público escopado por empresa: o app do garçom (sem auth Laravel)
        // se inscreve neste canal isolado por empresa para receber alertas
        // de "cliente solicitou a conta".
        return [
            new Channel("empresa.{$empresaId}.garcom-alertas"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'conta.solicitada';
    }

    public function broadcastWith(): array
    {
        $mesa = $this->pedido->mesa;
        return [
            'pedido_id' => $this->pedido->id,
            'mesa_id' => $mesa->id,
            'mesa_numero' => $mesa->numero_mesa,
            'mesa_nome' => $mesa->nome ?? null,
            'comanda_nome' => $this->pedido->comanda_nome,
            'comanda_numero' => $this->pedido->comanda_numero,
            'total' => $this->pedido->total,
            'timestamp' => now()->toIso8601String(),
        ];
    }
}
