<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('atendimentos', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('garcom_id')->constrained('users')->onDelete('cascade');
            $table->foreignUuid('mesa_id')->constrained('mesas')->onDelete('cascade');
            $table->foreignUuid('pedido_id')->nullable()->constrained('pedidos')->onDelete('set null');
            $table->timestamp('iniciado_em')->useCurrent();
            $table->timestamp('encerrado_em')->nullable();
            $table->enum('status', ['ativo', 'encerrado'])->default('ativo');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('atendimentos');
    }
};
