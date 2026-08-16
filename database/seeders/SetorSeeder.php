<?php

namespace Database\Seeders;

use App\Models\Empresa;
use App\Models\Setor;
use Illuminate\Database\Seeder;

/**
 * Garante que todas as empresas ativas tenham os setores
 * padrão (Cozinha e Bar). Pode ser rodado a qualquer momento
 * para corrigir empresas que não possuem setores.
 *
 * Uso:
 *   php artisan db:seed --class=SetorSeeder
 *
 * Obs: Para adicionar setores a uma única empresa, use o painel
 * de administração da empresa em questão.
 */
class SetorSeeder extends Seeder
{
    private const SETORES_PADRAO = [
        ['nome' => 'Cozinha', 'cor' => '#EF4444', 'icone' => 'flame', 'ordem' => 1],
        ['nome' => 'Bar',     'cor' => '#3B82F6', 'icone' => 'wine',  'ordem' => 2],
    ];

    public function run(): void
    {
        $empresas = Empresa::where('ativa', true)->get();

        if ($empresas->isEmpty()) {
            $this->command->warn('Nenhuma empresa ativa encontrada. Execute EmpresaBaseSeeder primeiro.');
            return;
        }

        $this->command->info('Criando setores padrão para ' . $empresas->count() . ' empresa(s)...');

        foreach ($empresas as $empresa) {
            // Pular a empresa "Painel Super Admin" (slug: super-admin)
            if ($empresa->slug === 'super-admin') {
                continue;
            }

            foreach (self::SETORES_PADRAO as $setor) {
                Setor::withoutGlobalScopes()->updateOrCreate(
                    ['nome' => $setor['nome'], 'empresa_id' => $empresa->id],
                    array_merge($setor, ['empresa_id' => $empresa->id, 'ativo' => true])
                );
            }

            $this->command->info("  ✓ {$empresa->nome}: Cozinha + Bar");
        }
    }
}
