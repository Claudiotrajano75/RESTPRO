<?php

namespace Database\Factories;

use App\Models\CardapioItem;
use App\Models\Empresa;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CardapioItem>
 */
class CardapioItemFactory extends Factory
{
    protected $model = CardapioItem::class;

    public function definition(): array
    {
        return [
            'nome'       => fake()->words(2, true),
            'descricao'  => fake()->sentence(),
            'preco'      => fake()->randomFloat(2, 5, 100),
            'custo'      => fake()->randomFloat(2, 1, 20),
            'categoria'  => fake()->randomElement(['Pratos', 'Bebidas', 'Sobremesas']),
            'setor'      => fake()->randomElement(['cozinha', 'bar']),
            'tipo'       => 'normal',
            'empresa_id' => Empresa::factory(),
        ];
    }
}
