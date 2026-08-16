<?php

namespace Tests\Feature\Caixa;

use App\Models\Caixa;
use App\Models\CaixaMovimento;
use App\Models\CaixaFechamento;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CaixaIsolamentoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(
            \Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class
        );
    }

    // ─── Isolamento Multi-Tenant ──────────────────────────────────────────

    public function test_admin_empresa_A_nao_ve_caixa_da_empresa_B(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA   = $this->criarAdmin($empresaA);

        // Caixa da empresa B (aberto)
        Caixa::factory()->create([
            'empresa_id' => $empresaB->id,
            'status'     => 'aberto',
        ]);

        $this->actingAs($adminA);

        $caixas = Caixa::all();
        $this->assertCount(0, $caixas, 'Admin de A não pode ver caixas de B.');
    }

    public function test_admin_empresa_A_nao_ve_fechamento_da_empresa_B(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA   = $this->criarAdmin($empresaA);
        $adminB   = $this->criarAdmin($empresaB);

        // Caixa fechado da empresa B com fechamento
        $caixaB = Caixa::factory()->fechado()->create([
            'empresa_id' => $empresaB->id,
        ]);

        CaixaFechamento::create([
            'caixa_id'       => $caixaB->id,
            'saldo_inicial'  => 100,
            'saldo_esperado' => 100,
            'saldo_contado'  => 100,
            'diferenca'      => 0,
            'observacoes'    => 'Teste B',
            'user_id'        => $adminB->id,
            'empresa_id'     => $empresaB->id,
        ]);

        $this->actingAs($adminA);

        $fechamentos = CaixaFechamento::all();
        $this->assertCount(0, $fechamentos, 'Admin de A não pode ver fechamentos de B.');
    }

    public function test_admin_empresa_A_nao_ve_movimentos_da_empresa_B(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA   = $this->criarAdmin($empresaA);

        // Caixa da B com movimento
        $caixaB = Caixa::factory()->create([
            'empresa_id' => $empresaB->id,
            'status'     => 'aberto',
        ]);

        CaixaMovimento::create([
            'caixa_id'   => $caixaB->id,
            'tipo'       => 'sangria',
            'valor'      => 100,
            'motivo'     => 'Pagamento B',
            'empresa_id' => $empresaB->id,
        ]);

        $this->actingAs($adminA);

        $movimentos = CaixaMovimento::all();
        $this->assertCount(0, $movimentos, 'Admin de A não pode ver movimentos de B.');
    }

    // ─── Super Admin vê tudo ──────────────────────────────────────────────

    public function test_super_admin_ve_caixas_de_todas_empresas(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $superAdmin = $this->criarSuperAdmin();

        Caixa::factory()->create(['empresa_id' => $empresaA->id, 'status' => 'aberto']);
        Caixa::factory()->create(['empresa_id' => $empresaB->id, 'status' => 'aberto']);

        $this->actingAs($superAdmin);

        $this->assertCount(2, Caixa::all());
    }

    public function test_super_admin_ve_fechamentos_de_todas_empresas(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA   = $this->criarAdmin($empresaA);
        $adminB   = $this->criarAdmin($empresaB);
        $superAdmin = $this->criarSuperAdmin();

        $caixaA = Caixa::factory()->fechado()->create(['empresa_id' => $empresaA->id]);
        $caixaB = Caixa::factory()->fechado()->create(['empresa_id' => $empresaB->id]);

        CaixaFechamento::create(['caixa_id' => $caixaA->id, 'saldo_inicial' => 100, 'saldo_esperado' => 100, 'saldo_contado' => 100, 'diferenca' => 0, 'observacoes' => 'Teste A', 'user_id' => $adminA->id, 'empresa_id' => $empresaA->id]);
        CaixaFechamento::create(['caixa_id' => $caixaB->id, 'saldo_inicial' => 200, 'saldo_esperado' => 200, 'saldo_contado' => 200, 'diferenca' => 0, 'observacoes' => 'Teste B', 'user_id' => $adminB->id, 'empresa_id' => $empresaB->id]);

        $this->actingAs($superAdmin);

        $this->assertCount(2, CaixaFechamento::all());
    }

    // ─── Isolamento via API ───────────────────────────────────────────────

    public function test_api_caixa_atual_retorna_so_da_empresa_do_admin(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA   = $this->criarAdmin($empresaA);

        // Caixa aberto na empresa A
        Caixa::factory()->create([
            'empresa_id' => $empresaA->id,
            'status'     => 'aberto',
        ]);

        // Caixa aberto na empresa B (não deve aparecer)
        Caixa::factory()->create([
            'empresa_id' => $empresaB->id,
            'status'     => 'aberto',
        ]);

        $this->actingAs($adminA);

        $response = $this->getJson(route('caixa.atual'));
        $response->assertJson([
            'caixa' => [
                'empresa_id' => $empresaA->id,
                'status'     => 'aberto',
            ],
        ]);
    }

    public function test_api_movimentos_retorna_so_da_empresa_do_admin(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA   = $this->criarAdmin($empresaA);

        $caixaA = Caixa::factory()->create([
            'empresa_id' => $empresaA->id,
            'status'     => 'aberto',
        ]);

        $caixaB = Caixa::factory()->create([
            'empresa_id' => $empresaB->id,
            'status'     => 'aberto',
        ]);

        // Movimento na empresa A
        CaixaMovimento::create([
            'caixa_id'   => $caixaA->id,
            'tipo'       => 'suprimento',
            'valor'      => 500,
            'motivo'     => 'Troco A',
            'empresa_id' => $empresaA->id,
        ]);

        // Movimento na empresa B (não deve aparecer)
        CaixaMovimento::create([
            'caixa_id'   => $caixaB->id,
            'tipo'       => 'sangria',
            'valor'      => 200,
            'motivo'     => 'Pagamento B',
            'empresa_id' => $empresaB->id,
        ]);

        $this->actingAs($adminA);

        $response = $this->getJson(route('caixa.movimentos'));
        $response->assertJsonCount(1, 'movimentos'); // Só 1 movimento (de A)
        $response->assertJson([
            'movimentos' => [
                ['motivo' => 'Troco A'],
            ],
        ]);
    }
}
