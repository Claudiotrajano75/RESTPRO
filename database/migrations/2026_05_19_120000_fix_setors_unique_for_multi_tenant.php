<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

/**
 * Mesmo padrao da fix_categorias_unique: troca unique global em
 * setors.nome por unique composto (empresa_id, nome). Sem isso, duas
 * empresas nao podem ter setores com mesmos nomes ("Cozinha", "Bar").
 */
return new class extends Migration
{
    public function up(): void
    {
        $driver = DB::connection()->getDriverName();

        if ($driver === 'mysql' || $driver === 'mariadb') {
            $existeGlobal = collect(DB::select(
                "SHOW INDEX FROM setors WHERE Key_name = 'setors_nome_unique'"
            ))->isNotEmpty();

            if ($existeGlobal) {
                Schema::table('setors', function (Blueprint $table) {
                    $table->dropUnique('setors_nome_unique');
                });
            }

            $existeComposto = collect(DB::select(
                "SHOW INDEX FROM setors WHERE Key_name = 'setors_empresa_nome_unique'"
            ))->isNotEmpty();

            if (! $existeComposto) {
                Schema::table('setors', function (Blueprint $table) {
                    $table->unique(['empresa_id', 'nome'], 'setors_empresa_nome_unique');
                });
            }

            return;
        }

        // SQLite (testes em memoria): try/catch idempotente.
        try {
            Schema::table('setors', function (Blueprint $table) {
                $table->dropUnique('setors_nome_unique');
            });
        } catch (\Throwable $e) {
            // ja nao existia
        }

        try {
            Schema::table('setors', function (Blueprint $table) {
                $table->unique(['empresa_id', 'nome'], 'setors_empresa_nome_unique');
            });
        } catch (\Throwable $e) {
            // ja existia
        }
    }

    public function down(): void
    {
        try {
            Schema::table('setors', function (Blueprint $table) {
                $table->dropUnique('setors_empresa_nome_unique');
            });
        } catch (\Throwable $e) {
            // ja nao existia
        }
    }
};
