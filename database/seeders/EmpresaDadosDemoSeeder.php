<?php

namespace Database\Seeders;

use App\Models\CardapioItem;
use App\Models\Categoria;
use App\Models\Empresa;
use App\Models\EstoqueItem;
use App\Models\Mesa;
use Illuminate\Database\Seeder;

/**
 * Popula uma empresa especifica com dados de demo (categorias, produtos,
 * mesas e ingredientes). Use sempre passando o slug da empresa-alvo:
 *
 *   php artisan db:seed --class=EmpresaDadosDemoSeeder \
 *     --no-interaction --force \
 *     --provider=... NAO da! Use a env var abaixo:
 *
 *   $env:EMPRESA_SLUG="restaurante-bom-sabor"; php artisan db:seed --class=EmpresaDadosDemoSeeder
 *
 * Tudo e idempotente (updateOrCreate) — pode rodar de novo sem duplicar.
 *
 * Atencao: NAO use o DatabaseSeeder antigo, que cria registros com
 * empresa_id = NULL e acaba sobrescrevendo dados existentes.
 */
class EmpresaDadosDemoSeeder extends Seeder
{
    public function run(): void
    {
        $slug = env('EMPRESA_SLUG');

        if (! $slug) {
            $this->command->error('Defina a variavel de ambiente EMPRESA_SLUG antes de rodar.');
            $this->command->error('Exemplo (PowerShell): $env:EMPRESA_SLUG="restaurante-bom-sabor"');
            return;
        }

        $empresa = Empresa::where('slug', $slug)->first();
        if (! $empresa) {
            $this->command->error("Empresa com slug '{$slug}' nao encontrada.");
            return;
        }

        $this->command->info("Populando dados de demo para: {$empresa->nome} (id: {$empresa->id})");

        $this->seedCategorias($empresa);
        $this->seedProdutos($empresa);
        $this->seedMesas($empresa);
        $this->seedIngredientes($empresa);

        $this->command->info('Concluido.');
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
}
