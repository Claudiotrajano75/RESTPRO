<?php

namespace App\Traits;

use App\Models\Auditoria;

trait Auditable
{
    public static function bootAuditable()
    {
        static::created(function ($model) {
            $model->registrarAuditoria('criar', $model->getAuditarDados());
        });

        static::updated(function ($model) {
            $dirty = $model->getDirty();
            if (empty($dirty)) {
                return;
            }

            $ignorar = ['updated_at', 'total'];
            $dirtyFiltrado = array_diff_key($dirty, array_flip($ignorar));
            if (empty($dirtyFiltrado)) {
                return;
            }

            $antes = [];
            foreach ($dirtyFiltrado as $key => $value) {
                $antes[$key] = $model->getOriginal($key);
            }

            $model->registrarAuditoria('editar', $antes, $dirtyFiltrado);
        });

        static::deleted(function ($model) {
            $model->registrarAuditoria('excluir', $model->getAuditarDados());
        });
    }

    public function registrarAuditoria(string $tipo, ?array $antes = null, ?array $depois = null)
    {
        $modulo = $this->getAuditarModulo();
        $tabela = $this->getTable() ?? static::getTableName();

        $descricao = $this->getAuditarDescricao($tipo, $antes, $depois);

        // Usa o empresa_id do próprio model auditado para garantir isolamento
        // multi-tenant mesmo em fluxos públicos (cardápio QR, app garçom, etc.).
        $empresaId = $this->empresa_id ?? null;

        Auditoria::registrar([
            'tipo_acao' => $tipo,
            'modulo' => $modulo,
            'registro_id' => $this->getKey(),
            'tabela' => $tabela,
            'dados_antes' => $antes,
            'dados_depois' => $depois,
            'descricao' => $descricao,
            'empresa_id' => $empresaId,
        ]);
    }

    protected function getAuditarModulo(): string
    {
        return class_basename(static::class);
    }

    protected function getAuditarDados(): array
    {
        return $this->toArray();
    }

    protected function getAuditarDescricao(string $tipo, ?array $antes, ?array $depois): string
    {
        $nome = $this->getAuditarNome();

        return match ($tipo) {
            'criar' => "Criou {$nome}",
            'editar' => "Editou {$nome}",
            'excluir' => "Excluiu {$nome}",
            'cancelar' => "Cancelou {$nome}",
            'pagar' => "Pago {$nome}",
            default => "Ação: {$tipo} - {$nome}",
        };
    }

    protected function getAuditarNome(): string
    {
        $key = $this->getAuditarNomeChave() ?? 'nome';

        return $this->{$key} ?? $this->getKey();
    }

    protected function getAuditarNomeChave(): ?string
    {
        return null;
    }

    public static function getTableName(): string
    {
        return with(new static)->getTable();
    }
}
