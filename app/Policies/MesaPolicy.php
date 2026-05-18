<?php

namespace App\Policies;

use App\Models\Mesa;
use App\Models\User;

class MesaPolicy
{
    use Concerns\BelongsToSameEmpresa;

    public function view(User $user, Mesa $mesa): bool
    {
        return $this->sameEmpresa($user, $mesa);
    }

    public function update(User $user, Mesa $mesa): bool
    {
        return $this->sameEmpresa($user, $mesa);
    }

    public function delete(User $user, Mesa $mesa): bool
    {
        return $user->isAdmin() && $this->sameEmpresa($user, $mesa);
    }
}
