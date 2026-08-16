<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Model;

class Impressora extends Model
{
    use Tenantable;

    protected $table = 'impressoras';

    protected $fillable = [
        'empresa_id',
        'nome',
        'ip',
        'porta',
        'tipo',
        'ativa',
    ];

    protected $casts = [
        'ativa' => 'boolean',
        'porta' => 'integer',
    ];

    // Setores que usam esta impressora
    public function setores()
    {
        return $this->hasMany(Setor::class, 'impressora_id');
    }

    public function scopeAtivas($query)
    {
        return $query->where('ativa', true);
    }

    public function scopePdv($query)
    {
        return $query->where('tipo', 'pdv');
    }

    public function scopeSetor($query)
    {
        return $query->where('tipo', 'setor');
    }
}
