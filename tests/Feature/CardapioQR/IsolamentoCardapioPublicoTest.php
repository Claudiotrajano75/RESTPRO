<?php

namespace Tests\Feature\CardapioQR;

use App\Models\CardapioItem;
use App\Models\Categoria;
use App\Models\Mesa;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IsolamentoCardapioPublicoTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Bug critico: ao acessar /cardapio/{codigo} pela rota publica do QR,
     * a relacao Categoria->itens (hasMany por nome) trazia produtos de
     * outras empresas com a mesma categoria. Como a rota e publica, o
     * EmpresaScope global nao filtra. Esse teste trava a regressao.
     */
    public function test_cardapio_publico_so_mostra_produtos_da_propria_empresa(): void
    {
        $empresaA = $this->criarEmpresa(['slug' => 'empresa-a']);
        $empresaB = $this->criarEmpresa(['slug' => 'empresa-b']);

        // Mesa da empresa A com codigo QR ativo
        $mesa = Mesa::factory()->create([
            'empresa_id' => $empresaA->id,
            'codigo_qr'  => 'TESTE-A-001',
            'qr_ativo'   => true,
        ]);

        // Categoria "Pizzas" em ambas as empresas (mesmo nome)
        Categoria::create(['nome' => 'Pizzas', 'cor' => '#EF4444', 'empresa_id' => $empresaA->id]);
        Categoria::create(['nome' => 'Pizzas', 'cor' => '#EF4444', 'empresa_id' => $empresaB->id]);

        // Produtos da empresa A
        CardapioItem::factory()->create([
            'empresa_id' => $empresaA->id,
            'nome'       => 'Pizza A1',
            'categoria'  => 'Pizzas',
        ]);
        CardapioItem::factory()->create([
            'empresa_id' => $empresaA->id,
            'nome'       => 'Pizza A2',
            'categoria'  => 'Pizzas',
        ]);

        // Produto da empresa B com a MESMA categoria — NAO pode aparecer
        CardapioItem::factory()->create([
            'empresa_id' => $empresaB->id,
            'nome'       => 'Pizza B1 - VAZAMENTO',
            'categoria'  => 'Pizzas',
        ]);

        $response = $this->get(route('cardapio.qr', 'TESTE-A-001'));

        $response->assertStatus(200);
        $categorias = $response->viewData('page')['props']['categorias'];

        // Pega todos os nomes de produtos de todas as categorias retornadas
        $nomes = collect($categorias)->flatMap(fn ($c) => collect($c['itens'])->pluck('nome'))->all();

        $this->assertContains('Pizza A1', $nomes);
        $this->assertContains('Pizza A2', $nomes);
        $this->assertNotContains('Pizza B1 - VAZAMENTO', $nomes,
            'Cardapio publico esta vazando produtos de outra empresa.');
    }
}
