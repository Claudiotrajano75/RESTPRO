<?php

namespace Tests\Feature\Pdv;

use App\Helpers\ConfigHelper;
use App\Models\Caixa;
use App\Models\CardapioItem;
use App\Models\Configuracao;
use App\Models\Mesa;
use App\Models\Pedido;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PdvFluxoTest extends TestCase
{
    use RefreshDatabase;

    public function test_pdv_show_redireciona_para_caixa_se_caixa_nao_aberto(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        $mesa = Mesa::factory()->ocupada()->create(['empresa_id' => $empresa->id]);

        $this->actingAs($admin)
            ->get(route('pdv.show', $mesa->id))
            ->assertRedirect(route('caixa.index'));
    }

    public function test_pdv_adicionar_item_valida_quantidade_minima(): void
    {
        $empresa = $this->criarEmpresa();
        $admin = $this->criarAdmin($empresa);
        Caixa::factory()->create(['empresa_id' => $empresa->id, 'status' => 'aberto']);

        $mesa = Mesa::factory()->ocupada()->create(['empresa_id' => $empresa->id]);
        $produto = CardapioItem::factory()->create(['empresa_id' => $empresa->id]);
        $pedido = Pedido::create([
            'mesa_id'    => $mesa->id,
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 0,
            'comanda_numero' => 1,
        ]);

        // quantidade 0 deve falhar pelo Form Request
        $this->actingAs($admin)
            ->post(route('pdv.adicionar', $pedido->id), [
                'item_id'    => $produto->id,
                'quantidade' => 0,
            ])
            ->assertSessionHasErrors('quantidade');
    }

    public function test_taxa_servico_calculada_dinamicamente_da_config(): void
    {
        Configuracao::set('taxa_servico', '12', 'number');

        $this->assertSame(12.0, ConfigHelper::taxaServicoPercentual());
        $this->assertEqualsWithDelta(0.12, ConfigHelper::taxaServicoFracao(), 0.0001);

        // Garante que mudar a config nao afeta pedidos antigos: pedido com
        // taxa_servico ja gravada nao usa o config dinamicamente.
        $empresa = $this->criarEmpresa();
        $mesa = Mesa::factory()->create(['empresa_id' => $empresa->id]);
        $pedidoAntigo = Pedido::create([
            'mesa_id'      => $mesa->id,
            'empresa_id'   => $empresa->id,
            'status'       => 'pago',
            'total'        => 110, // 100 + 10 de taxa
            'taxa_servico' => 10,
            'comanda_numero' => 1,
        ]);

        $this->assertEqualsWithDelta(10.0, (float) $pedidoAntigo->taxa_servico, 0.0001);
    }
}
