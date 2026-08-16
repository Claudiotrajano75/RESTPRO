<?php

namespace App\Console\Commands;

use App\Models\CardapioItem;
use App\Models\Empresa;
use Illuminate\Console\Command;

class GerarCodigosCardapio extends Command
{
    protected $signature = 'cardapio:gerar-codigos
                            {--empresa= : ID da empresa específica (opcional — se omitido, processa todas)}';

    protected $description = 'Gera códigos numéricos sequenciais para produtos do cardápio sem código';

    public function handle(): int
    {
        if ($empresaId = $this->option('empresa')) {
            $empresas = Empresa::where('id', $empresaId)->get();
        } else {
            $empresas = Empresa::where('ativa', true)->where('slug', '!=', 'super-admin')->get();
        }

        if ($empresas->isEmpty()) {
            $this->warn('Nenhuma empresa encontrada.');

            return self::FAILURE;
        }

        $totalAtualizados = 0;

        foreach ($empresas as $empresa) {
            $this->info("──────────────────────────────────────────");
            $this->info("🏢 Empresa: {$empresa->nome} (ID: {$empresa->id})");

            // Busca produtos sem código
            $itens = CardapioItem::withoutGlobalScopes()
                ->where('empresa_id', $empresa->id)
                ->where(function ($q) {
                    $q->whereNull('codigo')
                      ->orWhere('codigo', '');
                })
                ->orderBy('created_at')
                ->get();

            if ($itens->isEmpty()) {
                $this->info("   ✅ Todos os produtos já possuem código.");
                continue;
            }

            // Descobre o maior código numérico atual da empresa
            $ultimoCodigo = CardapioItem::withoutGlobalScopes()
                ->where('empresa_id', $empresa->id)
                ->whereNotNull('codigo')
                ->where('codigo', '!=', '')
                ->pluck('codigo')
                ->map(fn ($c) => (int) preg_replace('/[^0-9]/', '', $c))
                ->max() ?? 0;

            $inicio = max($ultimoCodigo + 1, $empresa->id * 1000 + 1);
            $contador = $inicio;

            $this->info("   📋 {$itens->count()} produto(s) para codificar (início: {$contador})");

            $bar = $this->output->createProgressBar($itens->count());
            $bar->start();

            foreach ($itens as $item) {
                // Garante que o código não existe (pula se já foi gerado em outra execução paralela)
                while (CardapioItem::withoutGlobalScopes()
                    ->where('codigo', (string) $contador)
                    ->exists()
                ) {
                    $contador++;
                }

                CardapioItem::withoutGlobalScopes()
                    ->where('id', $item->id)
                    ->update(['codigo' => (string) $contador]);

                $contador++;
                $totalAtualizados++;
                $bar->advance();
            }

            $bar->finish();
            $this->newLine(2);
        }

        $this->info("──────────────────────────────────────────");
        $this->info("✅ Concluído! {$totalAtualizados} produto(s) atualizado(s) com código numérico.");

        return self::SUCCESS;
    }
}
