<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Pedido;
$pedido = Pedido::where('id', '019d9e0f-7f31-719e-ac32-34310781c4cd')->first();
if ($pedido) {
    echo "Pedido: " . $pedido->id . "\n";
    echo "Total: " . $pedido->total . "\n";
    echo "Desconto: " . ($pedido->desconto ?? 'NULL') . "\n";
    echo "Taxa servico: " . ($pedido->taxa_servico ?? 'NULL') . "\n";
} else {
    echo "Pedido not found\n";
}