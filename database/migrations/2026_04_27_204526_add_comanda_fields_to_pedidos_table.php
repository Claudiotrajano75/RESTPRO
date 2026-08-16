<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pedidos', function (Blueprint $table) {
            $table->unsignedTinyInteger('comanda_numero')->default(1)->after('origem');
            $table->string('comanda_nome', 100)->nullable()->after('comanda_numero');
        });

        // Garantir que todos os pedidos existentes tenham comanda_numero = 1
        DB::table('pedidos')->whereNull('comanda_numero')->orWhere('comanda_numero', 0)->update(['comanda_numero' => 1]);
    }

    public function down(): void
    {
        Schema::table('pedidos', function (Blueprint $table) {
            $table->dropColumn(['comanda_numero', 'comanda_nome']);
        });
    }
};
