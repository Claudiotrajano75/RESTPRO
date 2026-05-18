<?php

namespace App\Policies;

use App\Models\Caixa;
use App\Models\User;

class CaixaPolicy
{
    use Concerns\BelongsToSameEmpresa;

    public function view(User $user, Caixa $caixa): bool
    {
        return $this->sameEmpresa($user, $caixa);
    }

    public function fechar(User $user, Caixa $caixa): bool
    {
        return $this->sameEmpresa($user, $caixa);
    }

    public function delete(User $user, Caixa $caixa): bool
    {
        return $user->isAdmin() && $this->sameEmpresa($user, $caixa);
    }
}
