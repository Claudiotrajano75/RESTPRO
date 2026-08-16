<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * @deprecated Substituído por EmpresaBaseSeeder.php
 *
 * Este seeder foi substituído por EmpresaBaseSeeder, que:
 *   - Usa updateOrCreate (idempotente, não duplica dados)
 *   - Cria setores padrão (Cozinha + Bar) para cada empresa
 *   - Cria todas as empresas de uma só vez
 *   - É chamado automaticamente pelo DatabaseSeeder
 *
 * NÃO execute este seeder diretamente.
 * Use: php artisan db:seed --class=EmpresaBaseSeeder
 */
class EmpresaSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->warn('');
        $this->command->warn('⚠  EmpresaSeeder está depreciado!');
        $this->command->warn('   Use EmpresaBaseSeeder no lugar:');
        $this->command->warn('   php artisan db:seed --class=EmpresaBaseSeeder');
        $this->command->warn('');
    }
}
