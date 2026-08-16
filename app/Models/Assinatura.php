<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Assinatura extends Model
{
    use HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

    protected $fillable = [
        'empresa_id',
        'plano_id',
        'status',
        'inicio',
        'vencimento',
        'gateway',
        'gateway_id',
        'gateway_status',
        'valor',
        'cancelada_em',
        'motivo_cancelamento',
    ];

    protected $casts = [
        'inicio' => 'datetime',
        'vencimento' => 'datetime',
        'cancelada_em' => 'datetime',
        'valor' => 'decimal:2',
    ];

    protected $appends = [
        'dias_restantes',
        'is_vencida',
        'is_ativa',
    ];

    public function getDiasRestantesAttribute(): int
    {
        return $this->diasRestantes();
    }

    public function getIsVencidaAttribute(): bool
    {
        return $this->isVencida();
    }

    public function getIsAtivaAttribute(): bool
    {
        return $this->isAtiva();
    }

    public function empresa(): BelongsTo
    {
        return $this->belongsTo(Empresa::class);
    }

    public function plano(): BelongsTo
    {
        return $this->belongsTo(Plano::class);
    }

    public function isAtiva(): bool
    {
        return $this->status === 'ativa' && now()->lte($this->vencimento);
    }

    public function isVencida(): bool
    {
        return $this->vencimento && now()->gt($this->vencimento);
    }

    public function diasRestantes(): int
    {
        if ($this->isVencida()) {
            return 0;
        }
        return now()->diffInDays($this->vencimento);
    }

    public function scopeAtivas($query)
    {
        return $query->where('status', 'ativa')
            ->where('vencimento', '>', now());
    }

    public function scopeVencidas($query)
    {
        return $query->where('vencimento', '<=', now());
    }
}
