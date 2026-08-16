<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $tables = [
            'mesas',
            'pedidos',
            'pedido_items',
            'cardapio_itens',
            'categorias',
            'estoque_itens',
            'ficha_tecnicas',
            'movimentacoes_estoque',
            'clientes',
            'reservas',
            'setors',
            'caixas',
            'caixa_movimentos',
            'caixa_fechamentos',
            'auditorias',
            'configuracoes',
            'atendimentos',
            'transferencias',
            'pagamentos',
        ];

        foreach ($tables as $tableName) {
            if (Schema::hasTable($tableName) && !Schema::hasColumn($tableName, 'empresa_id')) {
                Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                    $table->foreignId('empresa_id')->nullable()->after('id');
                    $table->index('empresa_id');
                });
            }
        }
    }

    public function down(): void
    {
        $tables = [
            'mesas',
            'pedidos',
            'pedido_items',
            'cardapio_itens',
            'categorias',
            'estoque_itens',
            'ficha_tecnicas',
            'movimentacoes_estoque',
            'clientes',
            'reservas',
            'setors',
            'caixas',
            'caixa_movimentos',
            'caixa_fechamentos',
            'auditorias',
            'configuracoes',
            'atendimentos',
            'transferencias',
            'pagamentos',
        ];

        foreach ($tables as $tableName) {
            if (Schema::hasTable($tableName) && Schema::hasColumn($tableName, 'empresa_id')) {
                Schema::table($tableName, function (Blueprint $table) {
                    $table->dropColumn('empresa_id');
                });
            }
        }
    }
};
