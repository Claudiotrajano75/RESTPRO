<?php

use Illuminate\Support\Facades\Broadcast;

/*
|--------------------------------------------------------------------------
| Broadcast Channels
|--------------------------------------------------------------------------
|
| Aqui registramos os canais privados do RestPro. A regra principal é o
| isolamento multi-tenant: um usuário só pode escutar eventos da própria
| empresa. Super admins podem escutar qualquer empresa para fins de
| monitoramento.
|
*/

// KDS por setor (cozinha, bar, pizzaria, etc.) — privado por empresa
Broadcast::channel('empresa.{empresaId}.kds.{setor}', function ($user, $empresaId, $setor) {
    if (! $user) {
        return false;
    }

    if (method_exists($user, 'isSuperAdmin') && $user->isSuperAdmin()) {
        return true;
    }

    return (int) $user->empresa_id === (int) $empresaId;
});

// Dashboard em tempo real — privado por empresa
Broadcast::channel('empresa.{empresaId}.dashboard', function ($user, $empresaId) {
    if (! $user) {
        return false;
    }

    if (method_exists($user, 'isSuperAdmin') && $user->isSuperAdmin()) {
        return true;
    }

    return (int) $user->empresa_id === (int) $empresaId;
});

// Canal genérico da empresa (usado por painéis admin que querem ouvir tudo)
Broadcast::channel('empresa.{empresaId}', function ($user, $empresaId) {
    if (! $user) {
        return false;
    }

    if (method_exists($user, 'isSuperAdmin') && $user->isSuperAdmin()) {
        return true;
    }

    return (int) $user->empresa_id === (int) $empresaId;
});
