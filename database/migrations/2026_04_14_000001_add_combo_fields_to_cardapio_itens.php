<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cardapio_itens', function (Blueprint $table) {
            $table->enum('tipo', ['normal', 'combo'])->default('normal')->after('imagem');
            $table->json('itens_combo')->nullable()->after('tipo');
        });
    }

    public function down(): void
    {
        Schema::table('cardapio_itens', function (Blueprint $table) {
            $table->dropColumn(['tipo', 'itens_combo']);
        });
    }
};
