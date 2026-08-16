<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cliente extends Model
{
    use Tenantable, HasFactory, HasUuids;

    protected $fillable = [
        'nome',
        'telefone',
        'email',
        'data_nascimento',
        'observacoes',
        'empresa_id',
    ];

    protected $casts = [
        'data_nascimento' => 'date',
    ];

    public function pedidos(): HasMany
    {
        return $this->hasMany(Pedido::class);
    }

    public function reservas(): HasMany
    {
        return $this->hasMany(Reserva::class, 'nome_cliente', 'nome');
    }
}
