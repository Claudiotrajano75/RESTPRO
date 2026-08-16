<?php

namespace App\Jobs;

use App\Models\Pedido;
use App\Services\ImpressaoService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ImprimirComandaJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $pedidoId;

    /**
     * Create a new job instance.
     */
    public function __construct(int|string $pedidoId)
    {
        $this->pedidoId = $pedidoId;
    }

    /**
     * Execute the job.
     */
    public function handle(ImpressaoService $impressaoService): void
    {
        try {
            $pedido = Pedido::find($this->pedidoId);
            
            if ($pedido) {
                $impressaoService->imprimirComandaPorSetor($pedido);
            }
        } catch (\Exception $e) {
            Log::error('Erro ao imprimir comanda via Job: ' . $e->getMessage());
        }
    }
}
