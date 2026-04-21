<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pagamentos', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('pedido_id');
            $table->uuid('atendimento_id')->nullable();
            $table->decimal('valor', 10, 2);
            $table->enum('forma_pagamento', ['dinheiro', 'pix', 'cartao_credito', 'cartao_debito']);
            $table->enum('status', ['pendente', 'confirmado', 'estornado'])->default('confirmado');
            $table->string('observacoes')->nullable();
            $table->timestamps();

            $table->foreign('pedido_id')->references('id')->on('pedidos')->onDelete('cascade');
            $table->foreign('atendimento_id')->references('id')->on('atendimentos')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pagamentos');
    }
};
