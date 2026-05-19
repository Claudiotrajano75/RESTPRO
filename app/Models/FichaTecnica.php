<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FichaTecnica extends Model
{
    use Tenantable, HasUuids;

    protected $table = 'ficha_tecnicas';

    protected $fillable = [
        'produto_id',
        'ingrediente_id',
        'quantidade',
        'empresa_id',
    ];

    protected $casts = [
        'quantidade' => 'decimal:3',
    ];

    public function produto(): BelongsTo
    {
        return $this->belongsTo(CardapioItem::class, 'produto_id');
    }

    public function ingrediente(): BelongsTo
    {
        return $this->belongsTo(EstoqueItem::class, 'ingrediente_id');
    }

    public function calcularCusto(): float
    {
        return $this->quantidade * $this->ingrediente->custo_unitario;
    }
}
