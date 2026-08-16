<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Empresa extends Model
{
    use HasFactory;

    protected $fillable = [
        'nome',
        'slug',
        'dominio',
        'cnpj',
        'telefone',
        'email',
        'endereco',
        'logo',
        'cor_primaria',
        'ativa',
        'trial_ate',
    ];

    protected $casts = [
        'ativa' => 'boolean',
        'trial_ate' => 'datetime',
    ];

    public function usuarios(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function assinatura(): HasOne
    {
        return $this->hasOne(Assinatura::class)->latest();
    }

    public function assinaturas(): HasMany
    {
        return $this->hasMany(Assinatura::class);
    }

    public function configuracao(): HasOne
    {
        return $this->hasOne(Configuracao::class);
    }

    public function isAtiva(): bool
    {
        if (!$this->ativa) {
            return false;
        }

        // Se está no período de trial
        if ($this->trial_ate && now()->lte($this->trial_ate)) {
            return true;
        }

        // Se tem assinatura ativa
        $assinatura = $this->assinatura;
        if ($assinatura && $assinatura->status === 'ativa' && now()->lte($assinatura->vencimento)) {
            return true;
        }

        return false;
    }

    public function isTrial(): bool
    {
        return $this->trial_ate && now()->lte($this->trial_ate);
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
