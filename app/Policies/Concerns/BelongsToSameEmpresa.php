<?php

namespace App\Policies\Concerns;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Helper compartilhado pelas policies do RestPro para validar a regra
 * principal de multi-tenancy: o registro precisa pertencer à mesma empresa
 * do usuário (super_admin sempre passa).
 */
trait BelongsToSameEmpresa
{
    protected function sameEmpresa(User $user, Model $model): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        if (empty($user->empresa_id)) {
            return false;
        }

        $modelEmpresaId = $model->getAttribute('empresa_id');

        if (empty($modelEmpresaId)) {
            // Registros sem empresa_id são considerados "soltos" (provavelmente
            // criados antes do multi-tenant). Apenas super_admin pode operar
            // — usuário comum recebe negação para não vazar entre empresas.
            return false;
        }

        return (int) $user->empresa_id === (int) $modelEmpresaId
            || (string) $user->empresa_id === (string) $modelEmpresaId;
    }
}
