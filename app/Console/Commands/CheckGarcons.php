<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class CheckGarcons extends Command
{
    protected $signature = 'garcons:check';

    protected $description = 'Check garcom users';

    public function handle()
    {
        $users = User::where('codigo_garcom', '!=', null)->get();

        if ($users->isEmpty()) {
            $this->info('Nenhum garçom encontrado. Atualizando/Criando...');

            $garcons = [
                ['name' => 'João Silva', 'email' => 'joao@garcom.com', 'codigo_garcom' => '1001'],
                ['name' => 'Maria Santos', 'email' => 'maria@garcom.com', 'codigo_garcom' => '1002'],
                ['name' => 'Pedro Oliveira', 'email' => 'pedro@garcom.com', 'codigo_garcom' => '1003'],
                ['name' => 'Ana Costa', 'email' => 'ana@garcom.com', 'codigo_garcom' => '1004'],
            ];

            foreach ($garcons as $garcom) {
                $user = User::updateOrCreate(
                    ['email' => $garcom['email']],
                    [
                        'name' => $garcom['name'],
                        'password' => bcrypt($garcom['codigo_garcom']),
                        'codigo_garcom' => $garcom['codigo_garcom'],
                        'is_garcom' => true,
                    ]
                );
                $this->info("Atualizado: {$user->name} - Código: {$user->codigo_garcom}");
            }
        } else {
            $this->info('Garçons encontrados:');
            foreach ($users as $user) {
                $this->line("{$user->name} - Código: {$user->codigo_garcom}");
            }
        }
    }
}
