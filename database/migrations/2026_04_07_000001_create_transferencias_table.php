<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transferencias', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('mesa_origem_id');
            $table->uuid('mesa_destino_id');
            $table->uuid('pedido_origem_id')->nullable();
            $table->uuid('pedido_destino_id')->nullable();
            $table->unsignedBigInteger('usuario_id')->nullable();
            $table->enum('tipo', ['transferencia', 'mesclagem']);
            $table->decimal('valor_transferido', 10, 2)->default(0);
            $table->timestamps();

            $table->foreign('mesa_origem_id')->references('id')->on('mesas')->onDelete('cascade');
            $table->foreign('mesa_destino_id')->references('id')->on('mesas')->onDelete('cascade');
            $table->foreign('usuario_id')->references('id')->on('users')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transferencias');
    }
};
