<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pagamento extends Model
{
    use HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

    protected $fillable = [
        'pedido_id',
        'atendimento_id',
        'valor',
        'forma_pagamento',
        'status',
        'observacoes',
    ];

    protected $casts = [
        'valor' => 'decimal:2',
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
