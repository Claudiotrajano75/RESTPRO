<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PedidoItem extends Model
{
    use Tenantable, HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

    protected $table = 'pedido_itens';

    protected $fillable = [
        'pedido_id', 'item_id', 'quantidade', 'preco_unitario',
        'valor_total', 'observacoes', 'setor', 'status_kds',
        'iniciado_em', 'pronto_em', 'cancelado_em', 
        'motivo_cancelamento', 'cancelado_por', 'empresa_id',
        'impresso_em', 'quantidade_impressa',
    ];

    protected $casts = [
        'iniciado_em' => 'datetime',
        'pronto_em' => 'datetime',
        'cancelado_em' => 'datetime',
        'impresso_em' => 'datetime',
    ];

    public function pedido()
    {
        return $this->belongsTo(Pedido::class);
    }

    public function item()
    {
        return $this->belongsTo(CardapioItem::class, 'item_id');
    }

    public function cancelador()
    {
        return $this->belongsTo(\App\Models\User::class, 'cancelado_por');
    }

    public function scopePendente($query)
    {
        return $query->where('status_kds', 'pendente');
    }

    public function scopeEmPreparo($query)
    {
        return $query->where('status_kds', 'em_preparo');
    }

    public function scopePronto($query)
    {
        return $query->where('status_kds', 'pronto');
    }

    public function scopeCozinha($query)
    {
        return $query->where('setor', 'cozinha');
    }

    public function scopeBar($query)
    {
        return $query->where('setor', 'bar');
    }

    public function tempoDecorrido()
    {
        if (! $this->iniciado_em) {
            return null;
        }

        $inicio = $this->iniciado_em;
        $fim = $this->pronto_em ?? now();

        return $inicio->diffForHumans($fim, true);
    }
}
