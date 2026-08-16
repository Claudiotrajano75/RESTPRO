<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Model;

class ImpressoraPdv extends Model
{
    use Tenantable;

    protected $table = 'impressoras_pdv';

    protected $fillable = [
        'empresa_id',
        'nome',
        'ip',
        'porta',
        'ativa',
    ];

    protected $casts = [
        'ativa' => 'boolean',
        'porta' => 'integer',
    ];
}
