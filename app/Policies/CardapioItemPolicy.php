<?php

namespace App\Policies;

use App\Models\CardapioItem;
use App\Models\User;

class CardapioItemPolicy
{
    use Concerns\BelongsToSameEmpresa;

    public function view(User $user, CardapioItem $item): bool
    {
        return $this->sameEmpresa($user, $item);
    }

    public function update(User $user, CardapioItem $item): bool
    {
        return $this->sameEmpresa($user, $item);
    }

    public function delete(User $user, CardapioItem $item): bool
    {
        return $user->isAdmin() && $this->sameEmpresa($user, $item);
    }
}
