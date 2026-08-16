<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EstoqueItem extends Model
{
    use Tenantable, HasFactory, HasUuids;

    protected $table = 'estoque_itens';

    protected $fillable = [
        'nome',
        'tipo',
        'categoria',
        'unidade_medida',
        'quantidade_atual',
        'quantidade_minima',
        'custo_unitario',
        'empresa_id',
    ];

    protected $casts = [
        'quantidade_atual' => 'decimal:3',
        'quantidade_minima' => 'decimal:3',
        'custo_unitario' => 'decimal:2',
    ];

    // ─── Scopes ──────────────────────────────────────────────────────────────

    public function scopeInsumos($query)
    {
        return $query->where('tipo', 'insumo');
    }

    public function scopeBebidas($query)
    {
        return $query->where('tipo', 'bebida');
    }

    public function scopeProdutosAcabados($query)
    {
        return $query->where('tipo', 'produto_acabado');
    }

    public function scopePorTipo($query, string $tipo)
    {
        return $query->where('tipo', $tipo);
    }

    public function scopeBaixoEstoque($query)
    {
        return $query->whereColumn('quantidade_atual', '<=', 'quantidade_minima');
    }

    // ─── Relacionamentos ──────────────────────────────────────────────────────

    public function fichaTecnicas(): HasMany
    {
        return $this->hasMany(FichaTecnica::class, 'ingrediente_id');
    }

    public function movimentacoes(): HasMany
    {
        return $this->hasMany(MovimentacaoEstoque::class);
    }

    /** Produtos do cardápio vinculados diretamente a este item de estoque */
    public function cardapioItens(): HasMany
    {
        return $this->hasMany(CardapioItem::class, 'estoque_item_id');
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    public function isLowStock(): bool
    {
        return $this->quantidade_atual <= $this->quantidade_minima;
    }

    public function valorTotalEstoque(): float
    {
        return $this->quantidade_atual * ($this->custo_unitario ?? 0);
    }

    /** Tipos disponíveis para uso em selects */
    public static function tipos(): array
    {
        return [
            'insumo'          => 'Insumo (Matéria-prima)',
            'bebida'          => 'Bebida',
            'produto_acabado' => 'Produto Acabado',
            'outros'          => 'Outros',
        ];
    }

    /** Categorias de bebida para uso em selects */
    public static function categoriasBebida(): array
    {
        return [
            'Refrigerantes',
            'Cervejas',
            'Sucos',
            'Águas',
            'Vinhos',
            'Destilados',
            'Drinks',
            'Energéticos',
            'Outras Bebidas',
        ];
    }
}
