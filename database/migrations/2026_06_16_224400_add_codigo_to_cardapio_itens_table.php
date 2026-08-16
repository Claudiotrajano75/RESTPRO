<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Adiciona a coluna 'codigo' que já estava presente no model CardapioItem::$fillable
     * e nas validações do CardapioItemController, mas nunca foi criada via migration.
     */
    public function up(): void
    {
        Schema::table('cardapio_itens', function (Blueprint $table) {
            if (!Schema::hasColumn('cardapio_itens', 'codigo')) {
                $table->string('codigo', 50)->nullable()->after('id')
                    ->comment('Código interno do produto (SKU)');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('cardapio_itens', function (Blueprint $table) {
            $table->dropColumn('codigo');
        });
    }
};
