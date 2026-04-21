<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('caixa_fechamentos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('caixa_id')->constrained('caixas')->onDelete('cascade');
            $table->decimal('saldo_inicial', 10, 2);
            $table->decimal('vendas_dinheiro', 10, 2)->default(0);
            $table->decimal('vendas_pix', 10, 2)->default(0);
            $table->decimal('vendas_cartao', 10, 2)->default(0);
            $table->decimal('vendas_voucher', 10, 2)->default(0);
            $table->decimal('suprimentos', 10, 2)->default(0);
            $table->decimal('sangrias', 10, 2)->default(0);
            $table->decimal('descontos', 10, 2)->default(0);
            $table->decimal('cancelamentos', 10, 2)->default(0);
            $table->decimal('retiradas', 10, 2)->default(0);
            $table->decimal('saldo_esperado', 10, 2);
            $table->decimal('saldo_contado', 10, 2);
            $table->decimal('diferenca', 10, 2)->default(0);
            $table->text('observacoes')->nullable();
            $table->uuid('user_id');
            $table->timestamps();
            
            $table->index('caixa_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('caixa_fechamentos');
    }
};