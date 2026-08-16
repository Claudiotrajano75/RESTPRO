<?php

namespace Tests\Feature\Financeiro;

use App\Models\ContaPagar;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ContaPagarTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(
            \Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class
        );
    }

    // ─── CRUD ─────────────────────────────────────────────────────────────────

    public function test_admin_pode_criar_conta_a_pagar(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $this->actingAs($admin);

        $response = $this->post(route('financeiro.contas.store'), [
            'descricao'  => 'Aluguel do espaço',
            'categoria'  => 'fixo',
            'valor'      => 3500.00,
            'vencimento' => now()->addDays(15)->format('Y-m-d'),
            'recorrente' => true,
            'observacoes'=> 'Pagamento mensal',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('contas_pagar', [
            'empresa_id' => $empresa->id,
            'descricao'  => 'Aluguel do espaço',
            'categoria'  => 'fixo',
            'valor'      => 3500.00,
            'recorrente' => true,
        ]);
    }

    public function test_validacao_campos_obrigatorios_ao_criar(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $this->actingAs($admin);

        // Envia dados vazios
        $response = $this->post(route('financeiro.contas.store'), []);

        $response->assertSessionHasErrors(['descricao', 'categoria', 'valor', 'vencimento']);
    }

    public function test_validacao_categoria_invalida(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $this->actingAs($admin);

        $response = $this->post(route('financeiro.contas.store'), [
            'descricao'  => 'Conta inválida',
            'categoria'  => 'categoria_inexistente',
            'valor'      => 100.00,
            'vencimento' => now()->format('Y-m-d'),
        ]);

        $response->assertSessionHasErrors('categoria');
    }

    public function test_admin_pode_editar_conta_a_pagar(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $conta = ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Conta Antiga',
            'categoria'   => 'fixo',
            'valor'       => 1000.00,
            'vencimento'  => now()->addDays(10)->format('Y-m-d'),
            'created_by'  => $admin->id,
        ]);

        $this->actingAs($admin);

        $response = $this->put(route('financeiro.contas.update', $conta->id), [
            'descricao'  => 'Conta Editada',
            'categoria'  => 'variavel',
            'valor'      => 1500.00,
            'vencimento' => now()->addDays(20)->format('Y-m-d'),
            'recorrente' => false,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $conta->refresh();
        $this->assertEquals('Conta Editada', $conta->descricao);
        $this->assertEquals('variavel', $conta->categoria);
        $this->assertEquals(1500.00, (float) $conta->valor);
    }

    public function test_admin_pode_excluir_conta_a_pagar(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $conta = ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Conta para excluir',
            'categoria'   => 'outros',
            'valor'       => 500.00,
            'vencimento'  => now()->addDays(5)->format('Y-m-d'),
            'created_by'  => $admin->id,
        ]);

        $this->actingAs($admin);

        $this->assertDatabaseHas('contas_pagar', ['id' => $conta->id]);

        $response = $this->delete(route('financeiro.contas.destroy', $conta->id));

        $response->assertRedirect();
        $response->assertSessionHas('success');

        // Soft delete
        $this->assertSoftDeleted('contas_pagar', ['id' => $conta->id]);
    }

    // ─── Pagamento ───────────────────────────────────────────────────────────

    public function test_admin_pode_marcar_conta_como_paga(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $conta = ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Conta de Luz',
            'categoria'   => 'fixo',
            'valor'       => 800.00,
            'vencimento'  => now()->format('Y-m-d'),
            'created_by'  => $admin->id,
        ]);

        $this->actingAs($admin);

        $this->assertNull($conta->pago_em);

        $response = $this->post(route('financeiro.contas.pagar', $conta->id), [
            'pago_em'         => now()->format('Y-m-d'),
            'forma_pagamento' => 'pix',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $conta->refresh();
        $this->assertNotNull($conta->pago_em);
        $this->assertEquals('pix', $conta->forma_pagamento);
        $this->assertEquals('pago', $conta->status);
    }

    public function test_validacao_campos_ao_pagar(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $conta = ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Conta Teste',
            'categoria'   => 'fixo',
            'valor'       => 300.00,
            'vencimento'  => now()->format('Y-m-d'),
            'created_by'  => $admin->id,
        ]);

        $this->actingAs($admin);

        // Sem data de pagamento deve falhar
        $this->post(route('financeiro.contas.pagar', $conta->id), [
            'forma_pagamento' => 'pix',
        ])->assertSessionHasErrors('pago_em');

        // Sem forma de pagamento deve falhar
        $this->post(route('financeiro.contas.pagar', $conta->id), [
            'pago_em' => now()->format('Y-m-d'),
        ])->assertSessionHasErrors('forma_pagamento');
    }

    // ─── Status e Scopes ─────────────────────────────────────────────────────

    public function test_status_calculado_automaticamente(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        // Conta paga
        $contaPaga = ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Já paga',
            'categoria'   => 'fixo',
            'valor'       => 100.00,
            'vencimento'  => now()->subDays(10)->format('Y-m-d'),
            'pago_em'     => now()->subDays(5)->format('Y-m-d'),
            'created_by'  => $admin->id,
        ]);

        // Conta vencida (não paga e vencimento passou)
        $contaVencida = ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Vencida',
            'categoria'   => 'fixo',
            'valor'       => 200.00,
            'vencimento'  => now()->subDays(3)->format('Y-m-d'),
            'created_by'  => $admin->id,
        ]);

        // Conta pendente (não paga e vencimento futuro)
        $contaPendente = ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'A vencer',
            'categoria'   => 'fixo',
            'valor'       => 300.00,
            'vencimento'  => now()->addDays(10)->format('Y-m-d'),
            'created_by'  => $admin->id,
        ]);

        $this->assertEquals('pago', $contaPaga->status);
        $this->assertEquals('vencido', $contaVencida->status);
        $this->assertEquals('pendente', $contaPendente->status);
    }

    public function test_scope_pagas_retorna_apenas_contas_pagas(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Paga',
            'categoria'   => 'fixo',
            'valor'       => 100.00,
            'vencimento'  => now()->format('Y-m-d'),
            'pago_em'     => now()->format('Y-m-d'),
            'created_by'  => $admin->id,
        ]);

        ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Não paga',
            'categoria'   => 'fixo',
            'valor'       => 200.00,
            'vencimento'  => now()->addDays(5)->format('Y-m-d'),
            'created_by'  => $admin->id,
        ]);

        $pagas = ContaPagar::pagas()->get();
        $this->assertCount(1, $pagas);
        $this->assertEquals('Paga', $pagas->first()->descricao);
    }

    public function test_scope_vencidas_retorna_apenas_contas_vencidas(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Vencida',
            'categoria'   => 'fixo',
            'valor'       => 100.00,
            'vencimento'  => now()->subDays(5)->format('Y-m-d'),
            'created_by'  => $admin->id,
        ]);

        ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Futura',
            'categoria'   => 'fixo',
            'valor'       => 200.00,
            'vencimento'  => now()->addDays(5)->format('Y-m-d'),
            'created_by'  => $admin->id,
        ]);

        $vencidas = ContaPagar::vencidas()->get();
        $this->assertCount(1, $vencidas);
        $this->assertEquals('Vencida', $vencidas->first()->descricao);
    }

    // ─── Multi-tenancy ───────────────────────────────────────────────────────

    public function test_admin_so_ve_contas_da_propria_empresa(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA = $this->criarAdmin($empresaA);

        // Conta da empresa A
        ContaPagar::create([
            'empresa_id'  => $empresaA->id,
            'descricao'   => 'Conta da Empresa A',
            'categoria'   => 'fixo',
            'valor'       => 1000.00,
            'vencimento'  => now()->addDays(5)->format('Y-m-d'),
            'created_by'  => $adminA->id,
        ]);

        // Conta da empresa B
        ContaPagar::create([
            'empresa_id'  => $empresaB->id,
            'descricao'   => 'Conta da Empresa B',
            'categoria'   => 'fixo',
            'valor'       => 2000.00,
            'vencimento'  => now()->addDays(5)->format('Y-m-d'),
            'created_by'  => $this->criarAdmin($empresaB)->id,
        ]);

        $this->actingAs($adminA);

        $contas = ContaPagar::all();
        $this->assertCount(1, $contas);
        $this->assertEquals('Conta da Empresa A', $contas->first()->descricao);
    }

    // ─── Recorrência ─────────────────────────────────────────────────────────

    public function test_conta_recorrente_cria_proximo_mes_ao_pagar(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $conta = ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Assinatura Mensal',
            'categoria'   => 'fixo',
            'valor'       => 99.90,
            'vencimento'  => now()->format('Y-m-d'),
            'recorrente'  => true,
            'created_by'  => $admin->id,
        ]);

        $this->actingAs($admin);

        $this->post(route('financeiro.contas.pagar', $conta->id), [
            'pago_em'         => now()->format('Y-m-d'),
            'forma_pagamento' => 'pix',
        ]);

        // Deve ter criado uma nova conta para o próximo mês
        $this->assertDatabaseHas('contas_pagar', [
            'descricao'  => 'Assinatura Mensal',
            'valor'      => 99.90,
            'recorrente' => true,
            'pago_em'    => null, // nova conta não está paga
        ]);

        // Deve ter 2 contas no total (a original + a cópia)
        $this->assertEquals(2, ContaPagar::count());
    }

    public function test_conta_nao_recorrente_nao_duplica_ao_pagar(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $conta = ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Pagamento Único',
            'categoria'   => 'variavel',
            'valor'       => 500.00,
            'vencimento'  => now()->format('Y-m-d'),
            'recorrente'  => false,
            'created_by'  => $admin->id,
        ]);

        $this->actingAs($admin);

        $this->post(route('financeiro.contas.pagar', $conta->id), [
            'pago_em'         => now()->format('Y-m-d'),
            'forma_pagamento' => 'transferencia',
        ]);

        // Apenas a conta original
        $this->assertEquals(1, ContaPagar::count());
    }
}
