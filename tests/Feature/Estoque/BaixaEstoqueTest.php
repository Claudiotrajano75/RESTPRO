<?php

namespace Tests\Feature\Estoque;

use App\Models\Caixa;
use App\Models\CardapioItem;
use App\Models\EstoqueItem;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\PedidoItem;
use App\Models\FichaTecnica;
use App\Services\EstoqueService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BaixaEstoqueTest extends TestCase
{
    use RefreshDatabase;

    public function test_baixa_estoque_reduz_bebida_vinculada(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        $estoqueItem = EstoqueItem::factory()->bebida()->create([
            'empresa_id'       => $empresa->id,
            'quantidade_atual' => 60,
        ]);

        $produto = CardapioItem::factory()->create([
            'empresa_id'      => $empresa->id,
            'categoria'       => 'Bebidas',
            'estoque_item_id' => $estoqueItem->id,
        ]);

        $pedido = Pedido::factory()->create([
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 100,
        ]);

        PedidoItem::create([
            'pedido_id'      => $pedido->id,
            'item_id'        => $produto->id,
            'quantidade'     => 3,  // 3 unidades
            'preco_unitario' => $produto->preco,
            'setor'          => 'bar',
            'valor_total'    => $produto->preco * 3,
            'empresa_id'     => $empresa->id,
        ]);

        // Executa a baixa manual de estoque (simula o que acontece no fechamento)
        /** @var EstoqueService $service */
        $service = app(EstoqueService::class);
        $resultado = $service->baixarEstoque($pedido, $admin->id);

        $this->assertTrue($resultado['completo']);
        $this->assertEmpty($resultado['alertas'], 'Não deve ter alertas de estoque insuficiente');

        // Verifica se o estoque foi reduzido: 60 - 3 = 57
        $this->assertDatabaseHas('estoque_itens', [
            'id'               => $estoqueItem->id,
            'quantidade_atual' => 57,
        ]);

        // Verifica se criou movimentação de saída
        $this->assertDatabaseHas('movimentacoes_estoque', [
            'estoque_item_id' => $estoqueItem->id,
            'tipo'            => 'saida',
            'quantidade'      => 3,
            'pedido_id'       => $pedido->id,
        ]);
    }

    public function test_baixa_estoque_por_ficha_tecnica_reduz_ingredientes(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        // Ingredientes no estoque
        $farinha = EstoqueItem::factory()->insumo()->create([
            'empresa_id'       => $empresa->id,
            'quantidade_atual' => 5000, // gramas
            'unidade_medida'   => 'g',
        ]);
        $ovos = EstoqueItem::factory()->insumo()->create([
            'empresa_id'       => $empresa->id,
            'quantidade_atual' => 24,  // unidades
            'unidade_medida'   => 'un',
        ]);

        // Produto do cardápio (sem estoque_item_id — usa ficha técnica)
        $produto = CardapioItem::factory()->create([
            'empresa_id'      => $empresa->id,
            'categoria'       => 'Massas',
            'estoque_item_id' => null,
        ]);

        // Ficha Técnica: 200g de farinha + 2 ovos por porção
        FichaTecnica::create([
            'produto_id'     => $produto->id,
            'ingrediente_id' => $farinha->id,
            'quantidade'     => 200,
            'empresa_id'     => $empresa->id,
        ]);
        FichaTecnica::create([
            'produto_id'     => $produto->id,
            'ingrediente_id' => $ovos->id,
            'quantidade'     => 2,
            'empresa_id'     => $empresa->id,
        ]);

        $pedido = Pedido::factory()->create([
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 50,
        ]);

        PedidoItem::create([
            'pedido_id'      => $pedido->id,
            'item_id'        => $produto->id,
            'quantidade'     => 2,  // 2 porções
            'preco_unitario' => $produto->preco,
            'setor'          => 'cozinha',
            'valor_total'    => $produto->preco * 2,
            'empresa_id'     => $empresa->id,
        ]);

        /** @var EstoqueService $service */
        $service = app(EstoqueService::class);
        $resultado = $service->baixarEstoque($pedido, $admin->id);

        $this->assertTrue($resultado['completo']);

        // 2 porções = 400g de farinha (5000 - 400 = 4600)
        $this->assertDatabaseHas('estoque_itens', [
            'id'               => $farinha->id,
            'quantidade_atual' => 4600,
        ]);

        // 2 porções = 4 ovos (24 - 4 = 20)
        $this->assertDatabaseHas('estoque_itens', [
            'id'               => $ovos->id,
            'quantidade_atual' => 20,
        ]);
    }

    public function test_baixa_estoque_avisa_quando_estoque_insuficiente(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $estoqueItem = EstoqueItem::factory()->bebida()->create([
            'empresa_id'       => $empresa->id,
            'quantidade_atual' => 2, // só 2 unidades
        ]);

        $produto = CardapioItem::factory()->create([
            'empresa_id'      => $empresa->id,
            'categoria'       => 'Bebidas',
            'estoque_item_id' => $estoqueItem->id,
        ]);

        $pedido = Pedido::factory()->create([
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 100,
        ]);

        PedidoItem::create([
            'pedido_id'      => $pedido->id,
            'item_id'        => $produto->id,
            'quantidade'     => 5, // quer 5, mas só tem 2
            'preco_unitario' => $produto->preco,
            'setor'          => 'bar',
            'valor_total'    => $produto->preco * 5,
            'empresa_id'     => $empresa->id,
        ]);

        /** @var EstoqueService $service */
        $service = app(EstoqueService::class);
        $resultado = $service->baixarEstoque($pedido, $admin->id);

        // Deve ter alertas de estoque insuficiente
        $this->assertNotEmpty($resultado['alertas']);
        $this->assertCount(1, $resultado['alertas']);

        // A baixa ainda acontece (estoque fica negativo) — comportamento esperado
        $this->assertTrue($resultado['completo']);

        $this->assertDatabaseHas('estoque_itens', [
            'id'               => $estoqueItem->id,
            'quantidade_atual' => -3, // 2 - 5 = -3
        ]);
    }

    public function test_baixa_estoque_ignora_produto_sem_vinculo_e_sem_ficha(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $produto = CardapioItem::factory()->create([
            'empresa_id'      => $empresa->id,
            'estoque_item_id' => null, // sem vínculo com estoque
        ]);

        $pedido = Pedido::factory()->create([
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 30,
        ]);

        PedidoItem::create([
            'pedido_id'      => $pedido->id,
            'item_id'        => $produto->id,
            'quantidade'     => 1,
            'preco_unitario' => $produto->preco,
            'setor'          => 'cozinha',
            'valor_total'    => $produto->preco,
            'empresa_id'     => $empresa->id,
        ]);

        /** @var EstoqueService $service */
        $service = app(EstoqueService::class);
        $resultado = $service->baixarEstoque($pedido, $admin->id);

        // Completo sem alertas (produto ignorado)
        $this->assertTrue($resultado['completo']);
        $this->assertEmpty($resultado['alertas']);
    }
}
