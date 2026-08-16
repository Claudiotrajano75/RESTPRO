<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\Impressora;
use App\Models\ImpressoraPdv;
use App\Models\Pedido;
use App\Models\Setor;
use App\Services\ImpressaoService;
use App\Jobs\ImprimirComandaJob;
use App\Jobs\ImprimirContaJob;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ImpressaoController extends Controller
{
    public function __construct(private ImpressaoService $impressao) {}

    // ─── Tela de configuração de impressoras ─────────────────────────────────

    public function index()
    {
        $empresaId    = EmpresaHelper::getId();
        $impressoras  = Impressora::where('empresa_id', $empresaId)->orderBy('nome')->get();
        $setores      = Setor::with('impressora')->orderBy('ordem')->get();

        return Inertia::render('Impressao/Index', [
            'empresa'    => EmpresaHelper::getAll(),
            'impressoras' => $impressoras,
            'setores'    => $setores,
        ]);
    }

    // ─── CRUD de Impressoras ──────────────────────────────────────────────────

    public function storeImpressora(Request $request)
    {
        $validated = $request->validate([
            'nome'  => 'required|string|max:100',
            'ip'    => 'required|ip',
            'porta' => 'required|integer|min:1|max:65535',
            'tipo'  => 'required|in:pdv,setor',
            'ativa' => 'boolean',
        ]);

        $validated['empresa_id'] = EmpresaHelper::getId();

        Impressora::create($validated);

        return redirect()->back()->with('success', "Impressora '{$validated['nome']}' cadastrada!");
    }

    public function updateImpressora(Request $request, Impressora $impressora)
    {
        $validated = $request->validate([
            'nome'  => 'required|string|max:100',
            'ip'    => 'required|ip',
            'porta' => 'required|integer|min:1|max:65535',
            'tipo'  => 'required|in:pdv,setor',
            'ativa' => 'boolean',
        ]);

        $impressora->update($validated);

        return redirect()->back()->with('success', "Impressora '{$validated['nome']}' atualizada!");
    }

    public function destroyImpressora(Impressora $impressora)
    {
        $nome = $impressora->nome;
        $impressora->delete();

        return redirect()->back()->with('success', "Impressora '{$nome}' removida!");
    }

    // ─── Associar impressora a um setor ──────────────────────────────────────

    public function associarSetorImpressora(Request $request, Setor $setor)
    {
        $validated = $request->validate([
            'impressora_id' => 'nullable|exists:impressoras,id',
        ]);

        $setor->update(['impressora_id' => $validated['impressora_id']]);

        return redirect()->back()->with('success', "Setor '{$setor->nome}' atualizado!");
    }

    // ─── Testar impressora ────────────────────────────────────────────────────

    public function testarImpressoraById(Impressora $impressora)
    {
        $resultado = $this->impressao->testarImpressora($impressora->ip, $impressora->porta);
        return response()->json($resultado);
    }

    public function testarImpressoraPdv(Request $request)
    {
        $request->validate([
            'ip'    => 'required|ip',
            'porta' => 'required|integer|min:1|max:65535',
        ]);

        $resultado = $this->impressao->testarImpressora($request->ip, $request->porta);
        return response()->json($resultado);
    }

    // ─── Imprimir comanda (por setor, automático) ─────────────────────────────

    public function imprimirComanda(Request $request)
    {
        $request->validate([
            'pedido_id' => 'required|exists:pedidos,id',
        ]);

        $pedido = Pedido::findOrFail($request->pedido_id);

        $temImpressora = Setor::where('empresa_id', $pedido->empresa_id)
            ->where(function ($q) {
                $q->whereNotNull('impressora_id')
                  ->orWhere(fn ($q2) => $q2->where('impressora_ativa', true)->whereNotNull('impressora_ip'));
            })->exists();

        if (!$temImpressora) {
            return response()->json(['sucesso' => false, 'erro' => 'Nenhuma impressora de setor configurada.']);
        }

        try {
            ImprimirComandaJob::dispatch($request->pedido_id);
            return response()->json(['sucesso' => true, 'mensagem' => 'Impressão enviada com sucesso!']);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Erro ao despachar impressão de comanda: ' . $e->getMessage());
            return response()->json(['sucesso' => false, 'erro' => 'Falha ao enviar impressão']);
        }
    }

    // ─── Imprimir conferência/conta (impressora PDV) ──────────────────────────

    public function imprimirConta(Request $request)
    {
        $request->validate([
            'pedido_id' => 'required|exists:pedidos,id',
            'tipo'      => 'nullable|string|in:conferencia,comprovante',
        ]);

        $pedido = Pedido::findOrFail($request->pedido_id);
        $tipo   = $request->input('tipo', 'conferencia');

        $temImpressora = Impressora::where('empresa_id', $pedido->empresa_id)
            ->where('tipo', 'pdv')
            ->where('ativa', true)
            ->exists() 
            || ImpressoraPdv::where('empresa_id', $pedido->empresa_id)
            ->where('ativa', true)
            ->exists();

        if (!$temImpressora) {
            return response()->json(['sucesso' => false, 'erro' => 'Impressora do PDV não configurada.']);
        }

        try {
            ImprimirContaJob::dispatch($request->pedido_id, $tipo);
            return response()->json(['sucesso' => true, 'mensagem' => 'Impressão enviada com sucesso!']);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Erro ao despachar impressão de conta: ' . $e->getMessage());
            return response()->json(['sucesso' => false, 'erro' => 'Falha ao enviar impressão']);
        }
    }

    // ─── Rotas legadas (mantidas por compatibilidade) ─────────────────────────

    public function salvarImpressoraPdv(Request $request)
    {
        $validated = $request->validate([
            'nome'  => 'required|string|max:100',
            'ip'    => 'required|ip',
            'porta' => 'required|integer|min:1|max:65535',
            'ativa' => 'boolean',
        ]);

        $validated['empresa_id'] = EmpresaHelper::getId();

        ImpressoraPdv::updateOrCreate(
            ['empresa_id' => $validated['empresa_id']],
            $validated
        );

        return redirect()->back()->with('success', 'Impressora do PDV salva!');
    }

    public function salvarImpressoraSetor(Request $request, Setor $setor)
    {
        $validated = $request->validate([
            'impressora_ip'    => 'nullable|ip',
            'impressora_porta' => 'required|integer|min:1|max:65535',
            'impressora_ativa' => 'boolean',
        ]);

        $setor->update($validated);

        return redirect()->back()->with('success', "Setor '{$setor->nome}' atualizado!");
    }

    public function testarImpressoraSetor(Setor $setor)
    {
        if (!$setor->impressora_ip && !$setor->impressora) {
            return response()->json(['sucesso' => false, 'erro' => 'Impressora não configurada.']);
        }

        $ip    = $setor->impressora?->ip    ?? $setor->impressora_ip;
        $porta = $setor->impressora?->porta ?? $setor->impressora_porta ?? 9100;

        return response()->json($this->impressao->testarImpressora($ip, $porta));
    }

    public function testarImpressora()
    {
        return response()->json(['sucesso' => true, 'mensagem' => 'Use /impressao/testar/{impressora}']);
    }
}
