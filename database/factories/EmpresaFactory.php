<?php

namespace Database\Factories;

use App\Models\Empresa;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Empresa>
 */
class EmpresaFactory extends Factory
{
    public function definition(): array
    {
        $nome = fake()->company();

        return [
            'nome'      => $nome,
            'slug'      => Str::slug($nome) . '-' . fake()->unique()->numberBetween(1, 9999),
            'cnpj'      => fake()->numerify('##.###.###/0001-##'),
            'telefone'  => fake()->phoneNumber(),
            'email'     => fake()->unique()->safeEmail(),
            'endereco'  => fake()->address(),
            'ativa'     => true,
            'trial_ate' => now()->addDays(30),
        ];
    }

    public function inativa(): static
    {
        return $this->state(fn () => ['ativa' => false]);
    }

    public function trialExpirado(): static
    {
        return $this->state(fn () => ['trial_ate' => now()->subDay()]);
    }
}
