<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'codigo_garcom',
        'is_garcom',
        'ativo',
        'empresa_id',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function pedidosAtendidos(): HasMany
    {
        return $this->hasMany(Pedido::class, 'garcom_id');
    }

    public function atendimentos(): HasMany
    {
        return $this->hasMany(Atendimento::class, 'garcom_id');
    }

    public function empresa(): BelongsToRelation
    {
        return $this->belongsTo(Empresa::class);
    }

    public function isAdminGeral(): bool
    {
        return is_null($this->empresa_id);
    }

    public function scopesGlobalEmpresa($query, ?int $empresaId = null): Builder
    {
        if ($this->isAdminGeral()) {
            return $query;
        }

        $empId = $empresaId ?? session('empresa_id');

        if ($empId) {
            return $query->where('empresa_id', $empId);
        }

        return $query;
    }
}
