<?php

namespace App\Console\Commands;

use App\Models\CardapioItem;
use App\Models\EstoqueItem;
use Illuminate\Console\Command;

class ImportarBebidasCardapio extends Command
{
    protected $signature = 'estoque:importar-bebidas {--empresa= : ID da empresa (padrão: empresa autenticada)}';
    protected $description = 'Importa produtos do cardápio (categoria Bebidas) para o estoque como itens do tipo bebida';

    /**
     * Mapeamento de palavras-chave para categorias de bebida
     */
    private array $regrasCategoria = [
        'Cervejas' => [
            'CERVEJA', 'HEINEKEN', 'STELLA', 'ARTOIS', 'SPATEN',
            'SKOL', 'BEATS', 'LONG NECK', 'LONGNECK', 'LN ',
            'PROMOCAO ITAIPAVA',
        ],
        'Destilados' => [
            'VODKA', 'SMIRNOFF', 'ORLOFF', 'ABSOLUT',
            'TEQUILA', 'YPIOCA', 'PRATA DOSE', 'RED LABEL',
            'TEACHER', 'TEACHERS', 'WHITE HORSE', 'RON MONTILA',
            'RUM MONTILA', 'MONTILA',
        ],
        'Vinhos' => [
            'VINHO', 'CONCHA Y TORO', 'QUINTO DO MORGADO',
            'QUITO DO MORGATO', 'SAINT GERMAIN', 'SAIT GERMAIN',
            'SANTA HELENA', 'SAINT HELENA',
        ],
        'Drinks' => [
            'CAIPIRINHA', 'SEX ON THE BEACH', 'THE BLACK SHEEP',
            'FROSTED', 'FRUTAS GELADAS', 'GRAPE ICE', 'MANGO ICE',
            'MINT ICE', 'PEACH ICE', 'PINEAPPLE ICE', 'STRAWBERRY ICE',
        ],
        'Energéticos' => [
            'RED BULL', 'RED BUL',
        ],
        'Sucos' => [
            'SUCO', 'VITAMINA', 'DETOX',
        ],
        'Águas' => [
            'AGUA MINERAL', 'ÁGUA MINERAL',
        ],
        'Refrigerantes' => [
            'COCA', 'REFRIGERANTE',
        ],
    ];

    public function handle(): int
    {
        $empresaId = (int) $this->option('empresa');

        if (! $empresaId) {
            $this->error('Informe o ID da empresa com --empresa=ID');
            $this->info('Empresas disponíveis:');
            foreach (\App\Models\Empresa::where('ativa', true)->get(['id', 'nome']) as $emp) {
                $this->line("  {$emp->id} - {$emp->nome}");
            }
            return Command::FAILURE;
        }

        $this->info("Importando bebidas do cardápio para empresa ID {$empresaId}...\n");

        $produtos = CardapioItem::where('empresa_id', $empresaId)
            ->where('categoria', 'Bebidas')
            ->orderBy('nome')
            ->get();

        if ($produtos->isEmpty()) {
            $this->warn('Nenhum produto da categoria "Bebidas" encontrado no cardápio.');
            return Command::SUCCESS;
        }

        $this->line("Encontrados {$produtos->count()} produtos no cardápio.\n");

        $criados = 0;
        $pulados = 0;
        $jaExistentes = 0;

        $bar = $this->output->createProgressBar($produtos->count());
        $bar->start();

        foreach ($produtos as $produto) {
            // Verifica se já existe item de estoque com o mesmo nome para esta empresa
            $existe = EstoqueItem::where('empresa_id', $empresaId)
                ->where('nome', $produto->nome)
                ->exists();

            if ($existe) {
                $jaExistentes++;
                $bar->advance();
                continue;
            }

            // Classifica a categoria da bebida
            $categoria = $this->classificarBebida($produto->nome);

            // Define quantidade inicial e mínima
            $qtdInicial = match ($categoria) {
                'Cervejas'      => 48,
                'Refrigerantes' => 48,
                'Águas'         => 24,
                'Sucos'         => 12,
                'Vinhos'        => 12,
                'Destilados'    => 6,
                'Drinks'        => 10,
                'Energéticos'   => 24,
                default         => 12,
            };

            // Define unidade de medida padrão
            $unidade = 'un';
            if (str_contains(strtoupper($produto->nome), 'DOSE')) {
                $unidade = 'un';
            } elseif (str_contains(strtoupper($produto->nome), 'LATA')) {
                $unidade = 'lata';
            } elseif (str_contains(strtoupper($produto->nome), 'GARRAFA') || str_contains(strtoupper($produto->nome), 'LONG NECK') || str_contains(strtoupper($produto->nome), 'LONGNECK') || str_contains(strtoupper($produto->nome), ' LN ')) {
                $unidade = 'garrafa';
            } elseif (str_contains(strtoupper($produto->nome), 'JARRA')) {
                $unidade = 'un';
            }

            try {
                $estoqueItem = EstoqueItem::create([
                    'empresa_id'       => $empresaId,
                    'nome'             => $produto->nome,
                    'tipo'             => 'bebida',
                    'categoria'        => $categoria,
                    'unidade_medida'   => $unidade,
                    'quantidade_atual' => $qtdInicial,
                    'quantidade_minima'=> max(1, intdiv($qtdInicial, 4)),
                    'custo_unitario'   => null,
                ]);

                // Vincula automaticamente ao produto do cardápio
                if (! $produto->estoque_item_id) {
                    $produto->update(['estoque_item_id' => $estoqueItem->id]);
                }

                $criados++;
            } catch (\Exception $e) {
                $this->error("Erro ao criar {$produto->nome}: {$e->getMessage()}");
                $pulados++;
            }

            $bar->advance();
        }

        $bar->finish();
        $this->newLine(2);

        $this->table(
            ['Resultado', 'Quantidade'],
            [
                ['✅ Criados', $criados],
                ['⏭️  Já existiam', $jaExistentes],
                ['❌ Pulados (erro)', $pulados],
                ['📦 Total processados', $produtos->count()],
            ]
        );

        if ($criados > 0) {
            $this->info("\nBebidas importadas com sucesso! Acesse /estoque?tipo=bebida para visualizar.");
        }

        return Command::SUCCESS;
    }

    /**
     * Classifica o nome do produto em uma categoria de bebida
     */
    private function classificarBebida(string $nome): string
    {
        $nomeUpper = strtoupper($nome);

        foreach ($this->regrasCategoria as $categoria => $palavras) {
            foreach ($palavras as $palavra) {
                if (str_contains($nomeUpper, $palavra)) {
                    return $categoria;
                }
            }
        }

        return 'Outras Bebidas';
    }
}
