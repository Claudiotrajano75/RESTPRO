<?php

namespace App\Traits;

use App\Scopes\EmpresaScope;
use Illuminate\Support\Facades\Log;

trait Tenantable
{
    public static function bootTenantable()
    {
        static::addGlobalScope(new EmpresaScope);

        static::creating(function ($model) {
            // 1) Se o empresa_id já foi setado explicitamente, respeita.
            if (! empty($model->empresa_id)) {
                return;
            }

            // 2) Tenta herdar do usuário autenticado.
            if (auth()->check()) {
                $user = auth()->user();
                if (! $user->isSuperAdmin() && ! empty($user->empresa_id)) {
                    $model->empresa_id = $user->empresa_id;
                    return;
                }
            }

            // 3) Em rotas públicas (cardápio QR, app garçom sem auth web, webhooks),
            //    o controller é responsável por passar empresa_id. Se chegou aqui
            //    sem empresa_id e sem usuário autenticado, registramos um warning
            //    para detectar regressões em produção. Não bloqueamos a criação
            //    para não quebrar fluxos legítimos sem multi-tenant (caso existam).
            Log::warning('[Tenantable] Criando ' . static::class . ' sem empresa_id', [
                'attributes' => array_keys($model->getAttributes()),
                'caller'     => self::resolveCaller(),
            ]);
        });
    }

    /**
     * Scope para forçar filtro por empresa (uso manual)
     */
    public function scopePorEmpresa($query, $empresaId = null)
    {
        $empresaId = $empresaId ?? auth()->user()?->empresa_id;

        if ($empresaId) {
            return $query->where('empresa_id', $empresaId);
        }

        return $query;
    }

    /**
     * Verifica se o registro pertence à empresa do usuário logado
     */
    public function pertenceAEmpresa(): bool
    {
        $user = auth()->user();

        if (! $user) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        return $this->empresa_id === $user->empresa_id;
    }

    /**
     * Identifica quem chamou a criação para facilitar debug do warning acima.
     */
    private static function resolveCaller(): ?string
    {
        $trace = debug_backtrace(DEBUG_BACKTRACE_IGNORE_ARGS, 12);

        foreach ($trace as $frame) {
            $file = $frame['file'] ?? '';
            if ($file && str_contains($file, 'app' . DIRECTORY_SEPARATOR . 'Http')) {
                return ($frame['class'] ?? '') . ($frame['type'] ?? '') . ($frame['function'] ?? '')
                    . ' (' . basename($file) . ':' . ($frame['line'] ?? '?') . ')';
            }
        }

        return null;
    }
}
