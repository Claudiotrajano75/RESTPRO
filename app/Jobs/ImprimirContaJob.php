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

class ImprimirContaJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $pedidoId;
    protected string $tipo;

    /**
     * Create a new job instance.
     */
    public function __construct(int|string $pedidoId, string $tipo = 'conferencia')
    {
        $this->pedidoId = $pedidoId;
        $this->tipo     = $tipo;
    }

    /**
     * Execute the job.
     */
    public function handle(ImpressaoService $impressaoService): void
    {
        try {
            $pedido = Pedido::find($this->pedidoId);

            if ($pedido) {
                $impressaoService->imprimirConta($pedido, null, 9100, $this->tipo);
            }
        } catch (\Exception $e) {
            Log::error('Erro ao imprimir conta/confer\u00eancia via Job: ' . $e->getMessage());
        }
    }
}
