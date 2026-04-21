<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservas', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('nome_cliente');
            $table->string('telefone', 20);
            $table->string('email')->nullable();
            $table->dateTime('data_hora');
            $table->integer('quantidade_pessoas');
            $table->text('observacoes')->nullable();
            $table->enum('status', ['pendente', 'confirmada', 'cancelada', 'concluida'])->default('pendente');
            $table->foreignUuid('mesa_id')->nullable()->constrained('mesas')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfColumns('reservas');
    }
};
