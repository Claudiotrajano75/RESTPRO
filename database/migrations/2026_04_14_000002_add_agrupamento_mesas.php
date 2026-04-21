<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mesas', function (Blueprint $table) {
            $table->foreignUuid('mesa_agrupada_id')->nullable()->after('status')->constrained('mesas')->nullOnDelete();
            $table->boolean('é_principal')->default(false)->after('mesa_agrupada_id');
        });
    }

    public function down(): void
    {
        Schema::table('mesas', function (Blueprint $table) {
            $table->dropForeign(['mesa_agrupada_id']);
            $table->dropColumn(['mesa_agrupada_id', 'é_principal']);
        });
    }
};
