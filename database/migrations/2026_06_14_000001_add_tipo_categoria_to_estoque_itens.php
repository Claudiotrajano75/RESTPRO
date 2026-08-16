<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('estoque_itens', function (Blueprint $table) {
            $table->string('tipo', 50)->default('insumo')->after('nome')
                ->comment('insumo, bebida, produto_acabado, outros');
            $table->string('categoria', 100)->nullable()->after('tipo')
                ->comment('Agrupamento: Refrigerantes, Cervejas, Sucos, etc.');
        });

        // Atualiza itens existentes como 'insumo' por padrão
        DB::table('estoque_itens')->update(['tipo' => 'insumo']);
    }

    public function down(): void
    {
        Schema::table('estoque_itens', function (Blueprint $table) {
            $table->dropColumn(['tipo', 'categoria']);
        });
    }
};
