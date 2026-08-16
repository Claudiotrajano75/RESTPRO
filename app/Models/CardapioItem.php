<?php

namespace App\Models;

use App\Traits\Auditable;
use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CardapioItem extends Model
{
    use Auditable, Tenantable, HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

    protected $table = 'cardapio_itens';

    protected $fillable = ['nome', 'descricao', 'preco', 'custo', 'categoria', 'imagem', 'setor', 'tipo', 'itens_combo', 'empresa_id', 'codigo', 'visivel_cardapio', 'estoque_item_id'];

    protected static function boot()
    {
        parent::boot();
        static::bootAuditable();
    }

    protected function getAuditarNomeChave(): string
    {
        return 'nome';
    }

    protected $casts = [
        'itens_combo'      => 'array',
        'visivel_cardapio' => 'boolean',
    ];

    public function categoria()
    {
        return $this->belongsTo(Categoria::class, 'categoria', 'nome');
    }

    /** Item de estoque vinculado diretamente (bebidas, prod. acabados) */
    public function estoqueItem()
    {
        return $this->belongsTo(EstoqueItem::class, 'estoque_item_id');
    }

    public function getItensComboNomesAttribute()
    {
        if (! $this->itens_combo) {
            return [];
        }

        return CardapioItem::whereIn('id', $this->itens_combo)->pluck('nome')->toArray();
    }

    /** Indica se o produto tem estoque vinculado diretamente */
    public function getTemEstoqueDiretoAttribute(): bool
    {
        return ! is_null($this->estoque_item_id);
    }

    /** Quantidade disponível no estoque vinculado */
    public function getEstoqueDisponivelAttribute(): ?float
    {
        return $this->estoqueItem?->quantidade_atual;
    }
}
