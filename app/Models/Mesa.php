<?php

namespace App\Models;

use App\Traits\Auditable;
use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Mesa extends Model
{
    use Auditable, Tenantable, HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

    protected $fillable = ['numero_mesa', 'capacidade', 'status', 'mesa_agrupada_id', 'is_principal', 'empresa_id', 'codigo_qr', 'qr_ativo', 'link_qr'];

    protected static function boot()
    {
        parent::boot();
        static::bootAuditable();

        // Sempre que a mesa for atualizada para 'livre', encerra atendimentos ativos
        static::updated(function ($mesa) {
            if ($mesa->status === 'livre') {
                \App\Models\Atendimento::withoutGlobalScopes()
                    ->where('mesa_id', $mesa->id)
                    ->where('status', 'ativo')
                    ->update([
                        'status' => 'encerrado',
                        'encerrado_em' => now()
                    ]);
            }
        });
    }

    protected function getAuditarNomeChave(): string
    {
        return 'numero_mesa';
    }

    public function pedidos()
    {
        return $this->hasMany(Pedido::class);
    }

    public function mesaAgrupada()
    {
        return $this->belongsTo(Mesa::class, 'mesa_agrupada_id');
    }

    public function mesasAgrupadas()
    {
        return $this->hasMany(Mesa::class, 'mesa_agrupada_id');
    }

    public function empresa()
    {
        return $this->belongsTo(Empresa::class);
    }
}
