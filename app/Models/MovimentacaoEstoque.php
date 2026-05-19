<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MovimentacaoEstoque extends Model
{
    use Tenantable, HasUuids;

    protected $table = 'movimentacoes_estoque';

    protected $fillable = [
        'estoque_item_id',
        'tipo',
        'quantidade',
        'motivo',
        'usuario_id',
        'pedido_id',
        'empresa_id',
    ];

    protected $casts = [
        'quantidade' => 'decimal:3',
    ];

    public function item(): BelongsTo
    {
        return $this->belongsTo(EstoqueItem::class, 'estoque_item_id');
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function pedido(): BelongsTo
    {
        return $this->belongsTo(Pedido::class);
    }
}
