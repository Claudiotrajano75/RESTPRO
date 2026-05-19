<?php

namespace App\Models;

use App\Traits\Tenantable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Caixa extends Model
{
    use Tenantable, HasFactory;

    protected $table = 'caixas';

    public $timestamps = false;

    protected $fillable = [
        'data',
        'saldo_inicial',
        'entradas',
        'saidas',
        'saldo_final',
        'status',
        'user_id',
        'fechamento_user_id',
        'observacoes',
        'created_at',
        'fechamento_at',
        'saldo_esperado',
        'diferenca',
        'motivo_diferenca',
        'vendas_dinheiro',
        'vendas_pix',
        'vendas_cartao',
        'vendas_voucher',
        'suprimentos',
        'sangrias',
        'descontos',
        'cancelamentos',
        'retiradas',
        'empresa_id',
    ];

    protected $casts = [
        'data' => 'date',
        'saldo_inicial' => 'decimal:2',
        'entradas' => 'decimal:2',
        'saidas' => 'decimal:2',
        'saldo_final' => 'decimal:2',
        'saldo_esperado' => 'decimal:2',
        'diferenca' => 'decimal:2',
        'vendas_dinheiro' => 'decimal:2',
        'vendas_pix' => 'decimal:2',
        'vendas_cartao' => 'decimal:2',
        'vendas_voucher' => 'decimal:2',
        'suprimentos' => 'decimal:2',
        'sangrias' => 'decimal:2',
        'descontos' => 'decimal:2',
        'cancelamentos' => 'decimal:2',
        'retiradas' => 'decimal:2',
    ];

    public function movimentos(): HasMany
    {
        return $this->hasMany(CaixaMovimento::class);
    }

    public function fechamento(): HasOne
    {
        return $this->hasOne(CaixaFechamento::class);
    }

    public function usuario(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'user_id');
    }

    public static function hasCaixaAberto(): bool
    {
        return static::where('status', 'aberto')->exists();
    }

    public static function getCaixaAberto(): ?Caixa
    {
        return static::where('status', 'aberto')->first();
    }

    public static function getDia(): ?Caixa
    {
        return static::getCaixaAberto();
    }

    public static function abrir(float $saldoInicial = 0, ?string $observacao = null, ?string $userId = null): Caixa
    {
        $caixa = static::create([
            'data' => date('Y-m-d'),
            'saldo_inicial' => $saldoInicial,
            'entradas' => 0,
            'saidas' => 0,
            'saldo_final' => $saldoInicial,
            'status' => 'aberto',
            'user_id' => $userId,
            'observacoes' => $observacao,
            'created_at' => now(),
            'vendas_dinheiro' => 0,
            'vendas_pix' => 0,
            'vendas_cartao' => 0,
            'vendas_voucher' => 0,
            'suprimentos' => 0,
            'sangrias' => 0,
            'descontos' => 0,
            'cancelamentos' => 0,
            'retiradas' => 0,
        ]);

        return $caixa;
    }

    public function adicionarEntrada(float $valor): void
    {
        $this->entradas += $valor;
        $this->saldo_final = $this->calcularSaldoEsperado();
        $this->save();
    }

    public function adicionarSaida(float $valor, ?string $motivo = null): void
    {
        $this->saidas += $valor;
        $this->saldo_final = $this->calcularSaldoEsperado();
        if ($motivo) {
            $this->observacoes = ($this->observacoes ? $this->observacoes."\n" : "").$motivo;
        }
        $this->save();
    }

    public function calcularSaldoEsperado(): float
    {
        return $this->saldo_inicial 
            + $this->vendas_dinheiro 
            + $this->vendas_pix 
            + $this->vendas_voucher
            + $this->suprimentos
            - $this->sangrias
            - $this->descontos
            - $this->cancelamentos
            - $this->retiradas;
    }

    public function getSaldoAtual(): float
    {
        return $this->saldo_inicial + $this->entradas - $this->saidas;
    }

    public function getTotalVendas(): float
    {
        return $this->vendas_dinheiro + $this->vendas_pix + $this->vendas_cartao + $this->vendas_voucher;
    }

    public function getEntradasReais(): float
    {
        return $this->vendas_dinheiro + $this->vendas_pix + $this->vendas_voucher + $this->suprimentos;
    }

    public function getSaidasReais(): float
    {
        return $this->sangrias + $this->descontos + $this->cancelamentos + $this->retiradas;
    }

    public function registrarMovimento(string $tipo, float $valor, ?string $subtipo = null, ?string $motivo = null, ?string $userId = null): CaixaMovimento
    {
        $movimento = CaixaMovimento::create([
            'caixa_id' => $this->id,
            'tipo' => $tipo,
            'subtipo' => $subtipo,
            'valor' => $valor,
            'motivo' => $motivo,
            'user_id' => $userId,
        ]);

        $this->atualizarCamposPorMovimento($tipo, $valor);
        
        return $movimento;
    }

    private function atualizarCamposPorMovimento(string $tipo, float $valor): void
    {
        switch ($tipo) {
            case 'suprimento':
                $this->suprimentos += $valor;
                $this->entradas += $valor;
                break;
            case 'sangria':
                $this->sangrias += $valor;
                $this->saidas += $valor;
                break;
            case 'desconto':
                $this->descontos += $valor;
                $this->saidas += $valor;
                break;
            case 'cancelamento':
                $this->cancelamentos += $valor;
                $this->saidas += $valor;
                break;
            case 'retirada':
                $this->retiradas += $valor;
                $this->saidas += $valor;
                break;
            case 'estorno':
                $this->saidas = max(0, $this->saidas - $valor);
                break;
        }

        $this->saldo_final = $this->calcularSaldoEsperado();
        $this->save();
    }

    public function fechar(float $saldoContado, ?string $observacao = null, ?string $userId = null): array
    {
        $saldoEsperado = $this->calcularSaldoEsperado();
        $diferenca = $saldoContado - $saldoEsperado;

        $this->status = 'fechado';
        $this->fechamento_user_id = $userId;
        $this->fechamento_at = now();
        $this->saldo_esperado = $saldoEsperado;
        $this->saldo_final = $saldoContado;
        $this->diferenca = $diferenca;
        $this->observacoes = $observacao;
        $this->save();

        CaixaFechamento::create([
            'caixa_id' => $this->id,
            'saldo_inicial' => $this->saldo_inicial,
            'vendas_dinheiro' => $this->vendas_dinheiro,
            'vendas_pix' => $this->vendas_pix,
            'vendas_cartao' => $this->vendas_cartao,
            'vendas_voucher' => $this->vendas_voucher,
            'suprimentos' => $this->suprimentos,
            'sangrias' => $this->sangrias,
            'descontos' => $this->descontos,
            'cancelamentos' => $this->cancelamentos,
            'retiradas' => $this->retiradas,
            'saldo_esperado' => $saldoEsperado,
            'saldo_contado' => $saldoContado,
            'diferenca' => $diferenca,
            'observacoes' => $observacao,
            'user_id' => $userId,
        ]);

        return [
            'saldo_esperado' => $saldoEsperado,
            'saldo_contado' => $saldoContado,
            'diferenca' => $diferenca,
        ];
    }

    public function atualizarVendas(string $tipo, float $valor): void
    {
        switch ($tipo) {
            case 'dinheiro':
                $this->vendas_dinheiro += $valor;
                $this->entradas += $valor;
                break;
            case 'pix':
                $this->vendas_pix += $valor;
                break;
            case 'cartao':
                $this->vendas_cartao += $valor;
                break;
            case 'voucher':
                $this->vendas_voucher += $valor;
                break;
        }

        try {
            $userId = auth()->id();
        } catch (\Exception $e) {
            $userId = null;
        }

        CaixaMovimento::create([
            'caixa_id' => $this->id,
            'tipo' => 'venda',
            'subtipo' => $tipo,
            'valor' => $valor,
            'motivo' => 'Venda registrada automaticamente',
            'user_id' => $userId,
        ]);

        $this->saldo_final = $this->calcularSaldoEsperado();
        $this->save();
    }
}