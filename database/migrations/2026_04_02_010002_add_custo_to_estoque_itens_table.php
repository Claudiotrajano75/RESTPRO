<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('estoque_itens', function (Blueprint $table) {
            $table->decimal('custo_unitario', 10, 2)->nullable()->after('quantidade_minima');
        });
    }

    public function down(): void
    {
        Schema::table('estoque_itens', function (Blueprint $table) {
            $table->dropColumn('custo_unitario');
        });
    }
};
