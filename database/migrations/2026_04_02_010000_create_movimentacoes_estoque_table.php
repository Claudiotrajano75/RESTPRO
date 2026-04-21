<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('movimentacoes_estoque', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('estoque_item_id')->constrained('estoque_itens')->onDelete('cascade');
            $table->enum('tipo', ['entrada', 'saida']);
            $table->decimal('quantidade', 10, 3);
            $table->string('motivo')->nullable();
            $table->foreignId('usuario_id')->constrained('users')->onDelete('cascade');
            $table->foreignUuid('pedido_id')->nullable()->constrained('pedidos')->onDelete('set null');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('movimentacoes_estoque');
    }
};
