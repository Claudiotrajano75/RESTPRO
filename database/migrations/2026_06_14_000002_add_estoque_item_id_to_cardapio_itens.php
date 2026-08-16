<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cardapio_itens', function (Blueprint $table) {
            $table->uuid('estoque_item_id')->nullable()->after('visivel_cardapio')
                ->comment('Link direto para item de estoque (bebidas, prod. acabados)');

            $table->foreign('estoque_item_id')
                ->references('id')
                ->on('estoque_itens')
                ->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('cardapio_itens', function (Blueprint $table) {
            $table->dropForeign(['estoque_item_id']);
            $table->dropColumn('estoque_item_id');
        });
    }
};
