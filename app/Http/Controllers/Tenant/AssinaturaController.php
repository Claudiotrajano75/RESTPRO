<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Plano;
use App\Services\PagamentoService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AssinaturaController extends Controller
{
    protected $pagamentoService;

    public function __construct(PagamentoService $pagamentoService)
    {
        $this->pagamentoService = $pagamentoService;
    }

    public function index()
    {
        $empresa = auth()->user()->empresa;
        $assinatura = $empresa->assinatura;
        $planoAtual = $assinatura?->plano;
        
        $planos = Plano::where('ativo', true)
            ->orderBy('ordem')
            ->get();
 
        return Inertia::render('Tenant/Assinatura/Index', [
            'empresa' => array_merge(\App\Helpers\EmpresaHelper::getAll(), [
                'is_trial' => $empresa->is_trial,
            ]),
            'assinatura' => $assinatura,
            'planoAtual' => $planoAtual,
            'planos' => $planos,
        ]);
    }
 
    public function checkout(Request $request, Plano $plano)
    {
        $empresa = auth()->user()->empresa;
        
        // Gerar pagamento PIX
        $dadosPagamento = $this->pagamentoService->gerarPix($empresa, $plano);
 
        return Inertia::render('Tenant/Assinatura/Checkout', [
            'empresa' => array_merge(\App\Helpers\EmpresaHelper::getAll(), [
                'is_trial' => $empresa->is_trial,
            ]),
            'plano' => $plano,
            'pixCode' => $dadosPagamento['pix_code'],
            'qrCode' => $dadosPagamento['qr_code'],
            'valor' => $dadosPagamento['valor'],
            'expiracao' => $dadosPagamento['expiracao'],
            'assinaturaId' => $dadosPagamento['assinatura_id'],
        ]);
    }

    public function confirmarPagamento(Request $request)
    {
        $request->validate([
            'assinatura_id' => 'required|uuid',
        ]);

        $assinatura = auth()->user()->empresa->assinaturas()
            ->where('id', $request->assinatura_id)
            ->firstOrFail();

        // Em produção, verificar com a API do gateway
        // Por enquanto, simulamos confirmação
        $assinatura->update([
            'status' => 'ativa',
            'gateway_status' => 'approved',
        ]);

        return redirect()->route('assinatura.index')
            ->with('success', 'Pagamento confirmado! Sua assinatura está ativa.');
    }
}
