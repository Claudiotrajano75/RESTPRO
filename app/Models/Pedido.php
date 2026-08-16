<?php

namespace App\Models;

use App\Traits\Auditable;
use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pedido extends Model
{
    use Auditable, Tenantable, HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

    protected $fillable = ['mesa_id', 'garcom_id', 'status', 'total', 'taxa_servico', 'couvert', 'desconto', 'empresa_id', 'origem', 'comanda_numero', 'comanda_nome'];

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

    public function pagamentos()
    {
        return $this->hasMany(Pagamento::class);
    }

    /**
     * Retorna o label de exibição da comanda
     */
    public function getLabelComandaAttribute(): string
    {
        return $this->comanda_nome ?: 'Comanda ' . $this->comanda_numero;
    }

    /**
     * Retorna o próximo número de comanda disponível para uma mesa
     */
    public static function proximaComanda(string $mesaId): int
    {
        $ultimo = self::where('mesa_id', $mesaId)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->max('comanda_numero');

        return ($ultimo ?? 0) + 1;
    }
}
