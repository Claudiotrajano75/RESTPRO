<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Atendimento extends Model
{
    use Tenantable, HasUuids;

    protected $table = 'atendimentos';

    protected $fillable = [
        'garcom_id',
        'mesa_id',
        'pedido_id',
        'iniciado_em',
        'encerrado_em',
        'status',
        'empresa_id',
    ];

    protected $casts = [
        'iniciado_em' => 'datetime',
        'encerrado_em' => 'datetime',
    ];

    public function garcom()
    {
        return $this->belongsTo(User::class, 'garcom_id');
    }

    public function mesa()
    {
        return $this->belongsTo(Mesa::class);
    }

    public function pedido()
    {
        return $this->belongsTo(Pedido::class);
    }

    public function scopeAtivo($query)
    {
        return $query->where('status', 'ativo');
    }
}
