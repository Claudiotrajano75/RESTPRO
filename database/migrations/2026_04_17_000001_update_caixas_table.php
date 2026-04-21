<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('caixas', function (Blueprint $table) {
            $table->decimal('saldo_esperado', 10, 2)->nullable()->after('saldo_final');
            $table->decimal('diferenca', 10, 2)->nullable()->after('saldo_esperado');
            $table->string('motivo_diferenca')->nullable()->after('diferenca');
            $table->decimal('vendas_dinheiro', 10, 2)->default(0)->after('saldo_inicial');
            $table->decimal('vendas_pix', 10, 2)->default(0)->after('vendas_dinheiro');
            $table->decimal('vendas_cartao', 10, 2)->default(0)->after('vendas_pix');
            $table->decimal('vendas_voucher', 10, 2)->default(0)->after('vendas_cartao');
            $table->decimal('suprimentos', 10, 2)->default(0)->after('vendas_voucher');
            $table->decimal('sangrias', 10, 2)->default(0)->after('suprimentos');
            $table->decimal('descontos', 10, 2)->default(0)->after('sangrias');
            $table->decimal('cancelamentos', 10, 2)->default(0)->after('descontos');
            $table->decimal('retiradas', 10, 2)->default(0)->after('cancelamentos');
        });
    }

    public function down(): void
    {
        Schema::table('caixas', function (Blueprint $table) {
            $table->dropColumn([
                'saldo_esperado', 'diferenca', 'motivo_diferenca',
                'vendas_dinheiro', 'vendas_pix', 'vendas_cartao', 'vendas_voucher',
                'suprimentos', 'sangrias', 'descontos', 'cancelamentos', 'retiradas'
            ]);
        });
    }
};