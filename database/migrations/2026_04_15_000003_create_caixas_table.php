<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('caixas', function (Blueprint $table) {
            $table->id();
            $table->date('data'); // Data do caixa
            $table->decimal('saldo_inicial', 10, 2)->default(0);
            $table->decimal('entradas', 10, 2)->default(0);
            $table->decimal('saidas', 10, 2)->default(0);
            $table->decimal('saldo_final', 10, 2)->default(0);
            $table->string('status')->default('aberto'); // aberto, fechado
            $table->uuid('user_id')->nullable(); // Quem abriu
            $table->uuid('fechamento_user_id')->nullable(); // Quem fechou
            $table->text('observacoes')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('fechamento_at')->nullable();

            $table->unique('data');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('caixas');
    }
};
