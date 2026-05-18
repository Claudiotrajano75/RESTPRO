<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Renomeia a coluna `é_principal` (com acento) para `is_principal`.
     * O nome original gera ambiguidade em diferentes encodings/clients,
     * dificulta debug em SQL e impede uso direto em alguns drivers.
     */
    public function up(): void
    {
        if (Schema::hasColumn('mesas', 'é_principal') && ! Schema::hasColumn('mesas', 'is_principal')) {
            Schema::table('mesas', function (Blueprint $table) {
                $table->renameColumn('é_principal', 'is_principal');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('mesas', 'is_principal') && ! Schema::hasColumn('mesas', 'é_principal')) {
            Schema::table('mesas', function (Blueprint $table) {
                $table->renameColumn('is_principal', 'é_principal');
            });
        }
    }
};
