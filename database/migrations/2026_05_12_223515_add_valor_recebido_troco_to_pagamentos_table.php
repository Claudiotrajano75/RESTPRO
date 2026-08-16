<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pagamentos', function (Blueprint $table) {
            $table->decimal('valor_recebido', 10, 2)->nullable()->after('valor');
            $table->decimal('troco', 10, 2)->nullable()->after('valor_recebido');
        });
    }

    public function down(): void
    {
        Schema::table('pagamentos', function (Blueprint $table) {
            $table->dropColumn(['valor_recebido', 'troco']);
        });
    }
};
