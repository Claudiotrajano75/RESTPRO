<?php

namespace App\Services;

use App\Models\Assinatura;
use App\Models\Empresa;
use App\Models\Plano;
use Illuminate\Support\Facades\Log;

class PagamentoService
{
    /**
     * Gera um pagamento PIX (simulado - para produção integrar com MercadoPago/Stripe)
     */
    public function gerarPix(Empresa $empresa, Plano $plano): array
    {
        $valor = $plano->preco_mensal;
        
        // Em produção, aqui seria a integração com a API do gateway
        // Por enquanto, criamos um PIX simulado
        $pixCode = 'PIX_' . strtoupper(uniqid());
        
        // Criar assinatura como "pendente"
        $assinatura = Assinatura::create([
            'empresa_id' => $empresa->id,
            'plano_id' => $plano->id,
            'status' => 'pendente',
            'inicio' => now(),
            'vencimento' => now()->addMonth(),
            'gateway' => 'pix',
            'gateway_id' => $pixCode,
            'gateway_status' => 'pending',
            'valor' => $valor,
        ]);

        return [
            'assinatura_id' => $assinatura->id,
            'pix_code' => $pixCode,
            'qr_code' => $this->gerarQRCodePIX($pixCode, $valor, $empresa->nome),
            'valor' => $valor,
            'expiracao' => now()->addHours(24)->toDateTimeString(),
        ];
    }

    /**
     * Confirma um pagamento (chamado pelo webhook)
     */
    public function confirmarPagamento(string $gatewayId): ?Assinatura
    {
        $assinatura = Assinatura::where('gateway_id', $gatewayId)
            ->where('status', 'pendente')
            ->first();

        if (!$assinatura) {
            Log::warning('Assinatura não encontrada para confirmação: ' . $gatewayId);
            return null;
        }

        $assinatura->update([
            'status' => 'ativa',
            'gateway_status' => 'approved',
            'inicio' => now(),
            'vencimento' => now()->addMonth(),
        ]);

        // Atualizar empresa
        $assinatura->empresa->update([
            'ativa' => true,
        ]);

        Log::info('Pagamento confirmado: ' . $gatewayId);

        return $assinatura;
    }

    /**
     * Cancela uma assinatura
     */
    public function cancelarAssinatura(Assinatura $assinatura, string $motivo = ''): bool
    {
        $assinatura->update([
            'status' => 'cancelada',
            'cancelada_em' => now(),
            'motivo_cancelamento' => $motivo,
        ]);

        Log::info('Assinatura cancelada: ' . $assinatura->id);

        return true;
    }

    /**
     * Renova assinatura automática
     */
    public function renovarAssinatura(Assinatura $assinatura): ?Assinatura
    {
        if (!$assinatura->isVencida()) {
            return null;
        }

        // Criar nova assinatura baseada na anterior
        $novaAssinatura = Assinatura::create([
            'empresa_id' => $assinatura->empresa_id,
            'plano_id' => $assinatura->plano_id,
            'status' => 'ativa',
            'inicio' => now(),
            'vencimento' => now()->addMonth(),
            'gateway' => $assinatura->gateway,
            'valor' => $assinatura->valor,
        ]);

        return $novaAssinatura;
    }

    /**
     * Gera dados do QR Code PIX (simulado)
     */
    private function gerarQRCodePIX(string $codigo, float $valor, string $nome): string
    {
        // Em produção, isso seria a string do PIX gerada pela API do banco/gateway
        return base64_encode(json_encode([
            'codigo' => $codigo,
            'valor' => $valor,
            'nome' => $nome,
            'timestamp' => now()->timestamp,
        ]));
    }
}
