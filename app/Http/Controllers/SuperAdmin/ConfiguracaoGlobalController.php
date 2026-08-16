<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\ConfiguracaoGlobal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ConfiguracaoGlobalController extends Controller
{
    /**
     * Exibe a página de configurações gerais.
     */
    public function index()
    {
        $configuracoes = ConfiguracaoGlobal::orderBy('grupo')
            ->orderBy('chave')
            ->get()
            ->groupBy('grupo');

        $grupos = ConfiguracaoGlobal::GRUPOS;

        // Adiciona URL completa para imagens de branding
        $configuracoes = $configuracoes->map(function ($grupo) {
            return $grupo->map(function ($config) {
                if (in_array($config->chave, ['branding_logo', 'branding_favicon']) && $config->valor) {
                    $config->valor_url = Storage::url($config->valor);
                }
                return $config;
            });
        });

        return Inertia::render('SuperAdmin/Configuracoes/Gerais', [
            'configuracoes' => $configuracoes,
            'grupos' => $grupos,
        ]);
    }

    /**
     * Atualiza as configurações em lote.
     */
    public function update(Request $request)
    {
        $configuracoes = $request->validate([
            'configuracoes' => 'required|array',
        ]);

        foreach ($configuracoes['configuracoes'] as $chave => $valor) {
            $config = ConfiguracaoGlobal::where('chave', $chave)->first();
            if ($config) {
                $config->update(['valor' => $valor]);
            }
        }

        return redirect()->route('superadmin.configuracoes.index')
            ->with('success', 'Configurações salvas com sucesso!');
    }

    /**
     * Upload de logo ou favicon da plataforma.
     */
    public function uploadImagem(Request $request)
    {
        $request->validate([
            'arquivo' => 'required|image|mimes:png,jpg,jpeg,webp,svg|max:2048',
            'tipo' => 'required|in:logo,favicon',
        ]);

        $arquivo = $request->file('arquivo');
        $tipo = $request->tipo;
        $chave = "branding_{$tipo}";

        // Remove imagem anterior se existir
        $configAtual = ConfiguracaoGlobal::where('chave', $chave)->first();
        if ($configAtual && $configAtual->valor) {
            Storage::delete($configAtual->valor);
        }

        // Salva nova imagem
        $path = $arquivo->store('branding', 'public');

        // Atualiza configuração
        ConfiguracaoGlobal::updateOrCreate(
            ['chave' => $chave],
            ['valor' => $path, 'tipo' => 'string', 'grupo' => 'branding']
        );

        return response()->json([
            'success' => true,
            'path' => $path,
            'url' => Storage::url($path),
            'message' => ucfirst($tipo) . ' atualizado com sucesso!',
        ]);
    }

    /**
     * Remove logo ou favicon.
     */
    public function removerImagem(Request $request)
    {
        $request->validate([
            'tipo' => 'required|in:logo,favicon',
        ]);

        $chave = "branding_{$request->tipo}";
        $config = ConfiguracaoGlobal::where('chave', $chave)->first();

        if ($config && $config->valor) {
            Storage::delete($config->valor);
            $config->update(['valor' => '']);
        }

        return response()->json([
            'success' => true,
            'message' => ucfirst($request->tipo) . ' removido com sucesso!',
        ]);
    }
}
