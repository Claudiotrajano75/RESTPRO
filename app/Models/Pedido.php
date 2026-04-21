<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pedido extends Model
{
    use Auditable, HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

    protected $fillable = ['mesa_id', 'garcom_id', 'status', 'total', 'taxa_servico', 'desconto'];

    protected static function boot()
    {
        parent::boot();
        static::bootAuditable();
    }

    protected function getAuditarNomeChave(): string
    {
        return 'id';
    }

    public function mesa()
    {
        return $this->belongsTo(Mesa::class);
    }

    public function garcom()
    {
        return $this->belongsTo(User::class, 'garcom_id');
    }

    public function itens()
    {
        return $this->hasMany(PedidoItem::class);
    }
}
