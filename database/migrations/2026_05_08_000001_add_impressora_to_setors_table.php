<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('setors', function (Blueprint $table) {
            $table->string('impressora_ip')->nullable()->after('ativo')->comment('IP da impressora térmica do setor');
            $table->integer('impressora_porta')->default(9100)->after('impressora_ip')->comment('Porta TCP da impressora (padrão 9100)');
            $table->boolean('impressora_ativa')->default(false)->after('impressora_porta')->comment('Se a impressão automática está habilitada');
        });

        // Tabela de impressoras do PDV (caixa/conferência)
        Schema::create('impressoras_pdv', function (Blueprint $table) {
            $table->id();
            $table->foreignId('empresa_id')->constrained('empresas')->onDelete('cascade');
            $table->string('nome')->default('PDV Principal');
            $table->string('ip');
            $table->integer('porta')->default(9100);
            $table->boolean('ativa')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('impressoras_pdv');
        Schema::table('setors', function (Blueprint $table) {
            $table->dropColumn(['impressora_ip', 'impressora_porta', 'impressora_ativa']);
        });
    }
};
