<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Plano extends Model
{
    use HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

    protected $fillable = [
        'nome',
        'slug',
        'descricao',
        'preco_mensal',
        'preco_anual',
        'limite_mesas',
        'limite_usuarios',
        'limite_produtos',
        'recursos',
        'ativo',
        'ordem',
    ];

    protected $casts = [
        'preco_mensal' => 'decimal:2',
        'preco_anual' => 'decimal:2',
        'recursos' => 'array',
        'ativo' => 'boolean',
    ];

    public function assinaturas(): HasMany
    {
        return $this->hasMany(Assinatura::class);
    }

    public function temRecurso(string $recurso): bool
    {
        return in_array($recurso, $this->recursos ?? []);
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
