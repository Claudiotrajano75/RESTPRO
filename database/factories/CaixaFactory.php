<?php

namespace Database\Factories;

use App\Models\Caixa;
use App\Models\Empresa;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Caixa>
 */
class CaixaFactory extends Factory
{
    protected $model = Caixa::class;

    public function definition(): array
    {
        return [
            'data'             => now()->toDateString(),
            'saldo_inicial'    => 100,
            'entradas'         => 0,
            'saidas'           => 0,
            'saldo_final'      => 100,
            'status'           => 'aberto',
            'created_at'       => now(),
            'vendas_dinheiro'  => 0,
            'vendas_pix'       => 0,
            'vendas_cartao'    => 0,
            'vendas_voucher'   => 0,
            'suprimentos'      => 0,
            'sangrias'         => 0,
            'descontos'        => 0,
            'cancelamentos'    => 0,
            'retiradas'        => 0,
            'empresa_id'       => Empresa::factory(),
        ];
    }

    public function fechado(): static
    {
        return $this->state(fn () => [
            'status'        => 'fechado',
            'fechamento_at' => now(),
        ]);
    }
}
