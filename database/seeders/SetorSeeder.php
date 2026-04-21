<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SetorSeeder extends Seeder
{
    public function run(): void
    {
        $setores = [
            ['nome' => 'Cozinha', 'cor' => '#EF4444', 'icone' => 'flame', 'ordem' => 1],
            ['nome' => 'Bar', 'cor' => '#3B82F6', 'icone' => 'wine', 'ordem' => 2],
            ['nome' => 'Pizzaria', 'cor' => '#F59E0B', 'icone' => 'pizza', 'ordem' => 3],
        ];

        foreach ($setores as $setor) {
            $exists = DB::table('setors')->where('nome', $setor['nome'])->exists();
            if (! $exists) {
                DB::table('setors')->insert([
                    'id' => Str::uuid(),
                    'nome' => $setor['nome'],
                    'cor' => $setor['cor'],
                    'icone' => $setor['icone'],
                    'ordem' => $setor['ordem'],
                    'ativo' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }
}
