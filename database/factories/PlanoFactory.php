<?php

namespace Database\Factories;

use App\Models\Plano;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Plano>
 */
class PlanoFactory extends Factory
{
    public function definition(): array
    {
        $nome = fake()->randomElement(['Basico', 'Profissional', 'Premium']) . ' ' . fake()->unique()->numberBetween(1, 9999);

        return [
            'nome'             => $nome,
            'slug'             => Str::slug($nome),
            'descricao'        => fake()->sentence(),
            'preco_mensal'     => fake()->randomFloat(2, 49, 499),
            'preco_anual'      => fake()->randomFloat(2, 499, 4999),
            'limite_mesas'     => fake()->numberBetween(10, 100),
            'limite_usuarios'  => fake()->numberBetween(5, 50),
            'limite_produtos'  => fake()->numberBetween(50, 500),
            'recursos'         => ['kds', 'pdv', 'estoque'],
            'ativo'            => true,
            'ordem'            => fake()->numberBetween(1, 10),
        ];
    }
}
