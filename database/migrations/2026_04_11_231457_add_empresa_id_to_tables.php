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
        $tables = [
            'users',
            'mesas',
            'pedidos',
            'pedido_items',
            'cardapio_items',
            'categorias',
            'estoque_items',
            'movimentacoes_estoque',
            'ficha_tecnicas',
            'pagamentos',
            'reservas',
            'clientes',
            'atendimentos',
            'setors',
        ];

        foreach ($tables as $tableName) {
            if (Schema::hasTable($tableName)) {
                Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                    if (! Schema::hasColumn($tableName, 'empresa_id')) {
                        $table->foreignId('empresa_id')->nullable()->constrained('empresas')->onDelete('cascade');
                    }
                });
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tables', function (Blueprint $table) {
            //
        });
    }
};
