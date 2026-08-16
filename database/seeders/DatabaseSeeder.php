<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * Orquestrador principal de seeders.
 *
 * Ordem de execução:
 *   1. PlanoSeeder        — Planos de assinatura (FREE, Básico, PRO, Enterprise)
 *   2. SuperAdminSeeder   — Usuário super admin do sistema
 *   3. EmpresaBaseSeeder  — Empresas reais + admins + setores padrão
 *
 * -----------------------------------------------------------------------
 * COMO POPULAR DADOS DE DEMO PARA UMA EMPRESA:
 * -----------------------------------------------------------------------
 * Após rodar este seeder, use o EmpresaDadosDemoSeeder para popular
 * cardápio, mesas, estoque e contas a pagar de uma empresa específica:
 *
 *   PowerShell:
 *     $env:EMPRESA_SLUG="restaurante-bom-sabor"
 *     php artisan db:seed --class=EmpresaDadosDemoSeeder
 *
 *   CMD:
 *     set EMPRESA_SLUG=restaurante-bom-sabor && php artisan db:seed --class=EmpresaDadosDemoSeeder
 *
 * Slugs disponíveis:
 *   restaurante-bom-sabor | delicia.com | Picanha-e-Cia
 *
 * -----------------------------------------------------------------------
 * SENHAS PADRÃO:
 * -----------------------------------------------------------------------
 *   Super Admin:    trajano75@hotmail.com  / 230310
 *   Admin empresa:  admin@bomsabor.com      / empresa123
 *                   admin@delicia.com       / empresa123
 *                   admin@picanha.com       / empresa123
 * -----------------------------------------------------------------------
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('');
        $this->command->info('╔══════════════════════════════════╗');
        $this->command->info('║   RestPro — Seeder Principal     ║');
        $this->command->info('╚══════════════════════════════════╝');

        $this->call([
            PlanoSeeder::class,
            SuperAdminSeeder::class,
            EmpresaBaseSeeder::class,
        ]);

        $this->command->info('');
        $this->command->info('✅ Seed concluído com sucesso!');
        $this->command->info('');
        $this->command->info('Para popular dados demo de uma empresa:');
        $this->command->info('  $env:EMPRESA_SLUG="restaurante-bom-sabor"');
        $this->command->info('  php artisan db:seed --class=EmpresaDadosDemoSeeder');
    }
}
