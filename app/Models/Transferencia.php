<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transferencia extends Model
{
    use Tenantable, HasUuids;

    protected $table = 'transferencias';

    protected $fillable = [
        'mesa_origem_id',
        'mesa_destino_id',
        'pedido_origem_id',
        'pedido_destino_id',
        'usuario_id',
        'tipo',
        'valor_transferido',
        'empresa_id',
    ];

    protected $casts = [
        'valor_transferido' => 'decimal:2',
    ];

    public function mesaOrigem(): BelongsTo
    {
        return $this->belongsTo(Mesa::class, 'mesa_origem_id');
    }

    public function mesaDestino(): BelongsTo
    {
        return $this->belongsTo(Mesa::class, 'mesa_destino_id');
    }

    public function pedidoOrigem(): BelongsTo
    {
        return $this->belongsTo(Pedido::class, 'pedido_origem_id');
    }

    public function pedidoDestino(): BelongsTo
    {
        return $this->belongsTo(Pedido::class, 'pedido_destino_id');
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
