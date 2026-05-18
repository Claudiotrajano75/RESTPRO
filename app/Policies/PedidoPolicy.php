<?php

namespace App\Policies;

use App\Models\Pedido;
use App\Models\User;

class PedidoPolicy
{
    use Concerns\BelongsToSameEmpresa;

    public function view(User $user, Pedido $pedido): bool
    {
        return $this->sameEmpresa($user, $pedido);
    }

    public function update(User $user, Pedido $pedido): bool
    {
        return $this->sameEmpresa($user, $pedido);
    }

    public function delete(User $user, Pedido $pedido): bool
    {
        return $user->isAdmin() && $this->sameEmpresa($user, $pedido);
    }
}
