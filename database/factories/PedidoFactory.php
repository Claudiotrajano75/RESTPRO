<?php

namespace Database\Factories;

use App\Models\Empresa;
use App\Models\Pedido;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Pedido>
 */
class PedidoFactory extends Factory
{
    protected $model = Pedido::class;

    public function definition(): array
    {
        return [
            'status'         => 'pendente',
            'total'          => 0,
            'taxa_servico'   => 0,
            'desconto'       => 0,
            'comanda_numero' => 1,
            'origem'         => 'pdv',
            'empresa_id'     => Empresa::factory(),
        ];
    }

    public function pago(): static
    {
        return $this->state(fn () => ['status' => 'pago']);
    }
}
