<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Cria os usuários super_admin do sistema.
 * É idempotente: pode ser rodado múltiplas vezes sem duplicar.
 *
 * Credenciais:
 *   trajano75@hotmail.com / 230310
 */
class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        $admins = [
            [
                'name'       => 'Super Admin',
                'email'      => 'trajano75@hotmail.com',
                'password'   => Hash::make('230310'),
                'role'       => 'super_admin',
                'empresa_id' => null,
                'ativo'      => true,
            ],
        ];

        foreach ($admins as $admin) {
            User::withoutGlobalScopes()->updateOrCreate(
                ['email' => $admin['email']],
                $admin
            );
        }

        $this->command->info('  ✓ Super Admin: trajano75@hotmail.com / 230310');
    }
}
