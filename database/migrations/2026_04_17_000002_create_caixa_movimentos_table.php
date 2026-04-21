<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('caixa_movimentos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('caixa_id')->constrained('caixas')->onDelete('cascade');
            $table->string('tipo'); // suprimento, sangria, desconto, cancelamento, retirada, estorno
            $table->string('subtipo')->nullable(); // dinheiro, pix, cartao, voucher
            $table->decimal('valor', 10, 2);
            $table->text('motivo')->nullable();
            $table->uuid('user_id')->nullable();
            $table->timestamps();
            
            $table->index('tipo');
            $table->index('caixa_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('caixa_movimentos');
    }
};