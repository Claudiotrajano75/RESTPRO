<?php

namespace App\Http\Controllers;

use App\Services\PagamentoService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    protected $pagamentoService;

    public function __construct(PagamentoService $pagamentoService)
    {
        $this->pagamentoService = $pagamentoService;
    }

    /**
     * Webhook genérico para gateways de pagamento
     */
    public function handle(Request $request, string $gateway)
    {
        Log::info("Webhook recebido de {$gateway}: " . json_encode($request->all()));

        switch ($gateway) {
            case 'mercadopago':
                return $this->handleMercadoPago($request);
            case 'stripe':
                return $this->handleStripe($request);
            case 'asaas':
                return $this->handleAsaas($request);
            default:
                return response()->json(['error' => 'Gateway não suportado'], 400);
        }
    }

    private function handleMercadoPago(Request $request)
    {
        $data = $request->all();
        
        // Verificar assinatura do webhook (em produção)
        // $signature = $request->header('X-Hub-Signature');
        
        if (isset($data['data']['id'])) {
            $gatewayId = $data['data']['id'];
            
            if ($data['action'] === 'payment.updated' || $data['action'] === 'payment.created') {
                $assinatura = $this->pagamentoService->confirmarPagamento($gatewayId);
                
                if ($assinatura) {
                    return response()->json(['status' => 'success']);
                }
            }
        }

        return response()->json(['status' => 'ignored']);
    }

    private function handleStripe(Request $request)
    {
        $event = $request->all();
        
        if ($event['type'] === 'invoice.payment_succeeded') {
            $gatewayId = $event['data']['object']['id'] ?? null;
            
            if ($gatewayId) {
                $this->pagamentoService->confirmarPagamento($gatewayId);
            }
        }

        return response()->json(['status' => 'success']);
    }

    private function handleAsaas(Request $request)
    {
        $data = $request->all();
        
        if ($data['event'] === 'PAYMENT_RECEIVED' || $data['event'] === 'PAYMENT_CONFIRMED') {
            $gatewayId = $data['payment']['id'] ?? null;
            
            if ($gatewayId) {
                $this->pagamentoService->confirmarPagamento($gatewayId);
            }
        }

        return response()->json(['status' => 'success']);
    }
}
