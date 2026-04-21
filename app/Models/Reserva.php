<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Reserva extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'nome_cliente',
        'telefone',
        'email',
        'cliente_id',
        'data_hora',
        'quantidade_pessoas',
        'observacoes',
        'status',
        'mesa_id',
    ];

    protected $casts = [
        'data_hora' => 'datetime',
    ];

    public function mesa()
    {
        return $this->belongsTo(Mesa::class);
    }

    public function cliente()
    {
        return $this->belongsTo(Cliente::class);
    }

    public function scopeAtivas($query)
    {
        return $query->whereIn('status', ['pendente', 'confirmada']);
    }

    public function scopeDoDia($query)
    {
        return $query->whereDate('data_hora', now()->toDateString());
    }
}
