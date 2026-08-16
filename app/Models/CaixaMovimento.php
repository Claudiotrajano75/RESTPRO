<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CaixaMovimento extends Model
{
    use Tenantable;

    protected $table = 'caixa_movimentos';

    public $timestamps = true;

    protected $fillable = [
        'caixa_id',
        'tipo',
        'subtipo',
        'valor',
        'motivo',
        'user_id',
        'empresa_id',
    ];

    protected $casts = [
        'valor' => 'decimal:2',
    ];

    public function caixa(): BelongsTo
    {
        return $this->belongsTo(Caixa::class);
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'user_id');
    }

    public static function tiposValidos(): array
    {
        return [
            'suprimento' => 'Suprimento (entrada de dinheiro)',
            'sangria' => 'Sangria (retirada de dinheiro)',
            'desconto' => 'Desconto concedido',
            'cancelamento' => 'Cancelamento',
            'retirada' => 'Retirada/Despesa',
            'estorno' => 'Estorno',
        ];
    }

    public static function subtiposValidos(): array
    {
        return [
            'dinheiro' => 'Dinheiro',
            'pix' => 'Pix',
            'cartao' => 'Cartão',
            'voucher' => 'Voucher/Convênio',
        ];
    }
}