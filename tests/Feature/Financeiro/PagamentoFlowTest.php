<?php

namespace Tests\Feature\Financeiro;

use App\Models\Caixa;
use App\Models\CardapioItem;
use App\Models\Empresa;
use App\Models\Mesa;
use App\Models\Pagamento;
use App\Models\Pedido;
use App\Models\PedidoItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PagamentoFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(
            \Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class
        );
    }

    private function criarPedidoComItens(Empresa $empresa, float $total = 100.00): Pedido
    {
        $mesa = Mesa::factory()->create([
            'empresa_id' => $empresa->id,
            'status'     => 'ocupada',
        ]);

        $pedido = Pedido::factory()->create([
            'empresa_id' => $empresa->id,
            'mesa_id'    => $mesa->id,
            'status'     => 'pendente',
            'total'      => $total,
            'comanda_numero' => 1,
        ]);

        $produto = CardapioItem::factory()->create([
            'empresa_id' => $empresa->id,
            'preco'      => $total,
            'custo'      => $total * 0.3, // 30% de custo
        ]);

        PedidoItem::create([
            'pedido_id'      => $pedido->id,
            'item_id'        => $produto->id,
            'quantidade'     => 1,
            'preco_unitario' => $total,
            'valor_total'    => $total,
            'setor'          => 'cozinha',
            'status_kds'     => 'pronto',
            'empresa_id'     => $empresa->id,
        ]);

        return $pedido;
    }

    private function abrirCaixa(Empresa $empresa, User $admin): Caixa
    {
        return Caixa::factory()->create([
            'empresa_id'    => $empresa->id,
            'status'        => 'aberto',
            'saldo_inicial' => 100,
            'saldo_final'   => 100,
        ]);
    }

    // ─── Pagamentos ───────────────────────────────────────────────────────

    public function test_pode_registrar_pagamento_em_dinheiro(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);
        $this->abrirCaixa($empresa, $admin);
        $pedido = $this->criarPedidoComItens($empresa, 150.00);

        $this->actingAs($admin);

        $response = $this->post(route('pdv.pagamento', $pedido->id), [
            'forma_pagamento' => 'dinheiro',
            'valor'           => 150.00,
            'valor_recebido'  => 200.00,
            'troco'           => 50.00,
            'fechar_conta'    => 'true',
        ]);

        $response->assertSessionHas('success');

        $this->assertDatabaseHas('pagamentos', [
            'pedido_id'       => $pedido->id,
            'forma_pagamento' => 'dinheiro',
            'valor'           => 150.00,
            'valor_recebido'  => 200.00,
            'troco'           => 50.00,
            'status'          => 'confirmado',
        ]);

        $pedido->refresh();
        $this->assertEquals('pago', $pedido->status);
    }

    public function test_pode_registrar_pagamento_pix(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);
        $this->abrirCaixa($empresa, $admin);
        $pedido = $this->criarPedidoComItens($empresa, 250.00);

        $this->actingAs($admin);

        $response = $this->post(route('pdv.pagamento', $pedido->id), [
            'forma_pagamento' => 'pix',
            'valor'           => 250.00,
            'fechar_conta'    => 'true',
        ]);

        $response->assertSessionHas('success');

        $this->assertDatabaseHas('pagamentos', [
            'pedido_id'       => $pedido->id,
            'forma_pagamento' => 'pix',
            'valor'           => 250.00,
        ]);
    }

    public function test_pode_registrar_pagamento_cartao_credito(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);
        $this->abrirCaixa($empresa, $admin);
        $pedido = $this->criarPedidoComItens($empresa, 80.00);

        $this->actingAs($admin);

        $response = $this->post(route('pdv.pagamento', $pedido->id), [
            'forma_pagamento' => 'cartao_credito',
            'valor'           => 80.00,
            'fechar_conta'    => 'true',
        ]);

        $response->assertSessionHas('success');

        $this->assertDatabaseHas('pagamentos', [
            'pedido_id'       => $pedido->id,
            'forma_pagamento' => 'cartao_credito',
            'valor'           => 80.00,
        ]);
    }

    public function test_pode_registrar_pagamento_cartao_debito(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);
        $this->abrirCaixa($empresa, $admin);
        $pedido = $this->criarPedidoComItens($empresa, 60.00);

        $this->actingAs($admin);

        $response = $this->post(route('pdv.pagamento', $pedido->id), [
            'forma_pagamento' => 'cartao_debito',
            'valor'           => 60.00,
            'fechar_conta'    => 'true',
        ]);

        $response->assertSessionHas('success');

        $this->assertDatabaseHas('pagamentos', [
            'pedido_id'       => $pedido->id,
            'forma_pagamento' => 'cartao_debito',
            'valor'           => 60.00,
        ]);
    }

    // ─── Pagamentos Parciais ──────────────────────────────────────────────

    public function test_pode_registrar_pagamento_parcial_sem_fechar_pedido(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);
        $this->abrirCaixa($empresa, $admin);
        $pedido = $this->criarPedidoComItens($empresa, 200.00);

        $this->actingAs($admin);

        // Pagamento parcial de 50 (pedido continua 'pendente')
        $response = $this->post(route('pdv.pagamento', $pedido->id), [
            'forma_pagamento' => 'dinheiro',
            'valor'           => 50.00,
            // sem fechar_conta
        ]);

        $response->assertSessionHas('success');

        $this->assertDatabaseHas('pagamentos', [
            'pedido_id'       => $pedido->id,
            'forma_pagamento' => 'dinheiro',
            'valor'           => 50.00,
        ]);

        // Pedido continua pendente
        $pedido->refresh();
        $this->assertEquals('pendente', $pedido->status);
    }

    public function test_pode_somar_pagamentos_parciais_ate_fechar(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);
        $this->abrirCaixa($empresa, $admin);
        $pedido = $this->criarPedidoComItens($empresa, 100.00);

        $this->actingAs($admin);

        // Primeiro pagamento: 30 em dinheiro
        $this->post(route('pdv.pagamento', $pedido->id), [
            'forma_pagamento' => 'dinheiro',
            'valor'           => 30.00,
        ])->assertSessionHas('success');

        // Segundo pagamento: 70 em cartão + fecha conta
        $this->post(route('pdv.pagamento', $pedido->id), [
            'forma_pagamento' => 'cartao_credito',
            'valor'           => 70.00,
            'fechar_conta'    => 'true',
        ])->assertSessionHas('success');

        // Verifica os dois pagamentos
        $this->assertDatabaseHas('pagamentos', [
            'pedido_id'       => $pedido->id,
            'forma_pagamento' => 'dinheiro',
            'valor'           => 30.00,
        ]);
        $this->assertDatabaseHas('pagamentos', [
            'pedido_id'       => $pedido->id,
            'forma_pagamento' => 'cartao_credito',
            'valor'           => 70.00,
        ]);

        // Pedido deve estar fechado
        $pedido->refresh();
        $this->assertEquals('pago', $pedido->status);
    }

    // ─── Validações ─────────────────────────────────────────────────────^^

    public function test_nao_pode_pagar_sem_caixa_aberto(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);
        $pedido  = $this->criarPedidoComItens($empresa);

        $this->actingAs($admin);

        $response = $this->post(route('pdv.pagamento', $pedido->id), [
            'forma_pagamento' => 'dinheiro',
            'valor'           => 100.00,
        ]);

        $response->assertSessionHas('error');
    }

    public function test_nao_pode_pagar_com_forma_invalida(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);
        $this->abrirCaixa($empresa, $admin);
        $pedido  = $this->criarPedidoComItens($empresa);

        $this->actingAs($admin);

        $response = $this->post(route('pdv.pagamento', $pedido->id), [
            'forma_pagamento' => 'bitcoin',
            'valor'           => 100.00,
        ]);

        // Deve retornar erro de validação (redirect back with errors)
        $response->assertSessionHasErrors();
    }

    // ─── Multi-tenancy (Isolamento) ───────────────────────────────────────

    public function test_pagamento_herda_empresa_do_pedido(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);
        $this->abrirCaixa($empresa, $admin);
        $pedido  = $this->criarPedidoComItens($empresa, 100.00);

        $this->actingAs($admin);

        $this->post(route('pdv.pagamento', $pedido->id), [
            'forma_pagamento' => 'pix',
            'valor'           => 100.00,
            'fechar_conta'    => 'true',
        ]);

        $this->assertDatabaseHas('pagamentos', [
            'pedido_id'  => $pedido->id,
            'empresa_id' => $empresa->id,
        ]);
    }

    public function test_admin_empresa_A_nao_ve_pagamentos_da_empresa_B(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA   = $this->criarAdmin($empresaA);

        // Criar pagamento na empresa B
        $pedidoB = $this->criarPedidoComItens($empresaB);

        Pagamento::create([
            'pedido_id'       => $pedidoB->id,
            'empresa_id'      => $empresaB->id,
            'valor'           => 100.00,
            'forma_pagamento' => 'dinheiro',
            'status'          => 'confirmado',
        ]);

        // Admin da empresa A não deve ver pagamentos da B (via Tenantable scope)
        $this->actingAs($adminA);

        $pagamentos = Pagamento::all();
        $this->assertCount(0, $pagamentos, 'Admin de A não pode ver pagamentos de B.');
    }
}
