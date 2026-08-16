<?php

namespace Tests\Feature\Financeiro;

use App\Helpers\ConfigHelper;
use App\Models\Caixa;
use App\Models\CardapioItem;
use App\Models\ContaPagar;
use App\Models\Empresa;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\PedidoItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DreCalculationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(
            \Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class
        );
    }

    private function criarPedidoPago(Empresa $empresa, float $total, float $custo, ?string $data = null): Pedido
    {
        $mesa = Mesa::factory()->create([
            'empresa_id' => $empresa->id,
            'status'     => 'ocupada',
        ]);

        $createdAt = $data ?? now()->toDateTimeString();

        $pedido = Pedido::factory()->pago()->create([
            'empresa_id'    => $empresa->id,
            'mesa_id'       => $mesa->id,
            'total'         => $total,
            'taxa_servico'  => 0,
            'desconto'      => 0,
            'comanda_numero' => 1,
            'created_at'    => $createdAt,
        ]);

        $produto = CardapioItem::factory()->create([
            'empresa_id' => $empresa->id,
            'preco'      => $total,
            'custo'      => $custo,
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
            'created_at'     => $createdAt,
        ]);

        return $pedido;
    }

    private function getDreData(array $params = []): array
    {
        $response = $this->get(route('dre.index', $params));
        // Extrai os dados Inertia do response
        $pageData = $response->original->getData()['page']['props'] ?? [];
        return $pageData;
    }

    // ─── Cálculos Básicos ─────────────────────────────────────────────────

    public function test_dre_calcula_faturamento_bruto(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);

        $this->criarPedidoPago($empresa, 100.00, 30.00);
        $this->criarPedidoPago($empresa, 200.00, 60.00);
        $this->criarPedidoPago($empresa, 300.00, 90.00);

        $this->actingAs($admin);

        $data = $this->getDreData();

        $this->assertEqualsWithDelta(600.00, $data['dre']['faturamento_bruto'], 0.01);
        $this->assertEquals(3, $data['dre']['quantidade_pedidos']);
    }

    public function test_dre_calcula_custo_produtos(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);

        $this->criarPedidoPago($empresa, 100.00, 30.00);
        $this->criarPedidoPago($empresa, 200.00, 60.00);
        $this->criarPedidoPago($empresa, 300.00, 90.00);

        $this->actingAs($admin);

        $data = $this->getDreData();

        $this->assertEqualsWithDelta(180.00, $data['dre']['custo_produtos'], 0.01);
        $this->assertEqualsWithDelta(420.00, $data['dre']['lucro_bruto'], 0.01);
    }

    public function test_dre_calcula_ticket_medio(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);

        $this->criarPedidoPago($empresa, 100.00, 30.00);
        $this->criarPedidoPago($empresa, 300.00, 90.00);

        $this->actingAs($admin);

        $data = $this->getDreData();

        $this->assertEqualsWithDelta(200.00, $data['dre']['ticket_medio'], 0.01);
    }

    // ─── Despesas Operacionais ────────────────────────────────────────────

    public function test_dre_inclui_despesas_operacionais(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);

        $this->criarPedidoPago($empresa, 1000.00, 300.00);

        ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Aluguel',
            'valor'       => 200.00,
            'categoria'   => 'fixo',
            'status'      => 'pago',
            'pago_em'     => now()->toDateString(),
            'vencimento'  => now()->toDateString(),
        ]);

        $this->actingAs($admin);

        $data = $this->getDreData();

        $this->assertEqualsWithDelta(200.00, $data['dre']['despesas_operacionais'], 0.01);
    }

    public function test_dre_calcula_lucro_liquido_com_despesas(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);

        $this->criarPedidoPago($empresa, 1000.00, 300.00);

        ContaPagar::create([
            'empresa_id'  => $empresa->id,
            'descricao'   => 'Conta de Luz',
            'valor'       => 200.00,
            'categoria'   => 'variavel',
            'status'      => 'pago',
            'pago_em'     => now()->toDateString(),
            'vencimento'  => now()->toDateString(),
        ]);

        $comissaoPercentual = ConfigHelper::comissaoGarcomPercentual();
        $comissaoEsperada = 1000.00 * ($comissaoPercentual / 100);
        $lucroEsperado = 700.00 - 200.00 - $comissaoEsperada; // lucro_bruto - despesas - comissao

        $this->actingAs($admin);

        $data = $this->getDreData();

        $this->assertEqualsWithDelta($comissaoEsperada, $data['dre']['comissao_garcons'], 0.01);
        $this->assertEqualsWithDelta($lucroEsperado, $data['dre']['lucro_liquido'], 0.01);
    }

    public function test_dre_calcula_margem_de_lucro(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);

        $this->criarPedidoPago($empresa, 500.00, 100.00);

        $comissaoPercentual = ConfigHelper::comissaoGarcomPercentual();
        $comissaoEsperada = 500.00 * ($comissaoPercentual / 100);
        $lucroLiquido = 400.00 - $comissaoEsperada; // lucro_bruto - comissao (sem despesas)
        $margemEsperada = $lucroLiquido / 500.00 * 100;

        $this->actingAs($admin);

        $data = $this->getDreData();

        $this->assertEqualsWithDelta($margemEsperada, $data['dre']['margem_lucro'], 0.1);
    }

    // ─── Filtro por Período ───────────────────────────────────────────────

    public function test_dre_filtra_por_mes(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);

        // Pedido no mês passado
        $this->criarPedidoPago($empresa, 500.00, 150.00, now()->subMonth()->toDateTimeString());

        // Pedido no mês atual
        $this->criarPedidoPago($empresa, 300.00, 90.00, now()->toDateTimeString());

        $this->actingAs($admin);

        $data = $this->getDreData([
            'ano' => now()->year,
            'mes' => now()->month,
        ]);

        $this->assertEqualsWithDelta(300.00, $data['dre']['faturamento_bruto'], 0.01);
        $this->assertEquals(1, $data['dre']['quantidade_pedidos']);
    }

    public function test_dre_filtra_por_ano(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);

        // Pedido no ano passado
        $this->criarPedidoPago($empresa, 1000.00, 300.00, now()->subYear()->toDateTimeString());

        // Pedido no ano atual
        $this->criarPedidoPago($empresa, 600.00, 180.00, now()->toDateTimeString());

        $this->actingAs($admin);

        $data = $this->getDreData(['ano' => now()->year]);

        $this->assertEqualsWithDelta(600.00, $data['dre']['faturamento_bruto'], 0.01);
    }

    // ─── DRE com Zero ─────────────────────────────────────────────────────

    public function test_dre_sem_pedidos_retorna_zero(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);

        $this->actingAs($admin);

        $data = $this->getDreData();

        $this->assertEqualsWithDelta(0.0, $data['dre']['faturamento_bruto'], 0.01);
        $this->assertEquals(0, $data['dre']['quantidade_pedidos']);
        $this->assertEqualsWithDelta(0.0, $data['dre']['ticket_medio'], 0.01);
        $this->assertEqualsWithDelta(0.0, $data['dre']['custo_produtos'], 0.01);
        $this->assertEqualsWithDelta(0.0, $data['dre']['lucro_bruto'], 0.01);
        $this->assertEqualsWithDelta(0.0, $data['dre']['margem_lucro'], 0.01);
    }

    // ─── Vendas Por Dia/Mês ───────────────────────────────────────────────

    public function test_dre_retorna_vendas_por_dia(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);

        $this->criarPedidoPago($empresa, 100.00, 30.00, now()->toDateTimeString());
        $this->criarPedidoPago($empresa, 200.00, 60.00, now()->toDateTimeString());

        $this->actingAs($admin);

        $data = $this->getDreData();

        $this->assertNotEmpty($data['vendasPorDia']);
        $this->assertGreaterThan(0, count($data['vendasPorDia']));
    }

    public function test_dre_retorna_vendas_por_mes(): void
    {
        $empresa = $this->criarEmpresa();
        $admin   = $this->criarAdmin($empresa);

        $this->criarPedidoPago($empresa, 300.00, 90.00, now()->toDateTimeString());

        $this->actingAs($admin);

        $data = $this->getDreData();

        $this->assertCount(12, $data['vendasPorMes']);
    }
}
