<?php

namespace Database\Factories;

use App\Models\Categoria;
use App\Models\Empresa;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Categoria>
 */
class CategoriaFactory extends Factory
{
    protected $model = Categoria::class;

    public function definition(): array
    {
        return [
            'nome'       => fake()->unique()->randomElement(['Pizzas', 'Bebidas', 'Massas', 'Sobremesas', 'Lanches', 'Entradas']) . ' ' . fake()->unique()->numberBetween(1, 9999),
            'cor'        => fake()->hexColor(),
            'empresa_id' => Empresa::factory(),
        ];
    }
}
