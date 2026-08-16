<?php

namespace Tests\Feature\Caixa;

use App\Models\Caixa;
use App\Models\CaixaMovimento;
use App\Models\CaixaFechamento;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CaixaFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(
            \Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class
        );
    }

    // ─── Abertura ─────────────────────────────────────────────────────────────

    public function test_admin_pode_abrir_caixa(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $this->actingAs($admin);

        $response = $this->post(route('caixa.abrir'), [
            'saldo_inicial' => 200.00,
            'observacao'    => 'Abertura do dia',
        ]);

        $response->assertJson(['sucesso' => true]);

        $this->assertDatabaseHas('caixas', [
            'empresa_id'    => $empresa->id,
            'status'        => 'aberto',
            'saldo_inicial' => 200.00,
            'saldo_final'   => 200.00,
        ]);
    }

    public function test_nao_pode_abrir_dois_caixas_simultaneos(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        Caixa::factory()->create([
            'empresa_id' => $empresa->id,
            'status'     => 'aberto',
        ]);

        $this->actingAs($admin);

        $response = $this->post(route('caixa.abrir'), [
            'saldo_inicial' => 100.00,
        ]);

        $response->assertStatus(422);
        $response->assertJson(['sucesso' => false]);
    }

    // ─── Movimentos ──────────────────────────────────────────────────────────

    public function test_admin_pode_registrar_suprimento_no_caixa(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $caixa = Caixa::factory()->create([
            'empresa_id' => $empresa->id,
            'status'     => 'aberto',
            'saldo_inicial' => 100,
            'saldo_final'   => 100,
            'suprimentos'   => 0,
            'entradas'      => 0,
        ]);

        $this->actingAs($admin);

        $response = $this->post(route('caixa.movimento'), [
            'tipo'  => 'suprimento',
            'valor' => 500.00,
            'motivo'=> 'Troco para o dia',
        ]);

        $response->assertJson(['sucesso' => true]);

        $this->assertDatabaseHas('caixa_movimentos', [
            'caixa_id' => $caixa->id,
            'tipo'     => 'suprimento',
            'valor'    => 500.00,
            'motivo'   => 'Troco para o dia',
        ]);

        // Verifica que o caixa foi atualizado
        $caixa->refresh();
        $this->assertEquals(500.00, (float) $caixa->suprimentos);
    }

    public function test_admin_pode_registrar_sangria_no_caixa(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $caixa = Caixa::factory()->create([
            'empresa_id' => $empresa->id,
            'status'     => 'aberto',
            'saldo_inicial' => 500,
            'saldo_final'   => 500,
            'sangrias'      => 0,
            'saidas'        => 0,
        ]);

        $this->actingAs($admin);

        $response = $this->post(route('caixa.movimento'), [
            'tipo'  => 'sangria',
            'valor' => 200.00,
            'motivo'=> 'Pagamento fornecedor',
        ]);

        $response->assertJson(['sucesso' => true]);

        $this->assertDatabaseHas('caixa_movimentos', [
            'caixa_id' => $caixa->id,
            'tipo'     => 'sangria',
            'valor'    => 200.00,
        ]);

        $caixa->refresh();
        $this->assertEquals(200.00, (float) $caixa->sangrias);
    }

    public function test_nao_pode_movimentar_sem_caixa_aberto(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $this->actingAs($admin);

        $response = $this->post(route('caixa.movimento'), [
            'tipo'  => 'suprimento',
            'valor' => 100.00,
        ]);

        $response->assertStatus(422);
        $response->assertJson(['sucesso' => false]);
    }

    // ─── Vendas ───────────────────────────────────────────────────────────────

    public function test_admin_pode_registrar_venda_no_caixa(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $caixa = Caixa::factory()->create([
            'empresa_id'      => $empresa->id,
            'status'          => 'aberto',
            'saldo_inicial'   => 100,
            'saldo_final'     => 100,
            'vendas_dinheiro' => 0,
            'vendas_pix'      => 0,
            'vendas_cartao'   => 0,
            'vendas_voucher'  => 0,
        ]);

        $this->actingAs($admin);

        $response = $this->post(route('caixa.venda'), [
            'forma_pagamento' => 'pix',
            'valor'           => 150.00,
        ]);

        $response->assertJson(['sucesso' => true]);

        $caixa->refresh();
        $this->assertEquals(150.00, (float) $caixa->vendas_pix);

        // Deve ter criado movimento de venda
        $this->assertDatabaseHas('caixa_movimentos', [
            'caixa_id' => $caixa->id,
            'tipo'     => 'venda',
            'subtipo'  => 'pix',
            'valor'    => 150.00,
        ]);
    }

    public function test_registra_venda_em_diferentes_formas_pagamento(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $caixa = Caixa::factory()->create([
            'empresa_id'      => $empresa->id,
            'status'          => 'aberto',
            'saldo_inicial'   => 0,
            'saldo_final'     => 0,
            'vendas_dinheiro' => 0,
            'vendas_pix'      => 0,
            'vendas_cartao'   => 0,
            'vendas_voucher'  => 0,
        ]);

        $this->actingAs($admin);

        // Venda em dinheiro
        $this->post(route('caixa.venda'), [
            'forma_pagamento' => 'dinheiro',
            'valor'           => 100.00,
        ])->assertJson(['sucesso' => true]);

        // Venda no cartão
        $this->post(route('caixa.venda'), [
            'forma_pagamento' => 'cartao',
            'valor'           => 250.00,
        ])->assertJson(['sucesso' => true]);

        $caixa->refresh();
        $this->assertEquals(100.00, (float) $caixa->vendas_dinheiro);
        $this->assertEquals(250.00, (float) $caixa->vendas_cartao);
        $this->assertEquals(350.00, (float) $caixa->getTotalVendas());
    }

    // ─── Fechamento ──────────────────────────────────────────────────────────

    public function test_admin_pode_fechar_caixa(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $caixa = Caixa::factory()->create([
            'empresa_id'      => $empresa->id,
            'status'          => 'aberto',
            'saldo_inicial'   => 200,
            'saldo_final'     => 200,
            'vendas_dinheiro' => 300,
            'vendas_pix'      => 150,
            'suprimentos'     => 100,
            'sangrias'        => 50,
            'descontos'       => 0,
            'cancelamentos'   => 0,
            'retiradas'       => 0,
        ]);

        $this->actingAs($admin);

        // saldo_esperado = 200 + 300 + 150 + 100 - 50 = 700
        // saldo_contado = 700 (sem diferença)

        $response = $this->post(route('caixa.fechar'), [
            'saldo_contado' => 700.00,
            'observacao'    => 'Fechamento do dia',
        ]);

        $response->assertJson(['sucesso' => true]);

        $caixa->refresh();
        $this->assertEquals('fechado', $caixa->status);
        $this->assertEquals(700.00, (float) $caixa->saldo_esperado);
        $this->assertEquals(700.00, (float) $caixa->saldo_final);
        $this->assertEquals(0.00, (float) $caixa->diferenca);

        // Verifica que criou registro de fechamento
        $this->assertDatabaseHas('caixa_fechamentos', [
            'caixa_id'    => $caixa->id,
            'saldo_esperado' => 700.00,
            'saldo_contado'  => 700.00,
            'diferenca'      => 0.00,
        ]);
    }

    public function test_fechamento_registra_diferenca_contabil(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $caixa = Caixa::factory()->create([
            'empresa_id'      => $empresa->id,
            'status'          => 'aberto',
            'saldo_inicial'   => 100,
            'saldo_final'     => 100,
            'vendas_dinheiro' => 200,
            'vendas_pix'      => 0,
            'suprimentos'     => 0,
            'sangrias'        => 0,
            'descontos'       => 0,
            'cancelamentos'   => 0,
            'retiradas'       => 0,
        ]);

        $this->actingAs($admin);

        // saldo_esperado = 100 + 200 = 300
        // saldo_contado = 280 (sobram 20 de diferença)

        $response = $this->post(route('caixa.fechar'), [
            'saldo_contado' => 280.00,
            'observacao'    => 'Diferença de 20 reais',
        ]);

        $response->assertJson(['sucesso' => true]);

        $caixa->refresh();
        $this->assertEquals('fechado', $caixa->status);
        $this->assertEquals(300.00, (float) $caixa->saldo_esperado);
        $this->assertEquals(280.00, (float) $caixa->saldo_final);
        $this->assertEquals(-20.00, (float) $caixa->diferenca);
    }

    public function test_nao_pode_fechar_sem_caixa_aberto(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $this->actingAs($admin);

        $response = $this->post(route('caixa.fechar'), [
            'saldo_contado' => 0,
        ]);

        $response->assertStatus(422);
        $response->assertJson(['sucesso' => false]);
    }

    public function test_nao_pode_fechar_caixa_ja_fechado(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        Caixa::factory()->fechado()->create([
            'empresa_id' => $empresa->id,
        ]);

        $this->actingAs($admin);

        $response = $this->post(route('caixa.fechar'), [
            'saldo_contado' => 100,
        ]);

        $response->assertStatus(422);
        $response->assertJson(['sucesso' => false]);
    }
}
