<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Setor extends Model
{
    use Tenantable, HasUuids;

    protected $fillable = [
        'nome',
        'cor',
        'icone',
        'ativo',
        'ordem',
        'empresa_id',
        'impressora_ip',
        'impressora_porta',
        'impressora_ativa',
        'impressora_id',
    ];

    protected $casts = [
        'ativo' => 'boolean',
        'ordem' => 'integer',
    ];

    public function scopeAtivos($query)
    {
        return $query->where('ativo', true)->orderBy('ordem');
    }

    public function impressora()
    {
        return $this->belongsTo(Impressora::class, 'impressora_id');
    }
}
