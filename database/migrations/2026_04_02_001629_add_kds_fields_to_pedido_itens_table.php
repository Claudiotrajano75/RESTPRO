<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('pedido_itens', function (Blueprint $table) {
            $table->string('setor')->default('cozinha')->after('observacoes');
            $table->string('status_kds')->default('pendente')->after('setor');
            $table->timestamp('iniciado_em')->nullable()->after('status_kds');
            $table->timestamp('pronto_em')->nullable()->after('iniciado_em');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pedido_itens', function (Blueprint $table) {
            $table->dropColumn(['setor', 'status_kds', 'iniciado_em', 'pronto_em']);
        });
    }
};
