<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ficha_tecnicas', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('produto_id')->constrained('cardapio_itens')->onDelete('cascade');
            $table->foreignUuid('ingrediente_id')->constrained('estoque_itens')->onDelete('cascade');
            $table->decimal('quantidade', 10, 3);
            $table->timestampsTz();
            $table->unique(['produto_id', 'ingrediente_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ficha_tecnicas');
    }
};
