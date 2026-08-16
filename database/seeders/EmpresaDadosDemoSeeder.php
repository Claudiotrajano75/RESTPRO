<?php

namespace Database\Seeders;

use App\Models\CardapioItem;
use App\Models\Categoria;
use App\Models\Empresa;
use App\Models\EstoqueItem;
use App\Models\Mesa;
use App\Models\Setor;
use Illuminate\Database\Seeder;

/**
 * Popula uma empresa específica com dados de demo (setores, categorias,
 * produtos, mesas, estoque e contas a pagar).
 *
 * Aceita EMPRESA_ID ou EMPRESA_SLUG como variável de ambiente:
 *
 *   Por ID (mais simples):
 *     PowerShell: $env:EMPRESA_ID=4; php artisan db:seed --class=EmpresaDadosDemoSeeder
 *     CMD:        set EMPRESA_ID=4 && php artisan db:seed --class=EmpresaDadosDemoSeeder
 *
 *   Por Slug:
 *     PowerShell: $env:EMPRESA_SLUG="Picanha-e-Cia"; php artisan db:seed --class=EmpresaDadosDemoSeeder
 *     CMD:        set EMPRESA_SLUG=Picanha-e-Cia && php artisan db:seed --class=EmpresaDadosDemoSeeder
 *
 * Tudo é idempotente (updateOrCreate) — pode rodar múltiplas vezes sem duplicar.
 */
class EmpresaDadosDemoSeeder extends Seeder
{
    public function run(): void
    {
        $empresa = $this->resolverEmpresa();

        if (! $empresa) {
            return;
        }

        $this->command->info("Populando dados de demo para: {$empresa->nome} (id: {$empresa->id})");

        $this->seedSetores($empresa);
        $this->seedCategorias($empresa);
        $this->seedProdutos($empresa);
        $this->seedMesas($empresa);
        $this->seedIngredientes($empresa);
        $this->seedContasPagar($empresa);

        $this->command->info('Concluido.');
    }

    /**
     * Resolve a empresa pelo ID ou Slug informado via variável de ambiente.
     * Prioridade: EMPRESA_ID > EMPRESA_SLUG
     */
    private function resolverEmpresa(): ?Empresa
    {
        $id   = env('EMPRESA_ID');
        $slug = env('EMPRESA_SLUG');

        if ($id) {
            $empresa = Empresa::find($id);
            if (! $empresa) {
                $this->command->error("Empresa com id={$id} não encontrada.");
                $this->listarEmpresas();
                return null;
            }
            return $empresa;
        }

        if ($slug) {
            $empresa = Empresa::where('slug', $slug)->first();
            if (! $empresa) {
                $this->command->error("Empresa com slug='{$slug}' não encontrada.");
                $this->listarEmpresas();
                return null;
            }
            return $empresa;
        }

        // Nenhuma variável foi definida — mostrar ajuda
        $this->command->error('');
        $this->command->error('  Informe EMPRESA_ID ou EMPRESA_SLUG antes de rodar.');
        $this->command->error('');
        $this->command->info('  Exemplos (PowerShell):');
        $this->command->info('    $env:EMPRESA_ID=4; php artisan db:seed --class=EmpresaDadosDemoSeeder');
        $this->command->info('    $env:EMPRESA_SLUG="Picanha-e-Cia"; php artisan db:seed --class=EmpresaDadosDemoSeeder');
        $this->command->error('');
        $this->listarEmpresas();

        return null;
    }

    /** Lista todas as empresas disponíveis para facilitar a escolha */
    private function listarEmpresas(): void
    {
        $this->command->info('');
        $this->command->info('  Empresas disponíveis:');
        $this->command->info('  ' . str_repeat('-', 55));
        $this->command->info('  ID  | Slug                          | Nome');
        $this->command->info('  ' . str_repeat('-', 55));

        Empresa::orderBy('id')->each(function (Empresa $e) {
            $this->command->info(sprintf(
                '  %-3d | %-30s | %s',
                $e->id,
                $e->slug,
                $e->nome
            ));
        });

        $this->command->info('  ' . str_repeat('-', 55));
        $this->command->info('');
    }

    private function seedSetores(Empresa $empresa): void
    {
        $setores = [
            ['nome' => 'Cozinha', 'cor' => '#EF4444', 'icone' => 'flame', 'ordem' => 1],
            ['nome' => 'Bar',     'cor' => '#3B82F6', 'icone' => 'wine',  'ordem' => 2],
        ];

        foreach ($setores as $setor) {
            Setor::withoutGlobalScopes()->updateOrCreate(
                ['nome' => $setor['nome'], 'empresa_id' => $empresa->id],
                array_merge($setor, ['empresa_id' => $empresa->id, 'ativo' => true])
            );
        }

        $this->command->info('  - ' . count($setores) . ' setores (Cozinha + Bar)');
    }

    private function seedCategorias(Empresa $empresa): void
    {
        $categorias = [
            ['nome' => 'Pizzas', 'cor' => '#EF4444'],
            ['nome' => 'Bebidas', 'cor' => '#3B82F6'],
            ['nome' => 'Massas', 'cor' => '#F59E0B'],
            ['nome' => 'Sobremesas', 'cor' => '#EC4899'],
            ['nome' => 'Entradas', 'cor' => '#22C55E'],
            ['nome' => 'Lanches', 'cor' => '#8B5CF6'],
        ];

        foreach ($categorias as $cat) {
            Categoria::withoutGlobalScopes()->updateOrCreate(
                ['nome' => $cat['nome'], 'empresa_id' => $empresa->id],
                $cat + ['empresa_id' => $empresa->id]
            );
        }

        $this->command->info('  - ' . count($categorias) . ' categorias');
    }

    private function seedProdutos(Empresa $empresa): void
    {
        $produtos = [
            ['nome' => 'Pizza Margherita', 'descricao' => 'Molho de tomate, mussarela, manjericao fresco', 'preco' => 45.90, 'categoria' => 'Pizzas', 'setor' => 'cozinha'],
            ['nome' => 'Pizza Calabresa', 'descricao' => 'Calabresa fatiada, cebola, mussarela', 'preco' => 42.90, 'categoria' => 'Pizzas', 'setor' => 'cozinha'],
            ['nome' => 'Pizza Quatro Queijos', 'descricao' => 'Mussarela, gorgonzola, provolone, parmesao', 'preco' => 52.90, 'categoria' => 'Pizzas', 'setor' => 'cozinha'],
            ['nome' => 'Pizza Frango com Catupiry', 'descricao' => 'Frango desfiado, catupiry, mussarela', 'preco' => 48.90, 'categoria' => 'Pizzas', 'setor' => 'cozinha'],
            ['nome' => 'Pizza Portuguesa', 'descricao' => 'Presunto, ovos, cebola, azeitona, mussarela', 'preco' => 49.90, 'categoria' => 'Pizzas', 'setor' => 'cozinha'],

            ['nome' => 'Coca-Cola 600ml', 'descricao' => 'Refrigerante gelado', 'preco' => 8.90, 'categoria' => 'Bebidas', 'setor' => 'bar'],
            ['nome' => 'Suco Natural 500ml', 'descricao' => 'Laranja, limao ou maracuja', 'preco' => 12.90, 'categoria' => 'Bebidas', 'setor' => 'bar'],
            ['nome' => 'Agua Mineral 500ml', 'descricao' => 'Com ou sem gas', 'preco' => 4.90, 'categoria' => 'Bebidas', 'setor' => 'bar'],
            ['nome' => 'Cerveja Long Neck', 'descricao' => 'Heineken, Budweiser ou Stella', 'preco' => 9.90, 'categoria' => 'Bebidas', 'setor' => 'bar'],
            ['nome' => 'Caipirinha', 'descricao' => 'Limao, cachaca e acucar', 'preco' => 15.90, 'categoria' => 'Bebidas', 'setor' => 'bar'],

            ['nome' => 'Lasanha Bolonhesa', 'descricao' => 'Massa fresca, molho bolonhesa, queijo gratinado', 'preco' => 38.90, 'categoria' => 'Massas', 'setor' => 'cozinha'],
            ['nome' => 'Fettuccine Alfredo', 'descricao' => 'Massa fresca ao molho branco com frango', 'preco' => 36.90, 'categoria' => 'Massas', 'setor' => 'cozinha'],
            ['nome' => 'Ravioli de Ricota', 'descricao' => 'Recheado com ricotta, molho pomodoro', 'preco' => 34.90, 'categoria' => 'Massas', 'setor' => 'cozinha'],
            ['nome' => 'Nhoque ao Pesto', 'descricao' => 'Nhoque macio com molho pesto de manjericao', 'preco' => 32.90, 'categoria' => 'Massas', 'setor' => 'cozinha'],

            ['nome' => 'Petit Gateau', 'descricao' => 'Bolinho de chocolate com sorvete de creme', 'preco' => 22.90, 'categoria' => 'Sobremesas', 'setor' => 'cozinha'],
            ['nome' => 'Pudim', 'descricao' => 'Pudim de leite condensado caseiro', 'preco' => 15.90, 'categoria' => 'Sobremesas', 'setor' => 'cozinha'],
            ['nome' => 'Mousse de Maracuja', 'descricao' => 'Creme aerado com calda de maracuja', 'preco' => 14.90, 'categoria' => 'Sobremesas', 'setor' => 'cozinha'],
            ['nome' => 'Torta Holandesa', 'descricao' => 'Biscoito, chocolate, creme, chantilly', 'preco' => 18.90, 'categoria' => 'Sobremesas', 'setor' => 'cozinha'],

            ['nome' => 'Bruschetta', 'descricao' => 'Pao italiano, tomate, manjericao, alho', 'preco' => 24.90, 'categoria' => 'Entradas', 'setor' => 'cozinha'],
            ['nome' => 'Carpaccio', 'descricao' => 'Finas fatias de file, rucula, parmesao', 'preco' => 38.90, 'categoria' => 'Entradas', 'setor' => 'cozinha'],
            ['nome' => 'Caldo de Cana', 'descricao' => 'Cana moida na hora', 'preco' => 8.90, 'categoria' => 'Entradas', 'setor' => 'cozinha'],
            ['nome' => 'Pastel de Queijo', 'descricao' => '3 unidades fritas na hora', 'preco' => 12.90, 'categoria' => 'Entradas', 'setor' => 'cozinha'],

            ['nome' => 'X-Burger', 'descricao' => 'Hamburguer artesanal, queijo, alface, tomate', 'preco' => 28.90, 'categoria' => 'Lanches', 'setor' => 'cozinha'],
            ['nome' => 'X-Salada', 'descricao' => 'Hamburguer, queijo, alface, tomate, maionese', 'preco' => 26.90, 'categoria' => 'Lanches', 'setor' => 'cozinha'],
            ['nome' => 'Duplo Bacon', 'descricao' => 'Dois hamburgueres, bacon crocante, cheddar', 'preco' => 36.90, 'categoria' => 'Lanches', 'setor' => 'cozinha'],
            ['nome' => 'Misto Quente', 'descricao' => 'Presunto e queijo na prensa', 'preco' => 16.90, 'categoria' => 'Lanches', 'setor' => 'cozinha'],
        ];

        foreach ($produtos as $produto) {
            CardapioItem::withoutGlobalScopes()->updateOrCreate(
                ['nome' => $produto['nome'], 'empresa_id' => $empresa->id],
                $produto + ['empresa_id' => $empresa->id, 'tipo' => 'normal']
            );
        }

        $this->command->info('  - ' . count($produtos) . ' produtos');
    }

    private function seedMesas(Empresa $empresa): void
    {
        $criadas = 0;
        for ($i = 1; $i <= 10; $i++) {
            Mesa::withoutGlobalScopes()->updateOrCreate(
                ['numero_mesa' => $i, 'empresa_id' => $empresa->id],
                [
                    'capacidade' => rand(2, 8),
                    'status'     => 'livre',
                    'empresa_id' => $empresa->id,
                ]
            );
            $criadas++;
        }
        $this->command->info("  - {$criadas} mesas (1 a 10)");
    }

    private function seedIngredientes(Empresa $empresa): void
    {
        $ingredientes = [
            ['nome' => 'Farinha de Trigo', 'unidade_medida' => 'kg', 'quantidade_atual' => 25, 'quantidade_minima' => 10, 'custo_unitario' => 8.50],
            ['nome' => 'Molho de Tomate', 'unidade_medida' => 'kg', 'quantidade_atual' => 15, 'quantidade_minima' => 5, 'custo_unitario' => 12.00],
            ['nome' => 'Mussarela', 'unidade_medida' => 'kg', 'quantidade_atual' => 8, 'quantidade_minima' => 5, 'custo_unitario' => 45.00],
            ['nome' => 'Calabresa', 'unidade_medida' => 'kg', 'quantidade_atual' => 6, 'quantidade_minima' => 3, 'custo_unitario' => 35.00],
            ['nome' => 'Frango Desfiado', 'unidade_medida' => 'kg', 'quantidade_atual' => 4, 'quantidade_minima' => 3, 'custo_unitario' => 28.00],
            ['nome' => 'Catupiry', 'unidade_medida' => 'kg', 'quantidade_atual' => 3, 'quantidade_minima' => 2, 'custo_unitario' => 65.00],
            ['nome' => 'Presunto', 'unidade_medida' => 'kg', 'quantidade_atual' => 5, 'quantidade_minima' => 2, 'custo_unitario' => 32.00],
            ['nome' => 'Cebola', 'unidade_medida' => 'kg', 'quantidade_atual' => 4, 'quantidade_minima' => 2, 'custo_unitario' => 6.00],
            ['nome' => 'Azeitona', 'unidade_medida' => 'kg', 'quantidade_atual' => 2, 'quantidade_minima' => 1, 'custo_unitario' => 42.00],
            ['nome' => 'Manjericao Fresco', 'unidade_medida' => 'kg', 'quantidade_atual' => 1.5, 'quantidade_minima' => 0.5, 'custo_unitario' => 80.00],
            ['nome' => 'Massa Fresca (Lasanha)', 'unidade_medida' => 'kg', 'quantidade_atual' => 5, 'quantidade_minima' => 3, 'custo_unitario' => 18.00],
            ['nome' => 'Carne Moida', 'unidade_medida' => 'kg', 'quantidade_atual' => 8, 'quantidade_minima' => 5, 'custo_unitario' => 48.00],
            ['nome' => 'Creme de Leite', 'unidade_medida' => 'kg', 'quantidade_atual' => 4, 'quantidade_minima' => 2, 'custo_unitario' => 22.00],
            ['nome' => 'Leite Condensado', 'unidade_medida' => 'kg', 'quantidade_atual' => 6, 'quantidade_minima' => 3, 'custo_unitario' => 28.00],
            ['nome' => 'Chocolate Meio Amargo', 'unidade_medida' => 'kg', 'quantidade_atual' => 3, 'quantidade_minima' => 1, 'custo_unitario' => 55.00],
            ['nome' => 'Ovos', 'unidade_medida' => 'dz', 'quantidade_atual' => 8, 'quantidade_minima' => 4, 'custo_unitario' => 15.00],
            ['nome' => 'Pao de Hamburguer', 'unidade_medida' => 'un', 'quantidade_atual' => 50, 'quantidade_minima' => 20, 'custo_unitario' => 2.50],
            ['nome' => 'Carne de Hamburguer', 'unidade_medida' => 'kg', 'quantidade_atual' => 6, 'quantidade_minima' => 4, 'custo_unitario' => 52.00],
            ['nome' => 'Bacon', 'unidade_medida' => 'kg', 'quantidade_atual' => 3, 'quantidade_minima' => 2, 'custo_unitario' => 65.00],
            ['nome' => 'Alface', 'unidade_medida' => 'kg', 'quantidade_atual' => 3, 'quantidade_minima' => 1, 'custo_unitario' => 12.00],
            ['nome' => 'Tomate', 'unidade_medida' => 'kg', 'quantidade_atual' => 5, 'quantidade_minima' => 2, 'custo_unitario' => 10.00],
            ['nome' => 'Refrigerante (Coca-Cola)', 'unidade_medida' => 'un', 'quantidade_atual' => 48, 'quantidade_minima' => 24, 'custo_unitario' => 5.50],
            ['nome' => 'Cerveja Long Neck', 'unidade_medida' => 'un', 'quantidade_atual' => 72, 'quantidade_minima' => 36, 'custo_unitario' => 6.00],
            ['nome' => 'Limao', 'unidade_medida' => 'kg', 'quantidade_atual' => 3, 'quantidade_minima' => 1, 'custo_unitario' => 8.00],
            ['nome' => 'Cachaca', 'unidade_medida' => 'L', 'quantidade_atual' => 8, 'quantidade_minima' => 4, 'custo_unitario' => 35.00],
            ['nome' => 'Agua Mineral', 'unidade_medida' => 'un', 'quantidade_atual' => 60, 'quantidade_minima' => 24, 'custo_unitario' => 2.00],
            ['nome' => 'Suco de Laranja', 'unidade_medida' => 'L', 'quantidade_atual' => 6, 'quantidade_minima' => 3, 'custo_unitario' => 15.00],
        ];

        foreach ($ingredientes as $ing) {
            EstoqueItem::withoutGlobalScopes()->updateOrCreate(
                ['nome' => $ing['nome'], 'empresa_id' => $empresa->id],
                $ing + ['empresa_id' => $empresa->id]
            );
        }

        $this->command->info('  - ' . count($ingredientes) . ' ingredientes');
    }

    private function seedContasPagar(Empresa $empresa): void
    {
        $contas = [
            [
                'descricao' => 'Aluguel do Imóvel',
                'categoria' => 'fixo',
                'valor' => 3500.00,
                'vencimento' => now()->startOfMonth()->addDays(9), // dia 10
                'pago_em' => now()->startOfMonth()->addDays(9),
                'forma_pagamento' => 'pix',
                'recorrente' => true,
            ],
            [
                'descricao' => 'Energia Elétrica (Copel)',
                'categoria' => 'variavel',
                'valor' => 850.00,
                'vencimento' => now()->startOfMonth()->addDays(14), // dia 15
                'pago_em' => now()->startOfMonth()->addDays(14),
                'forma_pagamento' => 'boleto',
                'recorrente' => true,
            ],
            [
                'descricao' => 'Internet Fibra',
                'categoria' => 'fixo',
                'valor' => 150.00,
                'vencimento' => now()->startOfMonth()->addDays(4), // dia 5
                'pago_em' => now()->startOfMonth()->addDays(4),
                'forma_pagamento' => 'pix',
                'recorrente' => true,
            ],
            [
                'descricao' => 'Fornecedor de Bebidas AMBEV',
                'categoria' => 'fornecedor',
                'valor' => 2400.00,
                'vencimento' => now()->startOfMonth()->addDays(19), // dia 20
                'pago_em' => now()->startOfMonth()->addDays(19),
                'forma_pagamento' => 'transferencia',
                'recorrente' => false,
            ],
            [
                'descricao' => 'Salário Cozinheiro Principal',
                'categoria' => 'pessoal',
                'valor' => 2800.00,
                'vencimento' => now()->startOfMonth()->addDays(4), // dia 5
                'pago_em' => now()->startOfMonth()->addDays(4),
                'forma_pagamento' => 'transferencia',
                'recorrente' => true,
            ],
            [
                'descricao' => 'Salário Auxiliar de Cozinha',
                'categoria' => 'pessoal',
                'valor' => 1800.00,
                'vencimento' => now()->startOfMonth()->addDays(4), // dia 5
                'pago_em' => now()->startOfMonth()->addDays(4),
                'forma_pagamento' => 'transferencia',
                'recorrente' => true,
            ],
            [
                'descricao' => 'Taxa de Lixo Municipal',
                'categoria' => 'impostos',
                'valor' => 320.00,
                'vencimento' => now()->addDays(5),
                'pago_em' => null,
                'forma_pagamento' => null,
                'recorrente' => false,
            ],
            [
                'descricao' => 'Manutenção do Forno de Pizza',
                'categoria' => 'manutencao',
                'valor' => 450.00,
                'vencimento' => now()->subDays(3),
                'pago_em' => null,
                'forma_pagamento' => null,
                'recorrente' => false,
            ],
            [
                'descricao' => 'Campanha do Instagram e Facebook',
                'categoria' => 'marketing',
                'valor' => 600.00,
                'vencimento' => now()->addDays(12),
                'pago_em' => null,
                'forma_pagamento' => null,
                'recorrente' => true,
            ],
        ];

        foreach ($contas as $conta) {
            \App\Models\ContaPagar::withoutGlobalScopes()->updateOrCreate(
                ['descricao' => $conta['descricao'], 'empresa_id' => $empresa->id],
                $conta + ['empresa_id' => $empresa->id]
            );
        }

        $this->command->info('  - ' . count($contas) . ' contas a pagar');
    }
}
