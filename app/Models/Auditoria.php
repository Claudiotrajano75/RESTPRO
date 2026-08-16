<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Log;

class Auditoria extends Model
{
    use Tenantable, HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

    protected $table = 'auditorias';

    public $timestamps = false;

    protected $fillable = [
        'tipo_acao',
        'modulo',
        'registro_id',
        'tabela',
        'dados_antes',
        'dados_depois',
        'descricao',
        'user_id',
        'usuario_nome',
        'created_at',
        'empresa_id',
    ];

    protected $casts = [
        'dados_antes' => 'array',
        'dados_depois' => 'array',
    ];

    public function empresa(): BelongsTo
    {
        return $this->belongsTo(Empresa::class);
    }

    public static function registrar(array $dados): void
    {
        try {
            $user = auth()->user();

            // Resolve empresa_id em ordem de prioridade:
            //  1) explícito no payload (passado pelo trait Auditable a partir do model)
            //  2) usuário logado
            //  3) deduzido por dados_antes/dados_depois
            $empresaId = $dados['empresa_id'] ?? null;

            if (! $empresaId && $user && ! $user->isSuperAdmin()) {
                $empresaId = $user->empresa_id ?? null;
            }

            if (! $empresaId) {
                $depois = $dados['dados_depois'] ?? [];
                $antes  = $dados['dados_antes'] ?? [];
                $empresaId = $depois['empresa_id'] ?? $antes['empresa_id'] ?? null;
            }

            static::create([
                'tipo_acao' => $dados['tipo_acao'],
                'modulo' => $dados['modulo'],
                'registro_id' => $dados['registro_id'],
                'tabela' => $dados['tabela'] ?? null,
                'dados_antes' => $dados['dados_antes'] ?? null,
                'dados_depois' => $dados['dados_depois'] ?? null,
                'descricao' => $dados['descricao'] ?? null,
                'user_id' => $user?->id,
                'usuario_nome' => $user?->name ?? ($dados['usuario_nome'] ?? 'Sistema'),
                'created_at' => now(),
                'empresa_id' => $empresaId,
            ]);
        } catch (\Exception $e) {
            Log::error('Erro ao registrar auditoria: '.$e->getMessage());
        }
    }
}
