<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $now = now();

        $configs = [
            // 🔐 Senha
            [
                'chave' => 'seguranca_senha_minimo',
                'valor' => '8',
                'tipo' => 'number',
                'grupo' => 'seguranca',
                'descricao' => 'Mínimo de caracteres para senha',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'chave' => 'seguranca_senha_maiuscula',
                'valor' => 'true',
                'tipo' => 'boolean',
                'grupo' => 'seguranca',
                'descricao' => 'Exigir pelo menos 1 letra maiúscula na senha',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'chave' => 'seguranca_senha_numero',
                'valor' => 'true',
                'tipo' => 'boolean',
                'grupo' => 'seguranca',
                'descricao' => 'Exigir pelo menos 1 número na senha',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'chave' => 'seguranca_senha_simbolo',
                'valor' => 'false',
                'tipo' => 'boolean',
                'grupo' => 'seguranca',
                'descricao' => 'Exigir pelo menos 1 caractere especial na senha',
                'created_at' => $now,
                'updated_at' => $now,
            ],

            // 🔐 Bloqueio
            [
                'chave' => 'seguranca_tentativas_bloqueio',
                'valor' => '5',
                'tipo' => 'number',
                'grupo' => 'seguranca',
                'descricao' => 'Tentativas de login incorretas antes de bloquear',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'chave' => 'seguranca_tempo_bloqueio',
                'valor' => '30',
                'tipo' => 'number',
                'grupo' => 'seguranca',
                'descricao' => 'Minutos de bloqueio após exceder tentativas',
                'created_at' => $now,
                'updated_at' => $now,
            ],

            // 🔐 Sessão
            [
                'chave' => 'seguranca_sessao_expiracao',
                'valor' => '120',
                'tipo' => 'number',
                'grupo' => 'seguranca',
                'descricao' => 'Minutos de inatividade antes do logout automático',
                'created_at' => $now,
                'updated_at' => $now,
            ],

            // 🔐 2FA
            [
                'chave' => 'seguranca_2fa_admin',
                'valor' => 'false',
                'tipo' => 'boolean',
                'grupo' => 'seguranca',
                'descricao' => 'Exigir autenticação de dois fatores (2FA) para administradores',
                'created_at' => $now,
                'updated_at' => $now,
            ],

            // 🔐 IPs Permitidos
            [
                'chave' => 'seguranca_ips_permitidos',
                'valor' => '',
                'tipo' => 'string',
                'grupo' => 'seguranca',
                'descricao' => 'Lista de IPs permitidos para acesso ao painel (separados por vírgula)',
                'created_at' => $now,
                'updated_at' => $now,
            ],

            // 🔐 Super Admin
            [
                'chave' => 'seguranca_superadmin_ip',
                'valor' => '',
                'tipo' => 'string',
                'grupo' => 'seguranca',
                'descricao' => 'Restringir acesso do Super Admin a apenas estes IPs (vazio = sem restrição)',
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ];

        // Insere apenas se ainda não existirem (idempotente)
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
            ->where('grupo', 'seguranca')
            ->delete();
    }
};
