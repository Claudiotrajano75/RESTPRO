<?php

namespace Tests\Feature\Pedido;

use App\Models\Caixa;
use App\Models\CardapioItem;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PedidoFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(
            \Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class
        );
    }

    public function test_admin_pode_criar_pedido_em_mesa(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        $mesa = Mesa::factory()->create(['empresa_id' => $empresa->id]); // livre (padrão)

        $this->actingAs($admin);

        $response = $this->post(route('mesas.abrir', $mesa->id));

        $response->assertRedirect();

        $this->assertDatabaseHas('pedidos', [
            'mesa_id'    => $mesa->id,
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
        ]);
    }

    public function test_admin_pode_adicionar_item_ao_pedido(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        Caixa::factory()->create(['empresa_id' => $empresa->id, 'status' => 'aberto']);

        $mesa = Mesa::factory()->create(['empresa_id' => $empresa->id]);
        $produto = CardapioItem::factory()->create([
            'empresa_id' => $empresa->id,
            'preco'      => 25.00,
        ]);

        $pedido = Pedido::factory()->create([
            'mesa_id'    => $mesa->id,
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 0,
            'comanda_numero' => 1,
        ]);

        $this->actingAs($admin);

        $response = $this->post(route('pdv.adicionar', $pedido->id), [
            'item_id'    => $produto->id,
            'quantidade' => 2,
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('pedido_itens', [
            'pedido_id'      => $pedido->id,
            'item_id'        => $produto->id,
            'quantidade'     => 2,
            'preco_unitario' => 25.00,
            'valor_total'    => 50.00,
        ]);
    }

    public function test_admin_pode_adicionar_item_com_modificacao(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        Caixa::factory()->create(['empresa_id' => $empresa->id, 'status' => 'aberto']);

        $mesa = Mesa::factory()->create(['empresa_id' => $empresa->id]);
        $produto = CardapioItem::factory()->create([
            'empresa_id' => $empresa->id,
            'preco'      => 30.00,
        ]);

        $pedido = Pedido::factory()->create([
            'mesa_id'    => $mesa->id,
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 0,
            'comanda_numero' => 1,
        ]);

        $this->actingAs($admin);

        $response = $this->post(route('pdv.adicionar', $pedido->id), [
            'item_id'      => $produto->id,
            'quantidade'   => 1,
            'observacoes'  => 'Sem cebola, bem passado',
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('pedido_itens', [
            'pedido_id'   => $pedido->id,
            'item_id'     => $produto->id,
            'observacoes' => 'Sem cebola, bem passado',
        ]);
    }

    public function test_admin_pode_atualizar_quantidade_do_item(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        Caixa::factory()->create(['empresa_id' => $empresa->id, 'status' => 'aberto']);

        $mesa = Mesa::factory()->create(['empresa_id' => $empresa->id]);
        $produto = CardapioItem::factory()->create([
            'empresa_id' => $empresa->id,
            'preco'      => 15.00,
        ]);

        $pedido = Pedido::factory()->create([
            'mesa_id'    => $mesa->id,
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 15.00,
            'comanda_numero' => 1,
        ]);

        $item = PedidoItem::create([
            'pedido_id'      => $pedido->id,
            'item_id'        => $produto->id,
            'quantidade'     => 1,
            'preco_unitario' => 15.00,
            'setor'          => 'cozinha',
            'valor_total'    => 15.00,
            'empresa_id'     => $empresa->id,
        ]);

        $this->actingAs($admin);

        $response = $this->put(route('pdv.update-quantidade', $item->id), [
            'quantidade' => 3,
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('pedido_itens', [
            'id'         => $item->id,
            'quantidade' => 3,
            'valor_total'=> 45.00, // 3 x 15
        ]);
    }

    public function test_admin_pode_remover_item_do_pedido(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        Caixa::factory()->create(['empresa_id' => $empresa->id, 'status' => 'aberto']);

        $mesa = Mesa::factory()->create(['empresa_id' => $empresa->id]);
        $produto = CardapioItem::factory()->create([
            'empresa_id' => $empresa->id,
            'preco'      => 20.00,
        ]);

        $pedido = Pedido::factory()->create([
            'mesa_id'    => $mesa->id,
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 20.00,
            'comanda_numero' => 1,
        ]);

        $item = PedidoItem::create([
            'pedido_id'      => $pedido->id,
            'item_id'        => $produto->id,
            'quantidade'     => 1,
            'preco_unitario' => 20.00,
            'setor'          => 'cozinha',
            'valor_total'    => 20.00,
            'empresa_id'     => $empresa->id,
        ]);

        $this->actingAs($admin);

        $this->assertDatabaseHas('pedido_itens', ['id' => $item->id]);

        $response = $this->delete(route('pdv.remover', $item->id));

        $response->assertRedirect();

        // O item não é deletado — é marcado como cancelado (soft-cancel)
        $item->refresh();
        $this->assertNotNull($item->cancelado_em);
        $this->assertNotNull($item->motivo_cancelamento);
    }

    public function test_admin_pode_cancelar_item(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        Caixa::factory()->create(['empresa_id' => $empresa->id, 'status' => 'aberto']);

        $mesa = Mesa::factory()->create(['empresa_id' => $empresa->id]);
        $produto = CardapioItem::factory()->create([
            'empresa_id' => $empresa->id,
            'preco'      => 35.00,
        ]);

        $pedido = Pedido::factory()->create([
            'mesa_id'    => $mesa->id,
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 35.00,
            'comanda_numero' => 1,
        ]);

        $item = PedidoItem::create([
            'pedido_id'      => $pedido->id,
            'item_id'        => $produto->id,
            'quantidade'     => 1,
            'preco_unitario' => 35.00,
            'setor'          => 'cozinha',
            'valor_total'    => 35.00,
            'empresa_id'     => $empresa->id,
        ]);

        $this->actingAs($admin);

        $response = $this->post(route('pdv.cancelar-item', $item->id), [
            'motivo' => 'Cliente desistiu',
        ]);

        $response->assertRedirect();

        $item->refresh();
        $this->assertNotNull($item->cancelado_em);
        $this->assertEquals('Cliente desistiu', $item->motivo_cancelamento);
    }

    public function test_valida_quantidade_minima_ao_adicionar_item(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        Caixa::factory()->create(['empresa_id' => $empresa->id, 'status' => 'aberto']);

        $mesa = Mesa::factory()->create(['empresa_id' => $empresa->id]);
        $produto = CardapioItem::factory()->create(['empresa_id' => $empresa->id]);

        $pedido = Pedido::factory()->create([
            'mesa_id'    => $mesa->id,
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 0,
            'comanda_numero' => 1,
        ]);

        $this->actingAs($admin);

        // quantidade 0 deve falhar
        $this->post(route('pdv.adicionar', $pedido->id), [
            'item_id'    => $produto->id,
            'quantidade' => 0,
        ])->assertSessionHasErrors('quantidade');

        // quantidade negativa deve falhar
        $this->post(route('pdv.adicionar', $pedido->id), [
            'item_id'    => $produto->id,
            'quantidade' => -1,
        ])->assertSessionHasErrors('quantidade');
    }

    public function test_sem_caixa_aberto_nao_pode_adicionar_item(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        $mesa = Mesa::factory()->create(['empresa_id' => $empresa->id]);
        $produto = CardapioItem::factory()->create(['empresa_id' => $empresa->id]);

        $pedido = Pedido::factory()->create([
            'mesa_id'    => $mesa->id,
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 0,
            'comanda_numero' => 1,
        ]);

        $this->actingAs($admin);

        $response = $this->post(route('pdv.adicionar', $pedido->id), [
            'item_id'    => $produto->id,
            'quantidade' => 1,
        ]);

        // O controller usa back() e flash session — verifica redirect
        $response->assertRedirect();
        $response->assertSessionHas('error');
    }
}
