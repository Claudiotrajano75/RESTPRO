<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('impressoras', function (Blueprint $table) {
            $table->id();
            $table->foreignId('empresa_id')->constrained('empresas')->onDelete('cascade');
            $table->string('nome');                          // Ex: "Impressora Bar", "PDV Caixa"
            $table->string('ip');                            // Ex: 192.168.1.101
            $table->integer('porta')->default(9100);         // Porta TCP RAW
            $table->enum('tipo', ['setor', 'pdv'])->default('setor'); // setor = comanda; pdv = conta/conferência
            $table->boolean('ativa')->default(true);
            $table->timestamps();
        });

        // Adiciona FK de setor → impressora (nullable: setor pode não ter impressora)
        Schema::table('setors', function (Blueprint $table) {
            $table->foreignId('impressora_id')
                ->nullable()
                ->after('impressora_ativa')
                ->constrained('impressoras')
                ->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('setors', function (Blueprint $table) {
            $table->dropForeign(['impressora_id']);
            $table->dropColumn('impressora_id');
        });
        Schema::dropIfExists('impressoras');
    }
};
