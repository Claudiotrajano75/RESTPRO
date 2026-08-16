<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ConfiguracaoGlobal extends Model
{
    protected $table = 'configuracoes_globais';

    protected $fillable = [
        'chave',
        'valor',
        'tipo',
        'grupo',
        'descricao',
    ];

    /**
     * Grupos disponíveis para as configurações globais.
     */
    public const GRUPOS = [
        'geral'      => 'Gerais',
        'email'      => 'E-mail & Notificações',
        'seguranca'  => 'Segurança',
        'branding'   => 'Personalização',
        'integracao' => 'Integrações',
    ];

    /**
     * Acessor: converte o valor conforme o tipo definido.
     */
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

    /**
     * Mutator: serializa arrays como JSON.
     */
    public function setValorAttribute($value)
    {
        if (is_array($value)) {
            $this->attributes['valor'] = json_encode($value, JSON_UNESCAPED_UNICODE);
        } elseif (is_bool($value)) {
            $this->attributes['valor'] = $value ? 'true' : 'false';
        } else {
            $this->attributes['valor'] = $value;
        }
    }

    /**
     * Obter uma configuração global pelo nome da chave.
     */
    public static function get(string $chave, $default = null): mixed
    {
        $config = static::where('chave', $chave)->first();

        if (! $config) {
            return $default;
        }

        return $config->valor;
    }

    /**
     * Definir/atualizar uma configuração global.
     */
    public static function set(string $chave, mixed $valor, string $tipo = 'string', ?string $grupo = null, ?string $descricao = null): void
    {
        $data = [
            'valor' => $valor,
            'tipo' => $tipo,
        ];

        if ($grupo) {
            $data['grupo'] = $grupo;
        }
        if ($descricao) {
            $data['descricao'] = $descricao;
        }

        static::updateOrCreate(
            ['chave' => $chave],
            $data
        );
    }

    /**
     * Obter todas as configurações de um grupo específico.
     */
    public static function getByGroup(string $grupo): array
    {
        return static::where('grupo', $grupo)
            ->orderBy('chave')
            ->get()
            ->toArray();
    }

    /**
     * Obter todas as configurações como array chave => valor.
     */
    public static function getAllAsArray(): array
    {
        return static::all()->pluck('valor', 'chave')->toArray();
    }
}
