<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CaixaFechamento extends Model
{
    use Tenantable;

    protected $table = 'caixa_fechamentos';

    public $timestamps = true;

    protected $fillable = [
        'caixa_id',
        'saldo_inicial',
        'vendas_dinheiro',
        'vendas_pix',
        'vendas_cartao',
        'vendas_voucher',
        'suprimentos',
        'sangrias',
        'descontos',
        'cancelamentos',
        'retiradas',
        'saldo_esperado',
        'saldo_contado',
        'diferenca',
        'observacoes',
        'user_id',
        'empresa_id',
    ];

    protected $casts = [
        'saldo_inicial' => 'decimal:2',
        'vendas_dinheiro' => 'decimal:2',
        'vendas_pix' => 'decimal:2',
        'vendas_cartao' => 'decimal:2',
        'vendas_voucher' => 'decimal:2',
        'suprimentos' => 'decimal:2',
        'sangrias' => 'decimal:2',
        'descontos' => 'decimal:2',
        'cancelamentos' => 'decimal:2',
        'retiradas' => 'decimal:2',
        'saldo_esperado' => 'decimal:2',
        'saldo_contado' => 'decimal:2',
        'diferenca' => 'decimal:2',
    ];

    public function caixa(): BelongsTo
    {
        return $this->belongsTo(Caixa::class);
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'user_id');
    }
}