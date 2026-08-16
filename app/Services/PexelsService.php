<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class PexelsService
{
    private string $apiKey;

    private string $baseUrl = 'https://api.pexels.com/v1';

    /** Pasta local onde as imagens serão salvas (dentro de public/) */
    private string $pastaLocal = 'images/produtos';

    public function __construct()
    {
        $this->apiKey = config('services.pexels.key', '');
    }

    /**
     * Busca uma imagem na Pexels pelo termo, baixa o arquivo e salva localmente.
     *
     * Retorna o caminho relativo salvo (ex: "images/produtos/pizza-abc123.jpg")
     * ou null em caso de falha.
     */
    public function buscarEBaixarImagem(string $termo, string $nomeArquivo): ?string
    {
        $urlPexels = $this->buscarUrlImagem($termo);

        if (! $urlPexels) {
            return null;
        }

        return $this->baixarImagem($urlPexels, $nomeArquivo);
    }

    /**
     * Busca apenas a URL da imagem na Pexels (sem baixar).
     * Útil para testes e debug.
     */
    public function buscarUrlImagem(string $termo): ?string
    {
        if (empty($this->apiKey)) {
            Log::error('[PexelsService] PEXELS_API_KEY não configurada no .env');

            return null;
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => $this->apiKey,
            ])->get("{$this->baseUrl}/search", [
                'query'    => $termo,
                'per_page' => 1,
                'locale'   => 'pt-BR',
            ]);

            if ($response->failed()) {
                Log::warning('[PexelsService] Falha na requisição', [
                    'termo'  => $termo,
                    'status' => $response->status(),
                ]);

                return null;
            }

            $photos = $response->json('photos');

            if (empty($photos)) {
                return null;
            }

            // Tamanho "medium" (~350×233px) — ideal para cardápio
            return $photos[0]['src']['medium'] ?? null;

        } catch (\Throwable $e) {
            Log::error('[PexelsService] Exceção ao buscar URL da imagem', [
                'termo'   => $termo,
                'message' => $e->getMessage(),
            ]);

            return null;
        }
    }

    /**
     * Baixa uma imagem a partir de uma URL e salva em public/images/produtos/.
     *
     * Retorna o caminho relativo (ex: "images/produtos/pizza-abc123.jpg") ou null.
     */
    public function baixarImagem(string $url, string $nomeArquivo): ?string
    {
        try {
            // Garante que a pasta existe
            $pastaDestino = public_path($this->pastaLocal);
            if (! is_dir($pastaDestino)) {
                mkdir($pastaDestino, 0755, true);
            }

            // Determina extensão a partir da URL (ex: .jpg, .jpeg)
            $extensao  = pathinfo(parse_url($url, PHP_URL_PATH), PATHINFO_EXTENSION) ?: 'jpg';
            $extensao  = strtolower(explode('?', $extensao)[0]); // remove query string da extensão

            $filename    = Str::slug($nomeArquivo).'-'.Str::random(8).'.'.$extensao;
            $caminhoFull = $pastaDestino.DIRECTORY_SEPARATOR.$filename;

            // Baixa o arquivo usando o cliente HTTP do Laravel
            $resposta = Http::timeout(15)->get($url);

            if ($resposta->failed() || empty($resposta->body())) {
                Log::warning('[PexelsService] Falha ao baixar imagem', [
                    'url'    => $url,
                    'status' => $resposta->status(),
                ]);

                return null;
            }

            file_put_contents($caminhoFull, $resposta->body());

            // Retorna o caminho relativo (padrão do projeto)
            return $this->pastaLocal.'/'.$filename;

        } catch (\Throwable $e) {
            Log::error('[PexelsService] Exceção ao baixar imagem', [
                'url'     => $url,
                'message' => $e->getMessage(),
            ]);

            return null;
        }
    }
}
