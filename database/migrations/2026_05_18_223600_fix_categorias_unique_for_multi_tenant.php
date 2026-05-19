<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

/**
 * Corrige o unique global em categorias.nome para um unique composto
 * (empresa_id, nome). Antes desta migration, duas empresas nao podiam
 * ter uma categoria com o mesmo nome (ex: "Pizzas").
 *
 * Detecta o driver para funcionar tanto em MySQL/MariaDB (producao)
 * quanto em SQLite (testes em memoria).
 */
return new class extends Migration
{
    public function up(): void
    {
        $driver = DB::connection()->getDriverName();

        if ($driver === 'mysql' || $driver === 'mariadb') {
            // Drop do unique global, se existir.
            $existeGlobal = collect(DB::select(
                "SHOW INDEX FROM categorias WHERE Key_name = 'categorias_nome_unique'"
            ))->isNotEmpty();

            if ($existeGlobal) {
                Schema::table('categorias', function (Blueprint $table) {
                    $table->dropUnique('categorias_nome_unique');
                });
            }

            $existeComposto = collect(DB::select(
                "SHOW INDEX FROM categorias WHERE Key_name = 'categorias_empresa_nome_unique'"
            ))->isNotEmpty();

            if (! $existeComposto) {
                Schema::table('categorias', function (Blueprint $table) {
                    $table->unique(['empresa_id', 'nome'], 'categorias_empresa_nome_unique');
                });
            }

            return;
        }

        // SQLite (e outros): tenta dropar o global e criar o composto.
        // Em SQLite, nao tem como verificar facilmente se o indice existe;
        // usamos try/catch para tornar a operacao idempotente.
        try {
            Schema::table('categorias', function (Blueprint $table) {
                $table->dropUnique('categorias_nome_unique');
            });
        } catch (\Throwable $e) {
            // Indice ja nao existia — segue.
        }

        try {
            Schema::table('categorias', function (Blueprint $table) {
                $table->unique(['empresa_id', 'nome'], 'categorias_empresa_nome_unique');
            });
        } catch (\Throwable $e) {
            // Indice ja existia — segue.
        }
    }

    public function down(): void
    {
        try {
            Schema::table('categorias', function (Blueprint $table) {
                $table->dropUnique('categorias_empresa_nome_unique');
            });
        } catch (\Throwable $e) {
            // ja nao existia
        }
    }
};
