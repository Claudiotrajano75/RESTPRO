<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assinaturas', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('empresa_id')->constrained('empresas')->onDelete('cascade');
            $table->foreignUuid('plano_id')->constrained('planos');
            $table->string('status')->default('ativa'); // ativa, trial, cancelada, suspensa
            $table->timestamp('inicio')->useCurrent();
            $table->timestamp('vencimento')->nullable();
            $table->string('gateway')->nullable(); // mercadopago, stripe, asaas
            $table->string('gateway_id')->nullable();
            $table->string('gateway_status')->nullable();
            $table->decimal('valor', 10, 2)->nullable();
            $table->timestamp('cancelada_em')->nullable();
            $table->text('motivo_cancelamento')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assinaturas');
    }
};
