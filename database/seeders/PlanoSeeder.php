<?php

namespace Database\Seeders;

use App\Models\Plano;
use Illuminate\Database\Seeder;

class PlanoSeeder extends Seeder
{
    public function run(): void
    {
        $planos = [
            [
                'nome' => 'FREE',
                'slug' => 'free',
                'descricao' => 'Plano gratuito para teste. Limitado a 5 mesas e 2 usuários.',
                'preco_mensal' => 0.00,
                'preco_anual' => 0.00,
                'limite_mesas' => 5,
                'limite_usuarios' => 2,
                'limite_produtos' => 20,
                'recursos' => ['relatorios_basicos'],
                'ativo' => true,
                'ordem' => 1,
            ],
            [
                'nome' => 'Básico',
                'slug' => 'basico',
                'descricao' => 'Ideal para restaurantes pequenos. Até 15 mesas e 5 usuários.',
                'preco_mensal' => 99.00,
                'preco_anual' => 990.00,
                'limite_mesas' => 15,
                'limite_usuarios' => 5,
                'limite_produtos' => 100,
                'recursos' => ['kds', 'app_garcom', 'estoque', 'relatorios_basicos'],
                'ativo' => true,
                'ordem' => 2,
            ],
            [
                'nome' => 'PRO',
                'slug' => 'pro',
                'descricao' => 'Para restaurantes em crescimento. Até 40 mesas e 15 usuários.',
                'preco_mensal' => 199.00,
                'preco_anual' => 1990.00,
                'limite_mesas' => 40,
                'limite_usuarios' => 15,
                'limite_produtos' => 500,
                'recursos' => ['kds', 'app_garcom', 'estoque', 'relatorios_avancados', 'qr_code', 'api'],
                'ativo' => true,
                'ordem' => 3,
            ],
            [
                'nome' => 'Enterprise',
                'slug' => 'enterprise',
                'descricao' => 'Sem limites. Recursos completos e suporte dedicado.',
                'preco_mensal' => 499.00,
                'preco_anual' => 4990.00,
                'limite_mesas' => null,
                'limite_usuarios' => null,
                'limite_produtos' => null,
                'recursos' => ['kds', 'app_garcom', 'estoque', 'relatorios_avancados', 'qr_code', 'api', 'whatsapp', 'ifood', 'white_label'],
                'ativo' => true,
                'ordem' => 4,
            ],
        ];

        foreach ($planos as $plano) {
            Plano::updateOrCreate(['slug' => $plano['slug']], $plano);
        }
    }
}
