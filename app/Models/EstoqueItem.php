<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EstoqueItem extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'estoque_itens';

    protected $fillable = [
        'nome',
        'unidade_medida',
        'quantidade_atual',
        'quantidade_minima',
        'custo_unitario',
    ];

    protected $casts = [
        'quantidade_atual' => 'decimal:3',
        'quantidade_minima' => 'decimal:3',
        'custo_unitario' => 'decimal:2',
    ];

    public function fichaTecnicas(): HasMany
    {
        return $this->hasMany(FichaTecnica::class, 'ingrediente_id');
    }

    public function movimentacoes(): HasMany
    {
        return $this->hasMany(MovimentacaoEstoque::class);
    }

    public function isLowStock(): bool
    {
        return $this->quantidade_atual <= $this->quantidade_minima;
    }

    public function valorTotalEstoque(): float
    {
        return $this->quantidade_atual * ($this->custo_unitario ?? 0);
    }
}
