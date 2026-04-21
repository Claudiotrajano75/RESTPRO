<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Calcular desconto: itens - (total - taxa) = itens - total + taxa
        DB::statement("
            UPDATE pedidos 
            SET desconto = ROUND((SELECT SUM(valor_total) FROM pedido_itens WHERE pedido_id = pedidos.id) - total + taxa_servico, 2)
            WHERE status IN ('pago', 'finalizado')
            AND taxa_servico > 0
            AND desconto = 0
        ");
    }

    public function down(): void
    {
    }
};