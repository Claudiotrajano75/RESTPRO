<?php

namespace Database\Seeders;

use App\Models\Empresa;
use App\Models\Setor;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Cria as empresas base do sistema com seus usuários admin
 * e setores padrão (Cozinha e Bar).
 *
 * Totalmente idempotente via updateOrCreate — seguro rodar
 * múltiplas vezes sem duplicar dados.
 *
 * Credencial padrão de admin de empresa: empresa123
 *
 * Uso:
 *   php artisan db:seed --class=EmpresaBaseSeeder
 */
class EmpresaBaseSeeder extends Seeder
{
    /** Setores padrão criados para cada nova empresa */
    private const SETORES_PADRAO = [
        ['nome' => 'Cozinha', 'cor' => '#EF4444', 'icone' => 'flame', 'ordem' => 1],
        ['nome' => 'Bar',     'cor' => '#3B82F6', 'icone' => 'wine',  'ordem' => 2],
    ];

    public function run(): void
    {
        $this->command->info('');
        $this->command->info('=== EmpresaBaseSeeder ===');

        $empresas = [
            [
                'nome'       => 'Restaurante Bom Sabor',
                'slug'       => 'restaurante-bom-sabor',
                'email'      => 'contato@bomsabor.com',
                'telefone'   => '(11) 99999-9999',
                'cnpj'       => '12.345.678/0001-90',
                'endereco'   => 'Rua dos Restaurantes, 123 - São Paulo/SP',
                'ativa'      => true,
                'trial_ate'  => now()->addDays(30),
                'admin'      => [
                    'name'  => 'Administrador',
                    'email' => 'admin@bomsabor.com',
                ],
            ],
            [
                'nome'       => 'Delicia.com',
                'slug'       => 'delicia.com',
                'email'      => 'contato@delicia.com',
                'telefone'   => '(21) 98888-8888',
                'cnpj'       => '98.765.432/0001-10',
                'endereco'   => 'Av. dos Sabores, 456 - Rio de Janeiro/RJ',
                'ativa'      => true,
                'trial_ate'  => now()->addDays(30),
                'admin'      => [
                    'name'  => 'Admin',
                    'email' => 'admin@delicia.com',
                ],
            ],
            [
                'nome'       => 'Picanha e Cia',
                'slug'       => 'Picanha-e-Cia',
                'email'      => 'contato@picanha.com',
                'telefone'   => '(31) 97777-7777',
                'cnpj'       => '45.678.901/0001-23',
                'endereco'   => 'Rua da Brasa, 789 - Belo Horizonte/MG',
                'ativa'      => true,
                'trial_ate'  => now()->addDays(30),
                'admin'      => [
                    'name'  => 'Admin',
                    'email' => 'admin@picanha.com',
                ],
            ],
        ];

        $senhaAdmin = 'empresa123';

        foreach ($empresas as $dados) {
            $adminData = $dados['admin'];
            unset($dados['admin']);

            // 1. Criar/atualizar empresa
            $empresa = Empresa::updateOrCreate(
                ['slug' => $dados['slug']],
                $dados
            );

            // 2. Criar/atualizar usuário admin da empresa
            User::withoutGlobalScopes()->updateOrCreate(
                ['email' => $adminData['email']],
                array_merge($adminData, [
                    'password'   => Hash::make($senhaAdmin),
                    'role'       => 'admin',
                    'empresa_id' => $empresa->id,
                    'ativo'      => true,
                ])
            );

            // 3. Criar setores padrão (Cozinha + Bar) se ainda não existirem
            foreach (self::SETORES_PADRAO as $setor) {
                Setor::withoutGlobalScopes()->updateOrCreate(
                    ['nome' => $setor['nome'], 'empresa_id' => $empresa->id],
                    array_merge($setor, ['empresa_id' => $empresa->id, 'ativo' => true])
                );
            }

            $this->command->info("  ✓ {$empresa->nome} (id: {$empresa->id}) — admin: {$adminData['email']}");
        }

        $this->command->info('');
        $this->command->info('  Senha padrão de todos os admins de empresa: ' . $senhaAdmin);
        $this->command->info('');
    }
}
