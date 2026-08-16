<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contas_pagar', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->unsignedBigInteger('empresa_id');
            $table->foreign('empresa_id')->references('id')->on('empresas')->cascadeOnDelete();

            $table->string('descricao');
            $table->enum('categoria', [
                'fixo',
                'variavel',
                'pessoal',
                'impostos',
                'fornecedor',
                'manutencao',
                'marketing',
                'outros',
            ])->default('outros');

            $table->decimal('valor', 10, 2);
            $table->date('vencimento');
            $table->date('pago_em')->nullable();
            $table->enum('forma_pagamento', [
                'dinheiro',
                'pix',
                'cartao_credito',
                'cartao_debito',
                'transferencia',
                'boleto',
                'outros',
            ])->nullable();

            $table->boolean('recorrente')->default(false);
            $table->string('observacoes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['empresa_id', 'vencimento']);
            $table->index(['empresa_id', 'pago_em']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contas_pagar');
    }
};
