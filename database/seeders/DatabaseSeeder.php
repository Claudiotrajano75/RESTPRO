<?php

namespace Database\Seeders;

use App\Models\CardapioItem;
use App\Models\Categoria;
use App\Models\EstoqueItem;
use App\Models\Mesa;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Categorias
        $categorias = [
            ['nome' => 'Pizzas', 'cor' => '#EF4444'],
            ['nome' => 'Bebidas', 'cor' => '#3B82F6'],
            ['nome' => 'Massas', 'cor' => '#F59E0B'],
            ['nome' => 'Sobremesas', 'cor' => '#EC4899'],
            ['nome' => 'Entradas', 'cor' => '#22C55E'],
            ['nome' => 'Lanches', 'cor' => '#8B5CF6'],
        ];

        foreach ($categorias as $cat) {
            Categoria::updateOrCreate(['nome' => $cat['nome']], $cat);
        }

        // 2. Produtos
        $produtos = [
            ['nome' => 'Pizza Margherita', 'descricao' => 'Molho de tomate, mussarela, manjericão fresco', 'preco' => 45.90, 'categoria' => 'Pizzas', 'setor' => 'cozinha'],
            ['nome' => 'Pizza Calabresa', 'descricao' => 'Calabresa fatiada, cebola, mussarela', 'preco' => 42.90, 'categoria' => 'Pizzas', 'setor' => 'cozinha'],
            ['nome' => 'Pizza Quatro Queijos', 'descricao' => 'Mussarela, gorgonzola, provolone, parmesão', 'preco' => 52.90, 'categoria' => 'Pizzas', 'setor' => 'cozinha'],
            ['nome' => 'Pizza Frango com Catupiry', 'descricao' => 'Frango desfiado, catupiry, mussarela', 'preco' => 48.90, 'categoria' => 'Pizzas', 'setor' => 'cozinha'],
            ['nome' => 'Pizza Portuguesa', 'descricao' => 'Presunto, ovos, cebola, azeitona, mussarela', 'preco' => 49.90, 'categoria' => 'Pizzas', 'setor' => 'cozinha'],

            ['nome' => 'Coca-Cola 600ml', 'descricao' => 'Refrigerante gelado', 'preco' => 8.90, 'categoria' => 'Bebidas', 'setor' => 'bar'],
            ['nome' => 'Suco Natural 500ml', 'descricao' => 'Laranja, limão ou maracujá', 'preco' => 12.90, 'categoria' => 'Bebidas', 'setor' => 'bar'],
            ['nome' => 'Água Mineral 500ml', 'descricao' => 'Com ou sem gás', 'preco' => 4.90, 'categoria' => 'Bebidas', 'setor' => 'bar'],
            ['nome' => 'Cerveja Long Neck', 'descricao' => 'Heineken, Budweiser ou Stella', 'preco' => 9.90, 'categoria' => 'Bebidas', 'setor' => 'bar'],
            ['nome' => 'Caipirinha', 'descricao' => 'Limão, cachaça e açúcar', 'preco' => 15.90, 'categoria' => 'Bebidas', 'setor' => 'bar'],

            ['nome' => 'Lasanha Bolonhesa', 'descricao' => 'Massa fresca, molho bolonhesa, queijo gratinado', 'preco' => 38.90, 'categoria' => 'Massas', 'setor' => 'cozinha'],
            ['nome' => 'Fettuccine Alfredo', 'descricao' => 'Massa fresca ao molho branco com frango', 'preco' => 36.90, 'categoria' => 'Massas', 'setor' => 'cozinha'],
            ['nome' => 'Ravioli de Ricota', 'descricao' => 'Recheado com ricotta, molho pomodoro', 'preco' => 34.90, 'categoria' => 'Massas', 'setor' => 'cozinha'],
            ['nome' => 'Nhoque ao Pesto', 'descricao' => 'Nhoque macio com molho pesto de manjericão', 'preco' => 32.90, 'categoria' => 'Massas', 'setor' => 'cozinha'],

            ['nome' => 'Petit Gâteau', 'descricao' => 'Bolinho de chocolate com sorvete de creme', 'preco' => 22.90, 'categoria' => 'Sobremesas', 'setor' => 'cozinha'],
            ['nome' => 'Pudim', 'descricao' => 'Pudim de leite condensado caseiro', 'preco' => 15.90, 'categoria' => 'Sobremesas', 'setor' => 'cozinha'],
            ['nome' => 'Mousse de Maracujá', 'descricao' => 'Creme aerado com calda de maracujá', 'preco' => 14.90, 'categoria' => 'Sobremesas', 'setor' => 'cozinha'],
            ['nome' => 'Torta Holandesa', 'descricao' => 'Biscoito, chocolate, creme, chantilly', 'preco' => 18.90, 'categoria' => 'Sobremesas', 'setor' => 'cozinha'],

            ['nome' => 'Bruschetta', 'descricao' => 'Pão italiano, tomate, manjericão, alho', 'preco' => 24.90, 'categoria' => 'Entradas', 'setor' => 'cozinha'],
            ['nome' => 'Carpaccio', 'descricao' => 'Finas fatias de filé, rúcula, parmesão', 'preco' => 38.90, 'categoria' => 'Entradas', 'setor' => 'cozinha'],
            ['nome' => 'Caldo de Cana', 'descricao' => 'Cana moída na hora', 'preco' => 8.90, 'categoria' => 'Entradas', 'setor' => 'cozinha'],
            ['nome' => 'Pastel de Queijo', 'descricao' => '3 unidades fritas na hora', 'preco' => 12.90, 'categoria' => 'Entradas', 'setor' => 'cozinha'],

            ['nome' => 'X-Burger', 'descricao' => 'Hambúrguer artesanal, queijo, alface, tomate', 'preco' => 28.90, 'categoria' => 'Lanches', 'setor' => 'cozinha'],
            ['nome' => 'X-Salada', 'descricao' => 'Hambúrguer, queijo, alface, tomate, maionese', 'preco' => 26.90, 'categoria' => 'Lanches', 'setor' => 'cozinha'],
            ['nome' => 'Duplo Bacon', 'descricao' => 'Dois hambúrgueres, bacon crocante, cheddar', 'preco' => 36.90, 'categoria' => 'Lanches', 'setor' => 'cozinha'],
            ['nome' => 'Misto Quente', 'descricao' => 'Presunto e queijo na prensa', 'preco' => 16.90, 'categoria' => 'Lanches', 'setor' => 'cozinha'],
        ];

        foreach ($produtos as $produto) {
            CardapioItem::updateOrCreate(['nome' => $produto['nome']], $produto);
        }

        // 3. Mesas
        for ($i = 1; $i <= 10; $i++) {
            Mesa::updateOrCreate(
                ['numero_mesa' => $i],
                [
                    'capacidade' => rand(2, 8),
                    'status' => 'livre',
                ]
            );
        }

        // 4. Ingredientes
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
            ['nome' => 'Manjericão Fresco', 'unidade_medida' => 'kg', 'quantidade_atual' => 1.5, 'quantidade_minima' => 0.5, 'custo_unitario' => 80.00],
            ['nome' => 'Massa Fresca (Lasanha)', 'unidade_medida' => 'kg', 'quantidade_atual' => 5, 'quantidade_minima' => 3, 'custo_unitario' => 18.00],
            ['nome' => 'Carne Moída', 'unidade_medida' => 'kg', 'quantidade_atual' => 8, 'quantidade_minima' => 5, 'custo_unitario' => 48.00],
            ['nome' => 'Creme de Leite', 'unidade_medida' => 'kg', 'quantidade_atual' => 4, 'quantidade_minima' => 2, 'custo_unitario' => 22.00],
            ['nome' => 'Leite Condensado', 'unidade_medida' => 'kg', 'quantidade_atual' => 6, 'quantidade_minima' => 3, 'custo_unitario' => 28.00],
            ['nome' => 'Chocolate Meio Amargo', 'unidade_medida' => 'kg', 'quantidade_atual' => 3, 'quantidade_minima' => 1, 'custo_unitario' => 55.00],
            ['nome' => 'Ovos', 'unidade_medida' => 'dz', 'quantidade_atual' => 8, 'quantidade_minima' => 4, 'custo_unitario' => 15.00],
            ['nome' => 'Pão de Hambúrguer', 'unidade_medida' => 'un', 'quantidade_atual' => 50, 'quantidade_minima' => 20, 'custo_unitario' => 2.50],
            ['nome' => 'Carne de Hambúrguer', 'unidade_medida' => 'kg', 'quantidade_atual' => 6, 'quantidade_minima' => 4, 'custo_unitario' => 52.00],
            ['nome' => 'Bacon', 'unidade_medida' => 'kg', 'quantidade_atual' => 3, 'quantidade_minima' => 2, 'custo_unitario' => 65.00],
            ['nome' => 'Alface', 'unidade_medida' => 'kg', 'quantidade_atual' => 3, 'quantidade_minima' => 1, 'custo_unitario' => 12.00],
            ['nome' => 'Tomate', 'unidade_medida' => 'kg', 'quantidade_atual' => 5, 'quantidade_minima' => 2, 'custo_unitario' => 10.00],
            ['nome' => 'Refrigerante (Coca-Cola)', 'unidade_medida' => 'un', 'quantidade_atual' => 48, 'quantidade_minima' => 24, 'custo_unitario' => 5.50],
            ['nome' => 'Cerveja Long Neck', 'unidade_medida' => 'un', 'quantidade_atual' => 72, 'quantidade_minima' => 36, 'custo_unitario' => 6.00],
            ['nome' => 'Limão', 'unidade_medida' => 'kg', 'quantidade_atual' => 3, 'quantidade_minima' => 1, 'custo_unitario' => 8.00],
            ['nome' => 'Cachaça', 'unidade_medida' => 'L', 'quantidade_atual' => 8, 'quantidade_minima' => 4, 'custo_unitario' => 35.00],
            ['nome' => 'Água Mineral', 'unidade_medida' => 'un', 'quantidade_atual' => 60, 'quantidade_minima' => 24, 'custo_unitario' => 2.00],
            ['nome' => 'Suco de Laranja', 'unidade_medida' => 'L', 'quantidade_atual' => 6, 'quantidade_minima' => 3, 'custo_unitario' => 15.00],
        ];

        foreach ($ingredientes as $ing) {
            EstoqueItem::updateOrCreate(['nome' => $ing['nome']], $ing);
        }

        // 5. Usuários (Admin e Garçons)
        User::updateOrCreate(
            ['email' => 'admin@restaurante.com'],
            [
                'name' => 'Administrador',
                'password' => Hash::make('admin123'),
            ]
        );

        $garcons = [
            ['name' => 'João Silva', 'email' => 'joao@garcom.com', 'codigo_garcom' => '1001', 'is_garcom' => true],
            ['name' => 'Maria Santos', 'email' => 'maria@garcom.com', 'codigo_garcom' => '1002', 'is_garcom' => true],
            ['name' => 'Pedro Oliveira', 'email' => 'pedro@garcom.com', 'codigo_garcom' => '1003', 'is_garcom' => true],
            ['name' => 'Ana Costa', 'email' => 'ana@garcom.com', 'codigo_garcom' => '1004', 'is_garcom' => true],
        ];

        foreach ($garcons as $garcom) {
            User::updateOrCreate(
                ['email' => $garcom['email']],
                array_merge($garcom, [
                    'password' => Hash::make('123456'),
                ])
            );
        }
    }
}
