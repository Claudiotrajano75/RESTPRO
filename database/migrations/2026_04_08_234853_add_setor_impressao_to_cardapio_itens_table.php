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
        Schema::table('cardapio_itens', function (Blueprint $table) {
            $table->string('setor_impressao')->nullable()->after('setor');
        });
    }

    public function down(): void
    {
        Schema::table('cardapio_itens', function (Blueprint $table) {
            $table->dropColumn('setor_impressao');
        });
    }
};
