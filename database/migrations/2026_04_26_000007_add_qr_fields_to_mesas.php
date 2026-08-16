<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mesas', function (Blueprint $table) {
            $table->string('codigo_qr', 20)->nullable()->unique();
            $table->boolean('qr_ativo')->default(true);
            $table->text('link_qr')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('mesas', function (Blueprint $table) {
            $table->dropColumn(['codigo_qr', 'qr_ativo', 'link_qr']);
        });
    }
};
