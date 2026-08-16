<?php

namespace Tests\Feature\Estoque;

use App\Models\EstoqueItem;
use App\Models\MovimentacaoEstoque;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EstoqueCrudTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Desativa apenas o CSRF — mantém SubstituteBindings (rota p/ modelo)
        $this->withoutMiddleware(
            \Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class
        );
    }

    public function test_admin_pode_criar_item_no_estoque(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $this->actingAs($admin);

        $response = $this->post(route('estoque.itens.store'), [
            'nome'             => 'Coca-Cola 600ml',
            'tipo'             => 'bebida',
            'categoria'        => 'Refrigerantes',
            'unidade_medida'   => 'un',
            'quantidade_atual' => 48,
            'quantidade_minima'=> 12,
            'custo_unitario'   => 4.50,
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('estoque_itens', [
            'nome'             => 'Coca-Cola 600ml',
            'tipo'             => 'bebida',
            'empresa_id'       => $empresa->id,
            'quantidade_atual' => 48,
        ]);

        // Deve ter criado movimentação de entrada inicial
        $this->assertDatabaseHas('movimentacoes_estoque', [
            'tipo'      => 'entrada',
            'quantidade'=> 48,
            'motivo'    => 'Estoque inicial',
        ]);
    }

    public function test_admin_pode_dar_entrada_no_estoque(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        $item = EstoqueItem::factory()->create([
            'empresa_id'       => $empresa->id,
            'quantidade_atual' => 10,
        ]);

        $this->actingAs($admin);

        $response = $this->post(route('estoque.itens.entrada', $item->id), [
            'quantidade' => 20,
            'motivo'     => 'Compra de fornecedor',
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('estoque_itens', [
            'id'               => $item->id,
            'quantidade_atual' => 30, // 10 + 20
        ]);

        $this->assertDatabaseHas('movimentacoes_estoque', [
            'estoque_item_id' => $item->id,
            'tipo'            => 'entrada',
            'quantidade'      => 20,
        ]);
    }

    public function test_admin_pode_dar_baixa_no_estoque(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        $item = EstoqueItem::factory()->create([
            'empresa_id'       => $empresa->id,
            'quantidade_atual' => 50,
        ]);

        $this->actingAs($admin);

        $response = $this->post(route('estoque.itens.saida', $item->id), [
            'quantidade' => 10,
            'motivo'     => 'Venda',
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('estoque_itens', [
            'id'               => $item->id,
            'quantidade_atual' => 40, // 50 - 10
        ]);

        $this->assertDatabaseHas('movimentacoes_estoque', [
            'estoque_item_id' => $item->id,
            'tipo'            => 'saida',
            'quantidade'      => 10,
        ]);
    }

    public function test_nao_pode_baixar_mais_que_o_estoque_disponivel(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        $item = EstoqueItem::factory()->create([
            'empresa_id'       => $empresa->id,
            'quantidade_atual' => 5,
        ]);

        $this->actingAs($admin);

        $response = $this->post(route('estoque.itens.saida', $item->id), [
            'quantidade' => 10, // > 5 disponível
            'motivo'     => 'Tentativa de baixa maior que estoque',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('error');

        // Estoque não deve ter mudado
        $this->assertDatabaseHas('estoque_itens', [
            'id'               => $item->id,
            'quantidade_atual' => 5,
        ]);
    }

    public function test_admin_pode_editar_item(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        $item = EstoqueItem::factory()->create([
            'empresa_id' => $empresa->id,
            'nome'       => 'Nome Antigo',
        ]);

        $this->actingAs($admin);

        $response = $this->put(route('estoque.itens.update', $item->id), [
            'nome'             => 'Nome Novo',
            'tipo'             => 'bebida',
            'categoria'        => 'Sucos',
            'unidade_medida'   => 'L',
            'quantidade_minima'=> 5,
            'custo_unitario'   => 8.00,
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('estoque_itens', [
            'id'   => $item->id,
            'nome' => 'Nome Novo',
        ]);

        $this->assertDatabaseMissing('estoque_itens', [
            'id'   => $item->id,
            'nome' => 'Nome Antigo',
        ]);
    }

    public function test_admin_pode_excluir_item(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        $item = EstoqueItem::factory()->create([
            'empresa_id' => $empresa->id,
        ]);

        $this->actingAs($admin);

        $this->assertDatabaseHas('estoque_itens', ['id' => $item->id]);

        $response = $this->delete(route('estoque.itens.destroy', $item->id));

        $response->assertRedirect();

        $this->assertDatabaseMissing('estoque_itens', ['id' => $item->id]);
    }
}
