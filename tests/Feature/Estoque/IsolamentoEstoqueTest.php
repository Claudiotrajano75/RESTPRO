<?php

namespace Tests\Feature\Estoque;

use App\Models\EstoqueItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IsolamentoEstoqueTest extends TestCase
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

    public function test_admin_so_ve_itens_da_propria_empresa(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA = $this->criarAdmin($empresaA);

        EstoqueItem::factory()->count(3)->create(['empresa_id' => $empresaA->id]);
        EstoqueItem::factory()->count(5)->create(['empresa_id' => $empresaB->id]);

        $this->actingAs($adminA);

        $itens = EstoqueItem::all();

        $this->assertCount(3, $itens, 'Admin de A não pode ver itens de B.');
        foreach ($itens as $item) {
            $this->assertSame($empresaA->id, $item->empresa_id);
        }
    }

    public function test_super_admin_ve_todos_itens(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $superAdmin = $this->criarSuperAdmin();

        EstoqueItem::factory()->count(3)->create(['empresa_id' => $empresaA->id]);
        EstoqueItem::factory()->count(5)->create(['empresa_id' => $empresaB->id]);

        $this->actingAs($superAdmin);

        $this->assertCount(8, EstoqueItem::all());
    }

    public function test_item_criado_via_controller_herda_empresa_do_usuario(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);

        $this->actingAs($admin);

        $this->post(route('estoque.itens.store'), [
            'nome'             => 'Item Teste',
            'tipo'             => 'insumo',
            'unidade_medida'   => 'kg',
            'quantidade_atual' => 10,
            'quantidade_minima'=> 2,
        ])->assertRedirect();

        $this->assertDatabaseHas('estoque_itens', [
            'nome'       => 'Item Teste',
            'empresa_id' => $empresa->id,
        ]);
    }

    public function test_admin_nao_pode_editar_item_de_outra_empresa(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();
        $adminA = $this->criarAdmin($empresaA);

        $itemDaB = EstoqueItem::factory()->create([
            'empresa_id' => $empresaB->id,
            'nome'       => 'Item da Empresa B',
        ]);

        $this->actingAs($adminA);

        // Tenta editar o item da empresa B
        $this->put(route('estoque.itens.update', $itemDaB->id), [
            'nome'             => 'Tentativa de invasão',
            'tipo'             => 'insumo',
            'unidade_medida'   => 'kg',
            'quantidade_minima'=> 5,
        ]);

        // O item não deve ter sido alterado (Tenantable scope impede o find)
        $this->assertDatabaseHas('estoque_itens', [
            'id'   => $itemDaB->id,
            'nome' => 'Item da Empresa B',
        ]);
    }
}
