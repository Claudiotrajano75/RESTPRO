<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cardapio_itens', function (Blueprint $table) {
            // NOTA: after('codigo') removido porque a coluna codigo nunca foi adicionada
            // em uma migration — existe apenas no model CardapioItem::$fillable.
            $table->boolean('visivel_cardapio')->default(true)
                ->comment('Se true, o produto aparece no cardápio digital do cliente (QR Code)');
        });

        // Oculta automaticamente produtos da categoria "Outros"
        // (taxas de entrega, itens internos, etc.)
        DB::table('cardapio_itens')
            ->where('categoria', 'Outros')
            ->update(['visivel_cardapio' => false]);
    }

    public function down(): void
    {
        Schema::table('cardapio_itens', function (Blueprint $table) {
            $table->dropColumn('visivel_cardapio');
        });
    }
};

