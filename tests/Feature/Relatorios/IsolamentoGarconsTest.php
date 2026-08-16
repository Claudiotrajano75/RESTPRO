<?php

namespace Tests\Feature\Relatorios;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IsolamentoGarconsTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Bug critico: o relatorio geral e o de garcons listava garcons de
     * todas as empresas porque User::where('is_garcom', true) nao era
     * filtrado por empresa. Esse teste trava a regressao verificando que
     * o helper garconsDaEmpresa() funciona corretamente atraves da
     * tela /relatorios/garcons (a tela /relatorios usa DATE_FORMAT que
     * nao roda em SQLite, entao testamos pelo endpoint equivalente).
     */
    public function test_relatorio_de_garcons_so_lista_garcons_da_empresa_logada(): void
    {
        $empresaA = $this->criarEmpresa(['slug' => 'empresa-a']);
        $empresaB = $this->criarEmpresa(['slug' => 'empresa-b']);

        $adminA = $this->criarAdmin($empresaA);
        $this->criarGarcom($empresaA, '1001');
        $this->criarGarcom($empresaA, '1002');

        // Garcons da OUTRA empresa — nao podem aparecer.
        $this->criarGarcom($empresaB, '2001');
        $this->criarGarcom($empresaB, '2002');
        $this->criarGarcom($empresaB, '2003');

        $response = $this->actingAs($adminA)->get(route('relatorios.garcons'));

        $response->assertStatus(200);
        $garcons = $response->viewData('page')['props']['garcons'];

        $this->assertCount(2, $garcons,
            'Relatorio de garcons deve listar apenas os 2 garcons da empresa A.');

        // Confirma que nenhum garcom da empresa B esta na lista.
        foreach ($garcons as $g) {
            $garcomBd = User::where('id', $g['id'])->first();
            $this->assertSame($empresaA->id, $garcomBd->empresa_id);
        }
    }

    public function test_relatorio_de_garcons_so_lista_garcons_da_empresa_logada_basico(): void
    {
        $empresaA = $this->criarEmpresa(['slug' => 'empresa-aa']);
        $empresaB = $this->criarEmpresa(['slug' => 'empresa-bb']);

        $adminA = $this->criarAdmin($empresaA);
        $this->criarGarcom($empresaA, '3001');
        $this->criarGarcom($empresaB, '4001');
        $this->criarGarcom($empresaB, '4002');

        $response = $this->actingAs($adminA)->get(route('relatorios.garcons'));

        $response->assertStatus(200);
        $garcons = $response->viewData('page')['props']['garcons'];

        $this->assertCount(1, $garcons,
            'Relatorio de garcons deve listar apenas o garcom da empresa A.');
    }

    public function test_super_admin_ve_garcons_de_todas_as_empresas(): void
    {
        $empresaA = $this->criarEmpresa(['slug' => 'empresa-a']);
        $empresaB = $this->criarEmpresa(['slug' => 'empresa-b']);

        $superAdmin = $this->criarSuperAdmin();
        $this->criarGarcom($empresaA, '1001');
        $this->criarGarcom($empresaB, '2001');

        $response = $this->actingAs($superAdmin)->get(route('relatorios.garcons'));

        $response->assertStatus(200);
        $garcons = $response->viewData('page')['props']['garcons'];

        $this->assertCount(2, $garcons, 'Super admin ve garcons de todas as empresas.');
    }
}
