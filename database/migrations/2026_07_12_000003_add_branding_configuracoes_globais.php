<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $now = now();

        $configs = [
            // 🎨 Cores da Marca
            [
                'chave' => 'branding_cor_primaria',
                'valor' => '#2563eb',
                'tipo' => 'string',
                'grupo' => 'branding',
                'descricao' => 'Cor primária da plataforma (hex: #2563eb)',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'chave' => 'branding_cor_secundaria',
                'valor' => '#7c3aed',
                'tipo' => 'string',
                'grupo' => 'branding',
                'descricao' => 'Cor secundária da plataforma (hex: #7c3aed)',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'chave' => 'branding_cor_fundo',
                'valor' => '#f8fafc',
                'tipo' => 'string',
                'grupo' => 'branding',
                'descricao' => 'Cor de fundo do login (hex)',
                'created_at' => $now,
                'updated_at' => $now,
            ],

            // 🎨 Rodapé
            [
                'chave' => 'branding_footer_texto',
                'valor' => '© ' . date('Y') . ' RestPro. Todos os direitos reservados.',
                'tipo' => 'string',
                'grupo' => 'branding',
                'descricao' => 'Texto exibido no rodapé dos e-mails e páginas públicas',
                'created_at' => $now,
                'updated_at' => $now,
            ],

            // 🎨 CSS Customizado
            [
                'chave' => 'branding_css_customizado',
                'valor' => '',
                'tipo' => 'text',
                'grupo' => 'branding',
                'descricao' => 'CSS customizado injetado em todas as páginas',
                'created_at' => $now,
                'updated_at' => $now,
            ],

            // 🎨 Logotipo
            [
                'chave' => 'branding_logo',
                'valor' => '',
                'tipo' => 'string',
                'grupo' => 'branding',
                'descricao' => 'Logo da plataforma (enviar imagem)',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'chave' => 'branding_favicon',
                'valor' => '',
                'tipo' => 'string',
                'grupo' => 'branding',
                'descricao' => 'Favicon da plataforma (enviar ícone)',
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ];

        foreach ($configs as $config) {
            DB::table('configuracoes_globais')->updateOrInsert(
                ['chave' => $config['chave']],
                $config
            );
        }
    }

    public function down(): void
    {
        DB::table('configuracoes_globais')
            ->where('grupo', 'branding')
            ->delete();
    }
};
