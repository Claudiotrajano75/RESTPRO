<?php

namespace Tests\Feature\GarcomApp;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginGarcomTest extends TestCase
{
    use RefreshDatabase;

    public function test_garcom_da_empresa_a_consegue_logar_no_app_da_empresa_a(): void
    {
        $empresaA = $this->criarEmpresa(['slug' => 'empresa-a']);
        $garcom = $this->criarGarcom($empresaA, '1001');

        $response = $this->post(route('garcom.login.post'), [
            'empresa_slug' => 'empresa-a',
            'codigo'       => '1001',
        ]);

        $response->assertRedirect(route('garcom.app.index'));
        $this->assertSame($garcom->id, session('garcom_id'));
        $this->assertSame((string) $empresaA->id, (string) session('garcom_empresa_id'));
    }

    /**
     * Bug critico encontrado em smoke test: um garcom com codigo 1001 da
     * empresa Delicia.com conseguia logar no app garcom da empresa Bom Sabor
     * (que sequer tem garcons cadastrados). A query buscava SEM filtrar por
     * empresa_id. Esse teste trava a regressao.
     */
    public function test_garcom_de_outra_empresa_NAO_pode_logar(): void
    {
        $empresaA = $this->criarEmpresa(['slug' => 'empresa-a']);
        $empresaB = $this->criarEmpresa(['slug' => 'empresa-b']);

        // Garcom existe na empresa A
        $this->criarGarcom($empresaA, '1001');

        // Tentativa de logar passando empresa B (que nao tem nenhum garcom).
        $response = $this->post(route('garcom.login.post'), [
            'empresa_slug' => 'empresa-b',
            'codigo'       => '1001',
        ]);

        $response->assertSessionHas('error');
        $this->assertNull(session('garcom_id'));
    }

    public function test_codigo_invalido_NAO_retorna_qual_empresa_existe(): void
    {
        $empresa = $this->criarEmpresa(['slug' => 'empresa-real']);

        $response = $this->post(route('garcom.login.post'), [
            'empresa_slug' => 'empresa-real',
            'codigo'       => '9999', // codigo nao existe
        ]);

        $response->assertSessionHas('error');
        $this->assertNull(session('garcom_id'));
    }

    public function test_garcom_inativo_NAO_pode_logar(): void
    {
        $empresa = $this->criarEmpresa(['slug' => 'empresa-x']);
        User::factory()
            ->garcomDe($empresa, '2002')
            ->create(['ativo' => false]);

        $response = $this->post(route('garcom.login.post'), [
            'empresa_slug' => 'empresa-x',
            'codigo'       => '2002',
        ]);

        $response->assertSessionHas('error');
        $this->assertNull(session('garcom_id'));
    }

    public function test_empresa_inativa_NAO_aceita_login(): void
    {
        $empresa = $this->criarEmpresa(['slug' => 'empresa-fechada', 'ativa' => false]);
        $this->criarGarcom($empresa, '3003');

        $response = $this->post(route('garcom.login.post'), [
            'empresa_slug' => 'empresa-fechada',
            'codigo'       => '3003',
        ]);

        $response->assertSessionHas('error');
        $this->assertNull(session('garcom_id'));
    }
}
