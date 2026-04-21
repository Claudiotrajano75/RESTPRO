<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CardapioItem extends Model
{
    use Auditable, HasFactory, \Illuminate\Database\Eloquent\Concerns\HasUuids;

    protected $table = 'cardapio_itens';

    protected $fillable = ['nome', 'descricao', 'preco', 'custo', 'categoria', 'imagem', 'setor', 'tipo', 'itens_combo'];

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
        'itens_combo' => 'array',
    ];

    public function categoria()
    {
        return $this->belongsTo(Categoria::class, 'categoria', 'nome');
    }

    public function getItensComboNomesAttribute()
    {
        if (! $this->itens_combo) {
            return [];
        }

        return CardapioItem::whereIn('id', $this->itens_combo)->pluck('nome')->toArray();
    }
}
