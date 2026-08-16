<?php

namespace Database\Factories;

use App\Models\Empresa;
use App\Models\EstoqueItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<EstoqueItem>
 */
class EstoqueItemFactory extends Factory
{
    protected $model = EstoqueItem::class;

    public function definition(): array
    {
        return [
            'nome'              => fake()->unique()->words(2, true),
            'tipo'              => fake()->randomElement(['insumo', 'bebida', 'produto_acabado']),
            'categoria'         => fake()->optional()->randomElement(['Refrigerantes', 'Cervejas', 'Grãos', 'Limpeza']),
            'unidade_medida'    => fake()->randomElement(['kg', 'L', 'un', 'lata', 'garrafa']),
            'quantidade_atual'  => fake()->randomFloat(2, 10, 100),
            'quantidade_minima' => fake()->randomFloat(2, 1, 10),
            'custo_unitario'    => fake()->randomFloat(2, 1, 50),
            'empresa_id'        => Empresa::factory(),
        ];
    }

    public function bebida(): static
    {
        return $this->state(fn () => ['tipo' => 'bebida']);
    }

    public function insumo(): static
    {
        return $this->state(fn () => ['tipo' => 'insumo']);
    }

    public function comEstoqueBaixo(): static
    {
        return $this->state(fn () => [
            'quantidade_atual'  => 2,
            'quantidade_minima' => 10,
        ]);
    }
}
