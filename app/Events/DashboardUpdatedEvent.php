<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class DashboardUpdatedEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public array $stats;
    public int $empresaId;

    public function __construct(int $empresaId)
    {
        $this->empresaId = $empresaId;
        $this->stats = $this->loadStats($empresaId);
    }

    /**
     * Carrega os indicadores atuais do dashboard.
     */
    private function loadStats(int $empresaId): array
    {
        try {
            $pedidosDia = \App\Models\Pedido::whereDate('created_at', today())->count();
            $pedidosAbertos = \App\Models\Pedido::whereIn('status', ['pendente', 'em_preparo'])->count();

            $faturamentoDia = \App\Models\Pedido::whereDate('created_at', today())
                ->where('status', 'pago')
                ->sum('total');

            $ticketMedio = $pedidosDia > 0 ? round($faturamentoDia / $pedidosDia, 2) : 0;

            $mesasOcupadas = \App\Models\Mesa::where('status', 'ocupada')->count();

            $itensEmPreparo = \App\Models\PedidoItem::where('status_kds', 'em_preparo')
                ->whereHas('pedido', function ($q) {
                    $q->whereIn('status', ['pendente', 'em_preparo']);
                })->count();

            $estoqueBaixo = \App\Models\EstoqueItem::whereColumn('quantidade_atual', '<=', 'quantidade_minima')->count();

            $caixaAberto = \App\Models\Caixa::hasCaixaAberto();

            return [
                'faturamentoDia'  => number_format($faturamentoDia, 2, '.', ''),
                'pedidosDia'      => $pedidosDia,
                'pedidosAbertos'  => $pedidosAbertos,
                'ticketMedio'     => number_format($ticketMedio, 2, '.', ''),
                'mesasOcupadas'   => $mesasOcupadas,
                'itensEmPreparo'  => $itensEmPreparo,
                'estoqueBaixo'    => $estoqueBaixo,
                'caixaAberto'     => $caixaAberto,
                'timestamp'       => now()->toIso8601String(),
            ];
        } catch (\Exception $e) {
            return [
                'faturamentoDia' => '0.00',
                'pedidosDia'     => 0,
                'pedidosAbertos' => 0,
                'ticketMedio'    => '0.00',
                'mesasOcupadas'  => 0,
                'itensEmPreparo' => 0,
                'estoqueBaixo'   => 0,
                'caixaAberto'    => false,
                'timestamp'      => now()->toIso8601String(),
            ];
        }
    }

    /**
     * Canal privado por empresa — apenas usuários autenticados da empresa
     * recebem atualizações do dashboard.
     */
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel("empresa.{$this->empresaId}.dashboard"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'dashboard.updated';
    }

    public function broadcastWith(): array
    {
        return $this->stats;
    }
}
