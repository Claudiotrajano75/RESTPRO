<?php
// Script temporário de diagnóstico de impressora - pode apagar após uso
require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Impressora;
use App\Models\ImpressoraPdv;
use App\Models\Setor;
use App\Models\Empresa;

echo "=== DIAGNÓSTICO DE IMPRESSORAS ===\n\n";

// Impressoras por empresa
echo "--- Impressoras por empresa ---\n";
$impressoras = Impressora::all();
$empresas = $impressoras->groupBy('empresa_id');
foreach ($empresas as $empresaId => $imps) {
    $nomeEmpresa = optional(Empresa::find($empresaId))->nome ?? "Empresa #{$empresaId}";
    echo "\n  [{$nomeEmpresa}]\n";
    foreach ($imps as $i) {
        echo "    [{$i->tipo}] {$i->nome} | IP: {$i->ip}:{$i->porta} | Ativa: " . ($i->ativa ? 'SIM' : 'NAO') . "\n";
    }
}

// Teste de conexão único por IP:porta
echo "\n--- Teste de conexão TCP (IPs únicos) ---\n";
$ipsUnicos = $impressoras->unique(fn($i) => $i->ip . ':' . $i->porta);
foreach ($ipsUnicos as $i) {
    $socket = @fsockopen($i->ip, $i->porta, $errno, $errstr, 3);
    if ($socket) {
        fclose($socket);
        echo "  ✔ {$i->ip}:{$i->porta} => CONECTADO\n";
    } else {
        echo "  ✘ {$i->ip}:{$i->porta} => FALHOU: {$errstr} (erro {$errno})\n";
    }
}

// Setores por empresa
echo "\n--- Setores e impressoras associadas ---\n";
$setores = Setor::with('impressora')->get()->groupBy('empresa_id');
foreach ($setores as $empresaId => $setoress) {
    $nomeEmpresa = optional(Empresa::find($empresaId))->nome ?? "Empresa #{$empresaId}";
    echo "\n  [{$nomeEmpresa}]\n";
    foreach ($setoress as $s) {
        $imp = '❌ SEM IMPRESSORA';
        if ($s->impressora_id && $s->impressora) {
            $imp = "✔ {$s->impressora->nome} ({$s->impressora->ip}:{$s->impressora->porta})";
        } elseif ($s->impressora_ip && $s->impressora_ativa) {
            $imp = "✔ Legado IP={$s->impressora_ip}:{$s->impressora_porta}";
        }
        echo "    Setor [{$s->nome}] => {$imp}\n";
    }
}

// Jobs na fila
echo "\n--- Jobs de impressão na fila (aguardando worker) ---\n";
$jobs = DB::table('jobs')->get();
$jobsImprimir = $jobs->filter(fn($j) => str_contains($j->payload, 'Imprimir'));
echo "  Jobs de impressão aguardando: " . $jobsImprimir->count() . "\n";
echo "  Total de jobs na fila: " . $jobs->count() . "\n";

if ($jobsImprimir->count() > 0) {
    echo "\n  ⚠️  ATENÇÃO: Jobs parados! O queue worker NÃO está rodando.\n";
    echo "  Execute: php artisan queue:work --queue=default\n";
} else {
    echo "\n  ✔ Fila limpa. Worker está processando normalmente.\n";
}
