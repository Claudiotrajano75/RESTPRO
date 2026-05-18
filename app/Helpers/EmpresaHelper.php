<?php

namespace App\Helpers;

use App\Models\Configuracao;
use App\Models\Empresa;

class EmpresaHelper
{
    public static function getNome(): string
    {
        $empresa = auth()->user()?->empresa;
        return $empresa?->nome ?? Configuracao::get('restaurante_nome', 'RestPro');
    }

    public static function getEmpresa(): ?Empresa
    {
        return auth()->user()?->empresa;
    }

    public static function getLogo(): ?string
    {
        $empresa = auth()->user()?->empresa;
        return $empresa?->logo ?? Configuracao::get('restaurante_logo');
    }

    public static function getCnpj(): string
    {
        $empresa = auth()->user()?->empresa;
        return $empresa?->cnpj ?? Configuracao::get('restaurante_cnpj', '');
    }

    public static function getEndereco(): string
    {
        $empresa = auth()->user()?->empresa;
        return $empresa?->endereco ?? Configuracao::get('restaurante_endereco', '');
    }

    public static function getTelefone(): string
    {
        $empresa = auth()->user()?->empresa;
        return $empresa?->telefone ?? Configuracao::get('restaurante_telefone', '');
    }

    public static function getId(): ?int
    {
        return auth()->user()?->empresa_id;
    }

    public static function getAll(): array
    {
        return [
            'id'                         => self::getId(),
            'nome'                       => self::getNome(),
            'logo'                       => self::getLogo(),
            'cnpj'                       => self::getCnpj(),
            'endereco'                   => self::getEndereco(),
            'telefone'                   => self::getTelefone(),
            // Configs financeiras (usadas pelo FechamentoModal e relatórios)
            'taxa_servico'               => ConfigHelper::taxaServicoPercentual(),
            'taxa_servico_ativa_padrao'  => ConfigHelper::taxaServicoAtivaPadrao(),
            'comissao_garcom'            => ConfigHelper::comissaoGarcomPercentual(),
            'couvert_valor'              => ConfigHelper::couvertValor(),
            'couvert_ativo'              => ConfigHelper::couvertAtivo(),
        ];
    }
}
