<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('auditorias', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('tipo_acao'); // criar, editar, excluir, cancelar, pagar, etc
            $table->string('modulo'); // pedido, mesa, produto, estoque, etc
            $table->uuid('registro_id'); // ID do registro afetado
            $table->string('tabela')->nullable(); // Nome da tabela
            $table->json('dados_antes')->nullable();
            $table->json('dados_depois')->nullable();
            $table->text('descricao')->nullable();
            $table->uuid('user_id')->nullable();
            $table->string('usuario_nome')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['modulo', 'registro_id']);
            $table->index('created_at');
            $table->index('user_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('auditorias');
    }
};
