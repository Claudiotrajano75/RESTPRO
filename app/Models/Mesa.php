<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Mesa extends Model
{
    use Auditable, HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

    protected $fillable = ['numero_mesa', 'capacidade', 'status', 'mesa_agrupada_id', 'é_principal'];

    protected static function boot()
    {
        parent::boot();
        static::bootAuditable();
    }

    protected function getAuditarNomeChave(): string
    {
        return 'numero_mesa';
    }

    public function pedidos()
    {
        return $this->hasMany(Pedido::class);
    }

    public function mesaAgrupada()
    {
        return $this->belongsTo(Mesa::class, 'mesa_agrupada_id');
    }

    public function mesasAgrupadas()
    {
        return $this->hasMany(Mesa::class, 'mesa_agrupada_id');
    }
}
