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
            // Colunas de cancelamento — existem no model PedidoItem::$fillable
            // e são usadas em controllers (PDV, GarcomApp, Relatorios)
            // mas nunca foram adicionadas em uma migration.
            if (!Schema::hasColumn('pedido_itens', 'cancelado_em')) {
                $table->timestamp('cancelado_em')->nullable()->after('pronto_em');
            }
            if (!Schema::hasColumn('pedido_itens', 'motivo_cancelamento')) {
                $table->text('motivo_cancelamento')->nullable()->after('cancelado_em');
            }
            if (!Schema::hasColumn('pedido_itens', 'cancelado_por')) {
                $table->foreignId('cancelado_por')->nullable()->constrained('users')->nullOnDelete()->after('motivo_cancelamento');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pedido_itens', function (Blueprint $table) {
            $table->dropForeign(['cancelado_por']);
            $table->dropColumn(['cancelado_em', 'motivo_cancelamento', 'cancelado_por']);
        });
    }
};
