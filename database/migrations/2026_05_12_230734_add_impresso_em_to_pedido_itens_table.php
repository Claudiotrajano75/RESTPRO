<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pedido_itens', function (Blueprint $table) {
            // Rastreia quando o item foi enviado para a impressora do setor (cozinha/bar/etc.)
            // NULL = ainda não impresso; preenchido = já foi enviado, não reimprimir
            // NOTA: after('cancelado_em') removido porque cancelado_em nunca foi adicionado
            // em uma migration — existe apenas no model PedidoItem::$fillable.
            $table->timestamp('impresso_em')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('pedido_itens', function (Blueprint $table) {
            $table->dropColumn('impresso_em');
        });
    }
};
