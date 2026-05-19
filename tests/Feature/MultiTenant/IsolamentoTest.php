<?php

namespace Tests\Feature\MultiTenant;

use App\Models\Mesa;
use App\Models\Pedido;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IsolamentoTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_de_uma_empresa_so_ve_mesas_da_propria_empresa(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA   = $this->criarAdmin($empresaA);

        Mesa::factory()->create(['empresa_id' => $empresaA->id, 'numero_mesa' => 1]);
        Mesa::factory()->create(['empresa_id' => $empresaB->id, 'numero_mesa' => 2]);

        $this->actingAs($adminA);

        $mesas = Mesa::all();

        $this->assertCount(1, $mesas, 'Admin de A não pode ver mesa de B.');
        $this->assertSame($empresaA->id, $mesas->first()->empresa_id);
    }

    public function test_super_admin_ve_todas_as_mesas(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $superAdmin = $this->criarSuperAdmin();

        Mesa::factory()->create(['empresa_id' => $empresaA->id, 'numero_mesa' => 1]);
        Mesa::factory()->create(['empresa_id' => $empresaB->id, 'numero_mesa' => 2]);

        $this->actingAs($superAdmin);

        $this->assertCount(2, Mesa::all());
    }

    public function test_pedido_criado_via_eloquent_herda_empresa_do_usuario_logado(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);
        $mesa    = Mesa::factory()->create(['empresa_id' => $empresa->id]);

        $this->actingAs($admin);

        $pedido = Pedido::create([
            'mesa_id' => $mesa->id,
            'status'  => 'pendente',
            'total'   => 0,
            'comanda_numero' => 1,
        ]);

        $this->assertSame($empresa->id, $pedido->empresa_id);
    }
}
