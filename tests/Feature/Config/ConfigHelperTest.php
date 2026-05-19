<?php

namespace Tests\Feature\Config;

use App\Helpers\ConfigHelper;
use App\Models\Configuracao;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ConfigHelperTest extends TestCase
{
    use RefreshDatabase;

    public function test_taxa_servico_padrao_e_10_quando_config_nao_existe(): void
    {
        $this->assertSame(10.0, ConfigHelper::taxaServicoPercentual());
        $this->assertEqualsWithDelta(0.10, ConfigHelper::taxaServicoFracao(), 0.0001);
    }

    public function test_comissao_garcom_padrao_e_10_quando_config_nao_existe(): void
    {
        $this->assertSame(10.0, ConfigHelper::comissaoGarcomPercentual());
        $this->assertEqualsWithDelta(0.10, ConfigHelper::comissaoGarcomFracao(), 0.0001);
    }

    public function test_taxa_servico_ativa_padrao_e_true_quando_config_nao_existe(): void
    {
        $this->assertTrue(ConfigHelper::taxaServicoAtivaPadrao());
    }

    public function test_helpers_leem_da_tabela_configuracoes_quando_existe(): void
    {
        Configuracao::set('taxa_servico', '15', 'number');
        Configuracao::set('comissao_garcom', '7', 'number');
        Configuracao::set('taxa_servico_ativa_padrao', '0', 'boolean');

        $this->assertSame(15.0, ConfigHelper::taxaServicoPercentual());
        $this->assertEqualsWithDelta(0.15, ConfigHelper::taxaServicoFracao(), 0.0001);
        $this->assertSame(7.0, ConfigHelper::comissaoGarcomPercentual());
        $this->assertEqualsWithDelta(0.07, ConfigHelper::comissaoGarcomFracao(), 0.0001);
        $this->assertFalse(ConfigHelper::taxaServicoAtivaPadrao());
    }
}
