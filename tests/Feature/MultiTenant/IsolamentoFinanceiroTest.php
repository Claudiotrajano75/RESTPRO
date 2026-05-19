<?php

namespace Tests\Feature\MultiTenant;

use App\Models\FichaTecnica;
use App\Models\MovimentacaoEstoque;
use App\Models\Pagamento;
use App\Models\Pedido;
use App\Models\EstoqueItem;
use App\Models\CardapioItem;
use App\Models\Mesa;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Auditoria final de multi-tenancy: garante que os 3 ultimos models que
 * tinham faltando o trait Tenantable (Pagamento, FichaTecnica,
 * MovimentacaoEstoque) agora respeitam o isolamento por empresa.
 */
class IsolamentoFinanceiroTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_so_ve_pagamentos_da_propria_empresa(): void
    {
        $empresaA = $this->criarEmpresa(['slug' => 'empresa-a']);
        $empresaB = $this->criarEmpresa(['slug' => 'empresa-b']);

        $mesaA = Mesa::factory()->create(['empresa_id' => $empresaA->id]);
        $mesaB = Mesa::factory()->create(['empresa_id' => $empresaB->id]);

        $pedidoA = Pedido::create([
            'mesa_id' => $mesaA->id, 'empresa_id' => $empresaA->id,
            'status' => 'pago', 'total' => 100, 'comanda_numero' => 1,
        ]);
        $pedidoB = Pedido::create([
            'mesa_id' => $mesaB->id, 'empresa_id' => $empresaB->id,
            'status' => 'pago', 'total' => 200, 'comanda_numero' => 1,
        ]);

        Pagamento::create([
            'pedido_id' => $pedidoA->id,
            'empresa_id' => $empresaA->id,
            'valor' => 100, 'forma_pagamento' => 'pix', 'status' => 'confirmado',
        ]);
        Pagamento::create([
            'pedido_id' => $pedidoB->id,
            'empresa_id' => $empresaB->id,
            'valor' => 200, 'forma_pagamento' => 'pix', 'status' => 'confirmado',
        ]);

        $adminA = $this->criarAdmin($empresaA);
        $this->actingAs($adminA);

        $pagamentos = Pagamento::all();
        $this->assertCount(1, $pagamentos);
        $this->assertSame((string) $empresaA->id, (string) $pagamentos->first()->empresa_id);
    }

    public function test_admin_so_ve_fichas_tecnicas_da_propria_empresa(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();

        $produtoA = CardapioItem::factory()->create(['empresa_id' => $empresaA->id]);
        $ingredienteA = EstoqueItem::create([
            'nome' => 'Farinha', 'unidade_medida' => 'kg',
            'quantidade_atual' => 10, 'quantidade_minima' => 1,
            'empresa_id' => $empresaA->id,
        ]);

        $produtoB = CardapioItem::factory()->create(['empresa_id' => $empresaB->id]);
        $ingredienteB = EstoqueItem::create([
            'nome' => 'Farinha', 'unidade_medida' => 'kg',
            'quantidade_atual' => 10, 'quantidade_minima' => 1,
            'empresa_id' => $empresaB->id,
        ]);

        FichaTecnica::create([
            'produto_id' => $produtoA->id,
            'ingrediente_id' => $ingredienteA->id,
            'quantidade' => 0.5,
            'empresa_id' => $empresaA->id,
        ]);
        FichaTecnica::create([
            'produto_id' => $produtoB->id,
            'ingrediente_id' => $ingredienteB->id,
            'quantidade' => 0.7,
            'empresa_id' => $empresaB->id,
        ]);

        $adminA = $this->criarAdmin($empresaA);
        $this->actingAs($adminA);

        $fichas = FichaTecnica::all();
        $this->assertCount(1, $fichas);
        $this->assertSame((string) $empresaA->id, (string) $fichas->first()->empresa_id);
    }

    public function test_admin_so_ve_movimentacoes_estoque_da_propria_empresa(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();

        $estoqueA = EstoqueItem::create([
            'nome' => 'X', 'unidade_medida' => 'kg',
            'quantidade_atual' => 10, 'quantidade_minima' => 1,
            'empresa_id' => $empresaA->id,
        ]);
        $estoqueB = EstoqueItem::create([
            'nome' => 'Y', 'unidade_medida' => 'kg',
            'quantidade_atual' => 10, 'quantidade_minima' => 1,
            'empresa_id' => $empresaB->id,
        ]);

        MovimentacaoEstoque::create([
            'estoque_item_id' => $estoqueA->id,
            'tipo' => 'entrada', 'quantidade' => 5,
            'motivo' => 'teste A',
            'usuario_id' => $this->criarAdmin($empresaA)->id,
            'empresa_id' => $empresaA->id,
        ]);
        MovimentacaoEstoque::create([
            'estoque_item_id' => $estoqueB->id,
            'tipo' => 'entrada', 'quantidade' => 3,
            'motivo' => 'teste B',
            'usuario_id' => $this->criarAdmin($empresaB)->id,
            'empresa_id' => $empresaB->id,
        ]);

        $adminA = $this->criarAdmin($empresaA);
        $this->actingAs($adminA);

        $movs = MovimentacaoEstoque::all();
        $this->assertCount(1, $movs);
        $this->assertSame('teste A', $movs->first()->motivo);
    }
}
