<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ContaPagar extends Model
{
    use HasFactory, HasUuids, Tenantable, SoftDeletes;

    protected $table = 'contas_pagar';

    protected $fillable = [
        'empresa_id',
        'descricao',
        'categoria',
        'valor',
        'vencimento',
        'pago_em',
        'forma_pagamento',
        'recorrente',
        'observacoes',
        'created_by',
    ];

    protected $casts = [
        'valor'      => 'decimal:2',
        'vencimento' => 'date',
        'pago_em'    => 'date',
        'recorrente' => 'boolean',
    ];

    // ─── Accessors ───────────────────────────────────────────────────────────

    /**
     * Status calculado automaticamente:
     * - pago       → pago_em preenchido
     * - vencido    → vencimento < hoje e não pago
     * - pendente   → vencimento >= hoje e não pago
     */
    public function getStatusAttribute(): string
    {
        if ($this->pago_em) {
            return 'pago';
        }

        if ($this->vencimento->isPast()) {
            return 'vencido';
        }

        return 'pendente';
    }

    public function getCategoriaNomeAttribute(): string
    {
        return match ($this->categoria) {
            'fixo'        => 'Custo Fixo',
            'variavel'    => 'Custo Variável',
            'pessoal'     => 'Pessoal / RH',
            'impostos'    => 'Impostos',
            'fornecedor'  => 'Fornecedor',
            'manutencao'  => 'Manutenção',
            'marketing'   => 'Marketing',
            default       => 'Outros',
        };
    }

    public function getFormaPagamentoNomeAttribute(): string
    {
        return match ($this->forma_pagamento) {
            'dinheiro'       => 'Dinheiro',
            'pix'            => 'PIX',
            'cartao_credito' => 'Cartão Crédito',
            'cartao_debito'  => 'Cartão Débito',
            'transferencia'  => 'Transferência',
            'boleto'         => 'Boleto',
            default          => 'Outros',
        };
    }

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopePendentes($query)
    {
        return $query->whereNull('pago_em')->whereDate('vencimento', '>=', now()->toDateString());
    }

    public function scopeVencidas($query)
    {
        return $query->whereNull('pago_em')->whereDate('vencimento', '<', now()->toDateString());
    }

    public function scopePagas($query)
    {
        return $query->whereNotNull('pago_em');
    }

    public function scopeDoMes($query, $mes = null, $ano = null)
    {
        $mes = $mes ?? now()->month;
        $ano = $ano ?? now()->year;

        return $query->whereMonth('vencimento', $mes)->whereYear('vencimento', $ano);
    }

    // ─── Relationships ───────────────────────────────────────────────────────

    public function empresa()
    {
        return $this->belongsTo(Empresa::class);
    }

    public function criador()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
