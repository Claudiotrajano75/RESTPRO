<?php

namespace Database\Factories;

use App\Models\Empresa;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    public function definition(): array
    {
        return [
            'name'              => fake()->name(),
            'email'             => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password'          => static::$password ??= Hash::make('password'),
            'remember_token'    => Str::random(10),
            'role'              => 'admin',
            'ativo'             => true,
            'is_garcom'         => false,
            'empresa_id'        => null, // será preenchido pelos states ou explicitamente
        ];
    }

    public function unverified(): static
    {
        return $this->state(fn () => ['email_verified_at' => null]);
    }

    public function superAdmin(): static
    {
        return $this->state(fn () => [
            'role'       => 'super_admin',
            'empresa_id' => null,
        ]);
    }

    public function adminDe(Empresa $empresa): static
    {
        return $this->state(fn () => [
            'role'       => 'admin',
            'empresa_id' => $empresa->id,
        ]);
    }

    public function garcomDe(Empresa $empresa, ?string $codigo = null): static
    {
        return $this->state(fn () => [
            'role'           => 'garcom',
            'is_garcom'      => true,
            'codigo_garcom'  => $codigo ?? (string) fake()->unique()->numberBetween(1000, 9999),
            'empresa_id'     => $empresa->id,
        ]);
    }
}
