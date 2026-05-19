<?php

namespace Tests;

use App\Models\Empresa;
use App\Models\User;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    /**
     * Cria uma empresa ativa pronta para uso em testes.
     */
    protected function criarEmpresa(array $overrides = []): Empresa
    {
        return Empresa::factory()->create($overrides);
    }

    /**
     * Cria um admin vinculado a uma empresa (cria a empresa se não receber).
     */
    protected function criarAdmin(?Empresa $empresa = null): User
    {
        $empresa = $empresa ?? $this->criarEmpresa();

        return User::factory()->adminDe($empresa)->create();
    }

    /**
     * Cria um super admin (sem empresa).
     */
    protected function criarSuperAdmin(): User
    {
        return User::factory()->superAdmin()->create();
    }

    /**
     * Cria um garçom vinculado a uma empresa, com código opcional.
     */
    protected function criarGarcom(Empresa $empresa, ?string $codigo = null): User
    {
        return User::factory()->garcomDe($empresa, $codigo)->create();
    }
}
