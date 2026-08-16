<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('configuracoes_globais', function (Blueprint $table) {
            $table->id();
            $table->string('chave')->unique();
            $table->text('valor')->nullable();
            $table->string('tipo')->default('string'); // string, number, boolean, json
            $table->string('grupo')->default('geral'); // geral, email, seguranca, branding
            $table->string('descricao')->nullable();
            $table->timestamps();
        });

        // Inserir configurações padrão
        DB::table('configuracoes_globais')->insert([
            // Gerais
            [
                'chave' => 'plataforma_nome',
                'valor' => 'RestPro',
                'tipo' => 'string',
                'grupo' => 'geral',
                'descricao' => 'Nome da plataforma exibido no login, e-mails, etc.',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'chave' => 'plataforma_descricao',
                'valor' => 'Sistema de Gestão para Restaurantes',
                'tipo' => 'string',
                'grupo' => 'geral',
                'descricao' => 'Descrição curta da plataforma',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'chave' => 'plataforma_url',
                'valor' => 'http://localhost:8000',
                'tipo' => 'string',
                'grupo' => 'geral',
                'descricao' => 'URL base da plataforma',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'chave' => 'plataforma_email_suporte',
                'valor' => 'suporte@restpro.com',
                'tipo' => 'string',
                'grupo' => 'geral',
                'descricao' => 'E-mail de contato do suporte',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'chave' => 'plataforma_versao',
                'valor' => '1.0.0',
                'tipo' => 'string',
                'grupo' => 'geral',
                'descricao' => 'Versão atual do sistema',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'chave' => 'plataforma_em_manutencao',
                'valor' => 'false',
                'tipo' => 'boolean',
                'grupo' => 'geral',
                'descricao' => 'Colocar a plataforma em modo de manutenção',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'chave' => 'plataforma_timezone',
                'valor' => 'America/Sao_Paulo',
                'tipo' => 'string',
                'grupo' => 'geral',
                'descricao' => 'Fuso horário padrão da plataforma',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'chave' => 'plataforma_moeda',
                'valor' => 'BRL',
                'tipo' => 'string',
                'grupo' => 'geral',
                'descricao' => 'Moeda padrão (BRL, USD, EUR)',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'chave' => 'plataforma_moeda_simbolo',
                'valor' => 'R$',
                'tipo' => 'string',
                'grupo' => 'geral',
                'descricao' => 'Símbolo da moeda',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'chave' => 'plataforma_termos_uso',
                'valor' => '',
                'tipo' => 'text',
                'grupo' => 'geral',
                'descricao' => 'Link para os termos de uso',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'chave' => 'plataforma_privacidade',
                'valor' => '',
                'tipo' => 'text',
                'grupo' => 'geral',
                'descricao' => 'Link para a política de privacidade',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('configuracoes_globais');
    }
};
