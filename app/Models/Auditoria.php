<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

class Auditoria extends Model
{
    use HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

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
    ];

    protected $casts = [
        'dados_antes' => 'array',
        'dados_depois' => 'array',
    ];

    public static function registrar(array $dados): void
    {
        try {
            $user = auth()->user();

            static::create([
                'tipo_acao' => $dados['tipo_acao'],
                'modulo' => $dados['modulo'],
                'registro_id' => $dados['registro_id'],
                'tabela' => $dados['tabela'] ?? null,
                'dados_antes' => $dados['dados_antes'] ?? null,
                'dados_depois' => $dados['dados_depois'] ?? null,
                'descricao' => $dados['descricao'] ?? null,
                'user_id' => $user?->id,
                'usuario_nome' => $user?->name,
                'created_at' => now(),
            ]);
        } catch (\Exception $e) {
            Log::error('Erro ao registrar auditoria: '.$e->getMessage());
        }
    }
}
