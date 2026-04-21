<?php

namespace App\Helpers;

use App\Models\Configuracao;

class EmpresaHelper
{
    public static function getNome(): string
    {
        return Configuracao::get('restaurante_nome', 'RestPro');
    }

    public static function getLogo(): ?string
    {
        return Configuracao::get('restaurante_logo');
    }

    public static function getCnpj(): string
    {
        return Configuracao::get('restaurante_cnpj', '');
    }

    public static function getEndereco(): string
    {
        return Configuracao::get('restaurante_endereco', '');
    }

    public static function getTelefone(): string
    {
        return Configuracao::get('restaurante_telefone', '');
    }

    public static function getAll(): array
    {
        return [
            'nome' => self::getNome(),
            'logo' => self::getLogo(),
            'cnpj' => self::getCnpj(),
            'endereco' => self::getEndereco(),
            'telefone' => self::getTelefone(),
        ];
    }
}
