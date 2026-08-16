<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Model;

class Configuracao extends Model
{
    use Tenantable;

    protected $table = 'configuracoes';

    public $timestamps = false;

    protected $fillable = ['chave', 'valor', 'tipo', 'descricao', 'empresa_id'];

    public function getValorAttribute($value)
    {
        if ($this->tipo === 'boolean') {
            return filter_var($value, FILTER_VALIDATE_BOOLEAN);
        }
        if ($this->tipo === 'number') {
            return (float) $value;
        }
        if ($this->tipo === 'json' && $value) {
            return json_decode($value, true);
        }

        return $value;
    }

    public function setValorAttribute($value)
    {
        if (is_array($value)) {
            $this->attributes['valor'] = json_encode($value);
        } else {
            $this->attributes['valor'] = $value;
        }
    }

    public static function get(string $chave, $default = null, ?int $empresaId = null)
    {
        $query = static::query();
        if ($empresaId) {
            $query->withoutGlobalScope(\App\Scopes\EmpresaScope::class)
                  ->where('empresa_id', $empresaId);
        }
        $config = $query->where('chave', $chave)->first();

        if (! $config) {
            return $default;
        }

        return $config->valor;
    }

    public static function set(string $chave, $valor, string $tipo = 'string', ?string $descricao = null): void
    {
        static::updateOrCreate(
            ['chave' => $chave],
            [
                'valor' => $valor,
                'tipo' => $tipo,
                'descricao' => $descricao,
            ]
        );
    }

    public static function allConfigs(?int $empresaId = null): array
    {
        $query = static::query();
        if ($empresaId) {
            $query->withoutGlobalScope(\App\Scopes\EmpresaScope::class)
                  ->where('empresa_id', $empresaId);
        }
        return $query->get()->pluck('valor', 'chave')->toArray();
    }
}
