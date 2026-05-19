<?php

namespace Database\Factories;

use App\Models\Empresa;
use App\Models\Mesa;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Mesa>
 */
class MesaFactory extends Factory
{
    public function definition(): array
    {
        return [
            'numero_mesa'  => fake()->unique()->numberBetween(1, 999),
            'capacidade'   => fake()->numberBetween(2, 8),
            'status'       => 'livre',
            'is_principal' => false,
            'empresa_id'   => Empresa::factory(),
        ];
    }

    public function ocupada(): static
    {
        return $this->state(fn () => ['status' => 'ocupada']);
    }
}
