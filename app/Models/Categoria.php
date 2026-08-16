<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Categoria extends Model
{
    use Tenantable, HasFactory, HasUuids;

    protected $fillable = ['nome', 'cor', 'empresa_id'];

    public function itens()
    {
        return $this->hasMany(CardapioItem::class, 'categoria', 'nome');
    }
}
