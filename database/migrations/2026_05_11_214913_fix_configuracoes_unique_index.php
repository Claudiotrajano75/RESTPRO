<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('configuracoes', function (Blueprint $table) {
            $table->dropUnique('configuracoes_chave_unique');
            $table->unique(['empresa_id', 'chave']);
        });
    }

    public function down()
    {
        Schema::table('configuracoes', function (Blueprint $table) {
            $table->dropUnique(['empresa_id', 'chave']);
            $table->unique('chave');
        });
    }
};
