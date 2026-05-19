<?php

namespace Tests\Feature\MultiTenant;

use App\Models\CardapioItem;
use App\Models\Mesa;
use App\Models\Pedido;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

class PoliciesTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_so_atualiza_pedido_da_propria_empresa(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA = $this->criarAdmin($empresaA);

        $mesaB = Mesa::factory()->create(['empresa_id' => $empresaB->id]);
        $pedidoB = Pedido::create([
            'mesa_id'    => $mesaB->id,
            'empresa_id' => $empresaB->id,
            'status'     => 'pendente',
            'total'      => 0,
            'comanda_numero' => 1,
        ]);

        $this->assertFalse(Gate::forUser($adminA)->allows('update', $pedidoB));
        $this->assertFalse(Gate::forUser($adminA)->allows('view', $pedidoB));
    }

    public function test_super_admin_atualiza_qualquer_pedido(): void
    {
        $empresa = $this->criarEmpresa();
        $superAdmin = $this->criarSuperAdmin();

        $mesa = Mesa::factory()->create(['empresa_id' => $empresa->id]);
        $pedido = Pedido::create([
            'mesa_id'    => $mesa->id,
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 0,
            'comanda_numero' => 1,
        ]);

        $this->assertTrue(Gate::forUser($superAdmin)->allows('view', $pedido));
        $this->assertTrue(Gate::forUser($superAdmin)->allows('update', $pedido));
        $this->assertTrue(Gate::forUser($superAdmin)->allows('delete', $pedido));
    }

    public function test_policy_de_cardapio_item_funciona_igual(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA = $this->criarAdmin($empresaA);

        $itemB = CardapioItem::factory()->create(['empresa_id' => $empresaB->id]);

        $this->assertFalse(Gate::forUser($adminA)->allows('view', $itemB));
        $this->assertFalse(Gate::forUser($adminA)->allows('update', $itemB));
        $this->assertFalse(Gate::forUser($adminA)->allows('delete', $itemB));
    }
}
