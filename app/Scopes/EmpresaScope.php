<?php

namespace App\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;

class EmpresaScope implements Scope
{
    public function apply(Builder $builder, Model $model)
    {
        // Se o usuário está autenticado e não é super_admin
        if (auth()->check()) {
            $user = auth()->user();
            
            // Super admin vê tudo (sem filtro)
            if ($user->role === 'super_admin') {
                return;
            }
            
            // Usuário de tenant vê apenas dados da sua empresa
            if ($user->empresa_id) {
                $builder->where($model->getTable() . '.empresa_id', $user->empresa_id);
            }
        }
    }
}
