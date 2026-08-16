<?php

namespace App\Console\Commands;

use App\Models\CardapioItem;
use App\Services\PexelsService;
use Illuminate\Console\Command;

class BuscarImagensCardapio extends Command
{
    /**
     * Comando: php artisan cardapio:buscar-imagens
     *
     * Opções:
     *   --empresa=ID   ID da empresa (padrão: 3 — delicia.com)
     *   --force        Sobrescreve itens que já têm imagem cadastrada
     */
    protected $signature = 'cardapio:buscar-imagens
                            {--empresa=3 : ID da empresa para buscar imagens}
                            {--force : Sobrescreve todos os itens, incluindo os que já têm imagem}';

    protected $description = 'Busca imagens na Pexels, baixa os arquivos e salva localmente em public/images/produtos/';

    public function __construct(private PexelsService $pexels)
    {
        parent::__construct();
    }

    public function handle(): int
    {
        $empresaId = (int) $this->option('empresa');
        $force     = $this->option('force');

        $this->info("🔍 Buscando imagens para empresa ID: {$empresaId}");
        $this->newLine();

        // Busca diretamente pelo empresa_id, ignorando o EmpresaScope (sem auth no CLI)
        $query = CardapioItem::withoutGlobalScopes()
            ->where('empresa_id', $empresaId);

        if (! $force) {
            // Processa itens sem imagem OU que ainda têm URL externa da Pexels
            $query->where(function ($q) {
                $q->whereNull('imagem')
                  ->orWhere('imagem', 'like', 'https://%');
            });
        }

        $itens = $query->get();

        if ($itens->isEmpty()) {
            $this->info('✅ Nenhum item encontrado para processar.');

            return self::SUCCESS;
        }

        $total        = $itens->count();
        $baixados     = 0;
        $semResultado = 0;

        $this->info("📋 {$total} item(ns) para processar (busca + download)...");
        $this->newLine();

        $this->withProgressBar($itens, function (CardapioItem $item) use (&$baixados, &$semResultado) {

            // Se já tem URL da Pexels salva, baixa direto sem chamar a API novamente
            if ($item->imagem && str_starts_with($item->imagem, 'https://')) {
                $caminhoLocal = $this->pexels->baixarImagem($item->imagem, $item->nome);
            } else {
                // Sem imagem: busca na API e já baixa
                $caminhoLocal = $this->pexels->buscarEBaixarImagem($item->nome, $item->nome);

                // Aguarda 1 segundo entre requisições à API (rate limit: 200 req/hora)
                sleep(1);
            }

            if ($caminhoLocal) {
                CardapioItem::withoutGlobalScopes()
                    ->where('id', $item->id)
                    ->update(['imagem' => $caminhoLocal]);

                $baixados++;
            } else {
                $semResultado++;
            }
        });

        $this->newLine(2);
        $this->info('✅ Concluído!');
        $this->table(
            ['Resultado', 'Quantidade'],
            [
                ['Imagens baixadas e salvas', $baixados],
                ['Sem resultado',             $semResultado],
                ['Total processados',         $total],
            ]
        );

        return self::SUCCESS;
    }
}
