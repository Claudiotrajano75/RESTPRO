<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pagamento extends Model
{
    use Tenantable, HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

    protected $fillable = [
        'pedido_id',
        'atendimento_id',
        'valor',
        'valor_recebido',
        'troco',
        'forma_pagamento',
        'status',
        'observacoes',
        'empresa_id',
    ];

    protected $casts = [
        'valor'          => 'decimal:2',
        'valor_recebido' => 'decimal:2',
        'troco'          => 'decimal:2',
    ];

    public function pedido()
    {
        return $this->belongsTo(Pedido::class);
    }

    public function atendimento()
    {
        return $this->belongsTo(Atendimento::class);
    }

    public function getFormaPagamentoLabelAttribute()
    {
        return match ($this->forma_pagamento) {
            'dinheiro' => 'Dinheiro',
            'pix' => 'PIX',
            'cartao_credito' => 'Cartão de Crédito',
            'cartao_debito' => 'Cartão de Débito',
            default => $this->forma_pagamento,
        };
    }
}
