<?php

namespace App\Services;

use App\Models\Impressora;
use App\Models\Pagamento;
use App\Models\Pedido;
use App\Models\Setor;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ImpressaoService
{
    // ─── Comandos ESC/POS ────────────────────────────────────────────────────
    const ESC = "\x1B";
    const GS  = "\x1D";

    const INIT          = "\x1B\x40";           // Inicializar impressora
    const BOLD_ON       = "\x1B\x45\x01";       // Negrito ativado
    const BOLD_OFF      = "\x1B\x45\x00";       // Negrito desativado
    const ALIGN_CENTER  = "\x1B\x61\x01";       // Centralizar
    const ALIGN_LEFT    = "\x1B\x61\x00";       // Alinhar esquerda
    const ALIGN_RIGHT   = "\x1B\x61\x02";       // Alinhar direita
    const FONT_LARGE    = "\x1B\x21\x30";       // Fonte grande (dupla largura/altura)
    const FONT_MEDIUM   = "\x1B\x21\x10";       // Fonte média (dupla altura)
    const FONT_NORMAL   = "\x1B\x21\x00";       // Fonte normal
    const PAPER_CUT     = "\x1D\x56\x42\x00";   // Cortar papel
    const LINE_FEED     = "\n";
    const FEED_3        = "\n\n\n";              // 3 linhas em branco antes do corte

    /**
     * Imprime a comanda por setor (Bar, Cozinha, Sushi, etc.)
     * Agrupa os itens do pedido por setor e imprime em cada impressora correspondente.
     */
    public function imprimirComandaPorSetor(Pedido $pedido): array
    {
        $pedido->load(['itens.item', 'mesa', 'garcom']);

        // Filtra apenas itens ativos (não cancelados) e que tenham quantidade a imprimir
        $itensAtivos = $pedido->itens->filter(function ($item) {
            return is_null($item->cancelado_em) && $item->quantidade > $item->quantidade_impressa;
        });

        if ($itensAtivos->isEmpty()) {
            return ['sucesso' => false, 'mensagem' => 'Nenhum item para imprimir.'];
        }

        // Busca todos os setores com impressora associada (nova FK) ou com IP legado, filtrando pela empresa do pedido
        $setores = Setor::with('impressora')
            ->where('empresa_id', $pedido->empresa_id)
            ->where(function ($q) {
                $q->whereNotNull('impressora_id')  // nova FK
                  ->orWhere(function ($q2) {        // legado: IP direto no setor
                      $q2->where('impressora_ativa', true)
                         ->whereNotNull('impressora_ip');
                  });
            })
            ->get()
            ->keyBy(fn($s) => strtolower($s->nome));

        if ($setores->isEmpty()) {
            return ['sucesso' => false, 'mensagem' => 'Nenhuma impressora de setor configurada.'];
        }

        // Agrupa itens pelo setor do produto
        $itensPorSetor = $itensAtivos->groupBy(function ($pedidoItem) {
            return strtolower($pedidoItem->setor ?? 'cozinha');
        });

        $resultados = [];

        foreach ($itensPorSetor as $nomeSetor => $itens) {
            $setor = $setores->get($nomeSetor);

            if (!$setor) {
                $resultados[] = [
                    'setor'   => $nomeSetor,
                    'sucesso' => false,
                    'erro'    => "Setor '{$nomeSetor}' não tem impressora configurada.",
                ];
                continue;
            }

            // Prioridade: impressora da nova FK; fallback: IP legado do setor
            if ($setor->impressora_id && $setor->impressora) {
                $ip    = $setor->impressora->ip;
                $porta = $setor->impressora->porta;
            } else {
                $ip    = $setor->impressora_ip;
                $porta = $setor->impressora_porta ?? 9100;
            }

            $cupom     = $this->montarCupomComanda($pedido, $itens, $setor->nome);
            $resultado = $this->enviarParaImpressora($ip, $porta, $cupom);
            
            if ($resultado['sucesso']) {
                // Marca a quantidade impressa (batch update único em vez de N+1)
                $itemIds = $itens->pluck('id')->toArray();
                if (!empty($itemIds)) {
                    DB::table('pedido_itens')
                        ->whereIn('id', $itemIds)
                        ->update([
                            'quantidade_impressa' => DB::raw('quantidade'),
                            'impresso_em'         => DB::raw('COALESCE(impresso_em, NOW())'),
                            'updated_at'          => now(),
                        ]);
                }
            }
            
            $resultado['setor'] = $setor->nome;
            $resultados[] = $resultado;
        }

        $algumSucesso = collect($resultados)->where('sucesso', true)->isNotEmpty();

        return [
            'sucesso'    => $algumSucesso,
            'resultados' => $resultados,
        ];
    }

    /**
     * Imprime conferência/conta completa do pedido na impressora do PDV.
     */
    public function imprimirConta(Pedido $pedido, ?string $ipPdv = null, int $portaPdv = 9100, string $tipo = 'conferencia'): array
    {
        $pedido->load(['itens.item', 'mesa', 'garcom']);

        if (!$ipPdv) {
            // Busca primeiro na nova tabela impressoras (tipo=pdv)
            $impressoraPdv = Impressora::where('empresa_id', $pedido->empresa_id)
                ->where('tipo', 'pdv')
                ->where('ativa', true)
                ->first();

            // Fallback: tabela legada impressoras_pdv
            if (!$impressoraPdv) {
                $legado = \App\Models\ImpressoraPdv::where('empresa_id', $pedido->empresa_id)
                    ->where('ativa', true)
                    ->first();

                if (!$legado) {
                    return ['sucesso' => false, 'mensagem' => 'Impressora do PDV não configurada.'];
                }

                $ipPdv    = $legado->ip;
                $portaPdv = $legado->porta;
            } else {
                $ipPdv    = $impressoraPdv->ip;
                $portaPdv = $impressoraPdv->porta;
            }
        }

        $cupom = $tipo === 'comprovante'
            ? $this->montarCupomComprovante($pedido)
            : $this->montarCupomConta($pedido);
        return $this->enviarParaImpressora($ipPdv, $portaPdv, $cupom);
    }

    /**
     * Envia um cupom de teste para verificar conectividade da impressora.
     */
    public function testarImpressora(string $ip, int $porta = 9100): array
    {
        $cupom  = self::INIT;
        $cupom .= self::ALIGN_CENTER;
        $cupom .= self::BOLD_ON;
        $cupom .= self::FONT_LARGE;
        $cupom .= "TESTE DE IMPRESSAO\n";
        $cupom .= self::FONT_NORMAL;
        $cupom .= self::BOLD_OFF;
        $cupom .= str_repeat('-', 32) . "\n";
        $cupom .= "RestPro - Sistema de Gestao\n";
        $cupom .= now()->format('d/m/Y H:i:s') . "\n";
        $cupom .= str_repeat('-', 32) . "\n";
        $cupom .= "Impressora conectada com sucesso!\n";
        $cupom .= self::FEED_3;
        $cupom .= self::PAPER_CUT;

        return $this->enviarParaImpressora($ip, $porta, $cupom);
    }

    // ─── Monta cupom de comanda por setor ────────────────────────────────────

    private function montarCupomComanda(Pedido $pedido, $itens, string $nomeSetor): string
    {
        $W = 48; // largura 80mm

        $c  = self::INIT;
        $c .= self::ALIGN_CENTER;
        $c .= self::BOLD_ON;
        $c .= self::FONT_LARGE;
        $c .= strtoupper($nomeSetor) . "\n";
        $c .= self::FONT_NORMAL;
        $c .= self::BOLD_OFF;
        $c .= str_repeat('=', $W) . "\n";

        // Info da mesa / comanda
        $c .= self::ALIGN_LEFT;
        $c .= self::BOLD_ON;
        $mesa   = $pedido->mesa ? "Mesa {$pedido->mesa->numero_mesa}" : 'Balcao';
        $comanda = $pedido->comanda_nome ? " - {$pedido->comanda_nome}" : '';
        if ($pedido->comanda_numero > 1) {
            $comanda .= " (Comanda #{$pedido->comanda_numero})";
        }
        $c .= self::FONT_MEDIUM;
        $c .= "{$mesa}{$comanda}\n";
        $c .= self::FONT_NORMAL;
        $c .= self::BOLD_OFF;

        $garcom = $pedido->garcom ? $pedido->garcom->name : 'PDV';
        $c .= "Garcom: {$garcom}\n";
        $c .= "Data: " . now()->format('d/m/Y H:i') . "\n";
        $c .= str_repeat('-', $W) . "\n";

        // Itens
        foreach ($itens as $item) {
            $nome = $item->item ? $item->item->nome : '(produto)';
            $qtd  = $item->quantidade - $item->quantidade_impressa;
            if ($qtd <= 0) continue;

            $c .= self::BOLD_ON;
            $c .= self::FONT_MEDIUM;
            $c .= $this->formatarLinha("{$qtd}x", $nome, $W);
            $c .= self::FONT_NORMAL;
            $c .= self::BOLD_OFF;

            if ($item->observacoes) {
                $c .= "  OBS: " . wordwrap($item->observacoes, $W - 8, "\n       ", true) . "\n";
            }
        }

        $c .= str_repeat('=', $W) . "\n";
        $c .= self::ALIGN_CENTER;
        $c .= "*** PREPARAR ***\n";
        $c .= self::FEED_3;
        $c .= self::PAPER_CUT;

        return $c;
    }

    // ─── Monta cupom de conferência/conta ────────────────────────────────────

    private function montarCupomConta(Pedido $pedido): string
    {
        $W = 48; // largura 80mm
        $itensAtivos = $pedido->itens->whereNull('cancelado_em');

        $c  = self::INIT;
        $c .= self::ALIGN_CENTER;
        $c .= self::BOLD_ON;
        $c .= self::FONT_LARGE;
        $c .= "CONFERENCIA\n";
        $c .= self::FONT_NORMAL;
        $c .= self::BOLD_OFF;
        $c .= str_repeat('=', $W) . "\n";

        // Cabecalho
        $c .= self::ALIGN_LEFT;
        $mesa   = $pedido->mesa ? "Mesa {$pedido->mesa->numero_mesa}" : 'Balcao';
        $comanda = $pedido->comanda_nome ? " - {$pedido->comanda_nome}" : '';
        $c .= self::BOLD_ON;
        $c .= self::FONT_MEDIUM;
        $c .= "{$mesa}{$comanda}\n";
        $c .= self::FONT_NORMAL;
        $c .= self::BOLD_OFF;

        $garcom = $pedido->garcom ? $pedido->garcom->name : 'PDV';
        $c .= "Garcom: {$garcom}\n";
        $c .= "Data: " . now()->format('d/m/Y H:i') . "\n";
        $c .= str_repeat('-', $W) . "\n";

        // Itens
        $c .= self::BOLD_ON;
        $c .= $this->formatarLinha('QTD', 'ITEM', $W, 'TOTAL');
        $c .= self::BOLD_OFF;
        $c .= str_repeat('-', $W) . "\n";

        foreach ($itensAtivos as $item) {
            $nome  = $item->item ? $item->item->nome : '(produto)';
            $qtd   = $item->quantidade . 'x';
            $total = 'R$ ' . number_format($item->valor_total, 2, ',', '.');
            $c .= $this->formatarLinha($qtd, $nome, $W, $total);

            if ($item->observacoes) {
                $c .= "  OBS: " . wordwrap($item->observacoes, $W - 8, "\n       ", true) . "\n";
            }
        }

        $c .= str_repeat('=', $W) . "\n";

        // Subtotal e Total
        $subtotal = $itensAtivos->sum('valor_total');
        
        $taxa     = floatval($pedido->taxa_servico ?? 0);
        $couvert  = floatval($pedido->couvert ?? 0);

        if ($pedido->status !== 'pago') {
            $configs = \App\Models\Configuracao::allConfigs($pedido->empresa_id);
            
            if (($configs['taxa_servico_ativa_padrao'] ?? true)) {
                $taxa = $subtotal * (floatval($configs['taxa_servico'] ?? 10) / 100);
            }
            if (($configs['couvert_ativo'] ?? false)) {
                $couvert = floatval($configs['couvert_valor'] ?? 0);
            }
        }
        
        $desconto = floatval($pedido->desconto ?? 0);
        $total    = $subtotal + $taxa + $couvert - $desconto;

        $c .= $this->formatarLinha('Subtotal:', '', $W, 'R$ ' . number_format($subtotal, 2, ',', '.'));
        if ($taxa > 0) {
            $c .= $this->formatarLinha('Taxa Servico:', '', $W, 'R$ ' . number_format($taxa, 2, ',', '.'));
        }
        if ($couvert > 0) {
            $c .= $this->formatarLinha('Couvert Artistico:', '', $W, 'R$ ' . number_format($couvert, 2, ',', '.'));
        }
        if ($desconto > 0) {
            $c .= $this->formatarLinha('Desconto:', '', $W, '- R$ ' . number_format($desconto, 2, ',', '.'));
        }
        $c .= str_repeat('=', $W) . "\n";
        $c .= self::BOLD_ON;
        $c .= self::FONT_MEDIUM;
        $c .= $this->formatarLinha('TOTAL A PAGAR:', '', $W, 'R$ ' . number_format($total, 2, ',', '.'));
        $c .= self::FONT_NORMAL;
        $c .= self::BOLD_OFF;
        $c .= str_repeat('=', $W) . "\n";

        $c .= self::ALIGN_CENTER;
        $c .= "Obrigado pela preferencia!\n";
        $c .= self::FEED_3;
        $c .= self::PAPER_CUT;

        return $c;
    }

    /**
     * Monta cupom de comprovante de pagamento (conta fechada).
     */
    private function montarCupomComprovante(Pedido $pedido): string
    {
        $W = 48; // largura 80mm
        $itensAtivos = $pedido->itens->whereNull('cancelado_em');

        // Busca pagamento e dados da empresa
        $pagamento = Pagamento::where('pedido_id', $pedido->id)
            ->orderByDesc('created_at')
            ->first();

        $configs      = \App\Models\Configuracao::allConfigs($pedido->empresa_id);
        $nomeFantasia = $configs['restaurante_nome']        ?? 'RESTAURANTE';
        $razaoSocial  = $configs['restaurante_razao_social'] ?? '';
        $endereco     = $configs['restaurante_endereco']     ?? '';
        $bairro       = $configs['restaurante_bairro']       ?? '';
        $cidade       = $configs['restaurante_cidade']       ?? '';
        $estado       = $configs['restaurante_estado']       ?? '';
        $telefone     = $configs['restaurante_telefone']     ?? '';
        $cnpj         = $configs['restaurante_cnpj']         ?? '';
        $ie           = $configs['restaurante_ie']           ?? '';
        $msgRodape    = $configs['wl_mensagem_cupom']        ?? 'Obrigado e volte sempre!';

        $formaPgto      = $pagamento ? $pagamento->forma_pagamento : null;
        $valorPago      = $pagamento ? (float) $pagamento->valor : 0.0;
        $valorRecebido  = $pagamento ? (float) ($pagamento->valor_recebido ?? $valorPago) : 0.0;
        $troco          = $pagamento ? (float) ($pagamento->troco ?? 0) : 0.0;

        $subtotal = $itensAtivos->sum('valor_total');
        $taxa     = floatval($pedido->taxa_servico ?? 0);
        $couvert  = floatval($pedido->couvert ?? 0);
        $desconto = floatval($pedido->desconto ?? 0);
        $total    = $subtotal + $taxa + $couvert - $desconto;

        $c = self::INIT;

        // ── CABEÇALHO ────────────────────────────────────────────────
        $c .= self::ALIGN_CENTER;
        $c .= self::BOLD_ON;
        $c .= self::FONT_LARGE;
        $c .= mb_strtoupper($nomeFantasia) . "\n";
        $c .= self::FONT_NORMAL;
        $c .= self::BOLD_OFF;

        if ($razaoSocial) {
            $c .= mb_strtoupper($razaoSocial) . "\n";
        }
        if ($endereco) {
            $local = trim("{$bairro} - {$cidade}/{$estado}", ' -/');
            $c .= "{$endereco}\n";
            if ($local) $c .= "{$local}\n";
        }
        if ($telefone) {
            $c .= "Fone: {$telefone}\n";
        }
        if ($cnpj) {
            $c .= "CNPJ: {$cnpj}";
            if ($ie) $c .= "   IE: {$ie}";
            $c .= "\n";
        }

        $c .= str_repeat('=', $W) . "\n";

        // ── COMANDA / MESA em destaque ────────────────────────────────
        $c .= self::BOLD_ON;
        $c .= self::FONT_LARGE;
        $mesa    = $pedido->mesa ? "MESA " . str_pad($pedido->mesa->numero_mesa, 3, '0', STR_PAD_LEFT) : 'BALCAO';
        $comanda = $pedido->comanda_nome ? " - " . mb_strtoupper($pedido->comanda_nome) : '';
        $c .= str_pad($mesa . $comanda, $W / 2, ' ', STR_PAD_BOTH) . "\n";
        $c .= self::FONT_NORMAL;
        $c .= self::BOLD_OFF;

        $c .= "CLIENTE : CONSUMIDOR FINAL\n";
        $c .= str_repeat('-', $W) . "\n";

        // ── DATA / HORA + Nº DO PEDIDO ────────────────────────────────
        $dataHora  = now()->format('d/m/Y  H:i');
        $numeroPed = '#' . str_pad(substr($pedido->id, -6), 6, '0', STR_PAD_LEFT);
        $c .= $this->formatarLinha($dataHora, '', $W, "COMPROVANTE {$numeroPed}");
        $c .= str_repeat('=', $W) . "\n";

        // ── ITENS ─────────────────────────────────────────────────────
        $c .= self::BOLD_ON;
        // Cabeçalho da tabela
        $col1 = 'COD ';
        $col2 = str_pad('DESCRICAO', 22);
        $col3 = 'R$ VALOR';
        $c .= $col1 . $col2 . $col3 . "\n";
        $c .= self::BOLD_OFF;
        $c .= str_repeat('-', $W) . "\n";

        foreach ($itensAtivos as $item) {
            $nome  = $item->item ? $item->item->nome : '(produto)';
            $cod   = str_pad('--', 4);
            $valor = 'R$ ' . number_format($item->valor_total, 2, ',', '.');

            // Linha 1: código + nome (truncado) + valor
            $nomeStr = mb_substr($nome, 0, 22);
            $c .= $cod . str_pad($nomeStr, 22) . str_pad($valor, 12, ' ', STR_PAD_LEFT) . "\n";

            // Linha 2: QTD x UNIT (indentada)
            $unitario = $item->quantidade > 0 ? ($item->valor_total / $item->quantidade) : 0;
            $qtdLinha = "   " . $item->quantidade . " x " . number_format($unitario, 2, ',', '.');
            $c .= $qtdLinha . "\n";

            if ($item->observacoes) {
                $c .= "   OBS: " . wordwrap($item->observacoes, $W - 8, "\n        ", true) . "\n";
            }
        }

        $c .= str_repeat('=', $W) . "\n";

        // ── TOTAIS ────────────────────────────────────────────────────
        $c .= $this->formatarLinha('Subtotal R$', '', $W, number_format($subtotal, 2, ',', '.'));
        
        if ($taxa > 0) {
            $c .= $this->formatarLinha('Taxa de Servico R$', '', $W, number_format($taxa, 2, ',', '.'));
        }
        
        if ($couvert > 0) {
            $c .= $this->formatarLinha('Couvert Artistico R$', '', $W, number_format($couvert, 2, ',', '.'));
        }
        
        if ($desconto > 0) {
            $c .= $this->formatarLinha('Desconto R$', '', $W, '-' . number_format($desconto, 2, ',', '.'));
        }
        
        $c .= self::BOLD_ON;
        $c .= $this->formatarLinha('Total da Nota R$', '', $W, number_format($total, 2, ',', '.'));
        $c .= self::BOLD_OFF;

        if ($formaPgto === 'dinheiro') {
            $c .= $this->formatarLinha('Valor Recebido R$', '', $W, number_format($valorRecebido, 2, ',', '.'));
            $c .= self::BOLD_ON;
            $c .= $this->formatarLinha('Troco R$', '', $W, number_format($troco, 2, ',', '.'));
            $c .= self::BOLD_OFF;
        }

        $c .= str_repeat('-', $W) . "\n";

        // ── FORMA DE PAGAMENTO ────────────────────────────────────────
        if ($formaPgto) {
            $formaLabel = match($formaPgto) {
                'pix'            => 'A VISTA (PIX)',
                'dinheiro'       => 'A VISTA (DINHEIRO)',
                'cartao_credito' => 'CARTAO DE CREDITO',
                'cartao_debito'  => 'CARTAO DE DEBITO',
                default          => strtoupper(str_replace('_', ' ', $formaPgto)),
            };
            $c .= "FORMA DE PGTO. : {$formaLabel}\n";
            $c .= str_repeat('-', $W) . "\n";

            // Tabela de pagamento
            $c .= self::BOLD_ON;
            $c .= $this->formatarLinha('DATA PGTO', str_pad('R$ VALOR', 14), $W, 'TIPO PGTO');
            $c .= self::BOLD_OFF;
            $dataAtual = now()->format('d/m/Y');
            $tipoCurto = match($formaPgto) {
                'pix'            => 'PIX',
                'dinheiro'       => 'DINHEIRO',
                'cartao_credito' => 'CREDITO',
                'cartao_debito'  => 'DEBITO',
                default          => strtoupper($formaPgto),
            };
            $c .= $this->formatarLinha($dataAtual, str_pad(number_format($total, 2, ',', '.'), 14), $W, $tipoCurto);
            $c .= str_repeat('-', $W) . "\n";
        }

        // ── ATENDENTE ─────────────────────────────────────────────────
        $garcom = $pedido->garcom ? mb_strtoupper($pedido->garcom->name) : 'PDV';
        $c .= "ATENDENTE : {$garcom}\n";
        $c .= str_repeat('=', $W) . "\n";

        // ── RODAPÉ ────────────────────────────────────────────────────
        $c .= self::ALIGN_CENTER;
        $c .= "*** NAO E DOCUMENTO FISCAL ***\n";
        $c .= str_repeat('-', $W) . "\n";
        $c .= "ASSINATURA DO CLIENTE\n";
        $c .= str_repeat('-', $W) . "\n\n";
        $c .= self::BOLD_ON;
        $c .= "* " . mb_strtoupper($msgRodape) . " *\n";
        $c .= self::BOLD_OFF;

        $c .= self::FEED_3;
        $c .= self::PAPER_CUT;

        return $c;
    }

    // ─── Comunicação TCP com a impressora ────────────────────────────────────

    private function enviarParaImpressora(string $ip, int $porta, string $dados): array
    {
        try {
            $socket = @fsockopen($ip, $porta, $errno, $errstr, 1); // timeout 1 segundo (impressoras térmicas respondem em < 200ms quando online)

            if (!$socket) {
                Log::warning("ImpressaoService: Falha ao conectar em {$ip}:{$porta} - {$errstr} ({$errno})");
                return [
                    'sucesso' => false,
                    'erro'    => "Não foi possível conectar na impressora {$ip}:{$porta}. Verifique a conexão de rede.",
                ];
            }

            fwrite($socket, $dados);
            fclose($socket);

            Log::info("ImpressaoService: Impresso com sucesso em {$ip}:{$porta}");
            return ['sucesso' => true, 'mensagem' => "Impresso em {$ip}:{$porta}"];

        } catch (\Exception $e) {
            Log::error("ImpressaoService: Exceção ao imprimir em {$ip}:{$porta}", ['erro' => $e->getMessage()]);
            return [
                'sucesso' => false,
                'erro'    => $e->getMessage(),
            ];
        }
    }

    // ─── Helpers de formatação ───────────────────────────────────────────────

    /**
     * Formata uma linha com texto à esquerda e valor à direita
     * até atingir a largura total da impressora (padrão 32 colunas).
     */
    private function formatarLinha(string $esquerda, string $centro, int $largura = 48, string $direita = ''): string
    {
        if ($direita === '') {
            $disponivel = $largura - strlen($esquerda) - 1;
            $centroTrunc = mb_substr($centro, 0, $disponivel);
            return $esquerda . ' ' . str_pad($centroTrunc, $disponivel) . "\n";
        }

        $espacoMeio = $largura - strlen($esquerda) - strlen($direita);
        if (strlen($centro) > $espacoMeio - 1) {
            $centro = mb_substr($centro, 0, $espacoMeio - 1);
        }
        $linha = $esquerda . str_pad($centro, $espacoMeio) . $direita;
        return str_pad($linha, $largura) . "\n";
    }
}
