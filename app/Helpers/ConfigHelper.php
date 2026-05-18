<?php

namespace App\Helpers;

use App\Models\Configuracao;

/**
 * Fonte única de verdade para configurações financeiras (taxa de serviço,
 * comissão de garçom, couvert). Sempre que o valor for usado em controllers,
 * services ou impressões, leia daqui em vez de hardcodar.
 *
 * Os valores são gravados em `configuracoes` pela tela de Configurações
 * (ConfigSystemController). Se a config não existir, o helper retorna o
 * default abaixo, que está alinhado com o histórico do RestPro (10%).
 */
class ConfigHelper
{
    /**
     * Percentual da taxa de serviço (em %, ex: 10).
     */
    public static function taxaServicoPercentual(): float
    {
        return (float) Configuracao::get('taxa_servico', 10);
    }

    /**
     * Fração da taxa de serviço (ex: 0.10). Conveniência para multiplicações.
     */
    public static function taxaServicoFracao(): float
    {
        return self::taxaServicoPercentual() / 100;
    }

    /**
     * Indica se a taxa de serviço deve vir marcada por padrão no fechamento.
     */
    public static function taxaServicoAtivaPadrao(): bool
    {
        return (bool) Configuracao::get('taxa_servico_ativa_padrao', true);
    }

    /**
     * Percentual da comissão paga aos garçons (em %, ex: 10).
     * Padronizado em 10% para alinhar com o histórico do RestPro
     * (relatórios e DRE estavam divergindo entre 5% e 10%).
     */
    public static function comissaoGarcomPercentual(): float
    {
        return (float) Configuracao::get('comissao_garcom', 10);
    }

    /**
     * Fração da comissão (ex: 0.10).
     */
    public static function comissaoGarcomFracao(): float
    {
        return self::comissaoGarcomPercentual() / 100;
    }

    /**
     * Valor fixo do couvert artístico em R$.
     */
    public static function couvertValor(): float
    {
        return (float) Configuracao::get('couvert_valor', 0);
    }

    /**
     * Indica se o couvert deve vir marcado por padrão no fechamento.
     */
    public static function couvertAtivo(): bool
    {
        return (bool) Configuracao::get('couvert_ativo', false);
    }
}
