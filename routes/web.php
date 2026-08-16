<?php

use App\Http\Controllers\AuditoriaController;
use App\Http\Controllers\BalcaoController;
use App\Http\Controllers\CardapioItemController;
use App\Http\Controllers\CategoriaController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\CaixaController;
use App\Http\Controllers\ConfigSystemController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DreController;
use App\Http\Controllers\FechamentoController;
use App\Http\Controllers\GarcomAppController;
use App\Http\Controllers\GarcomController;
use App\Http\Controllers\GarcomLoginController;
use App\Http\Controllers\ImpressaoController;
use App\Http\Controllers\KDSController;
use App\Http\Controllers\MesaController;
use App\Http\Controllers\PDVController;
use App\Http\Controllers\PedidoController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RelatoriosController;
use App\Http\Controllers\ReservaController;
use App\Http\Controllers\CardapioQRController;
use App\Http\Controllers\FinanceiroController;
use App\Http\Controllers\SetorController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    if (!auth()->check()) {
        return Inertia::render('Welcome', [
            'canLogin' => Route::has('login'),
            'canRegister' => Route::has('register'),
            'laravelVersion' => Application::VERSION,
            'phpVersion' => PHP_VERSION,
        ]);
    }
    
    // Usuário logado - redirecionar conforme role
    $user = auth()->user();
    
    if ($user->role === 'super_admin') {
        return redirect()->route('superadmin.dashboard');
    }
    
    // Demais usuários vão para o dashboard da empresa
    return redirect()->route('dashboard');
});

// Cardápio Digital por QR Code (PÚBLICO - não precisa de login)
Route::get('/cardapio/{codigo}', [CardapioQRController::class, 'cardapio'])->name('cardapio.qr');
Route::post('/cardapio/{codigo}/adicionar', [CardapioQRController::class, 'adicionarItem'])->name('cardapio.adicionar');
Route::get('/cardapio/{codigo}/status', [CardapioQRController::class, 'statusPedido'])->name('cardapio.status');
Route::post('/cardapio/{codigo}/conta', [CardapioQRController::class, 'solicitarConta'])->name('cardapio.conta');

// Página de limpeza de service worker — acessar uma vez para remover SW antigo
// que pode estar cacheando HTML com token CSRF velho (causa do 419).
Route::get('/clear-sw', function () {
    return response(<<<'HTML'
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Limpando cache...</title></head>
<body>
<p id="msg">Removendo service worker antigo...</p>
<script>
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(function(regs) {
        var promises = regs.map(function(reg) { return reg.unregister(); });
        return Promise.all(promises);
    }).then(function() {
        return caches.keys();
    }).then(function(names) {
        return Promise.all(names.map(function(n) { return caches.delete(n); }));
    }).then(function() {
        document.getElementById('msg').textContent = 'Pronto! Redirecionando...';
        setTimeout(function() { window.location.href = '/login'; }, 1500);
    });
} else {
    window.location.href = '/login';
}
</script>
</body>
</html>
HTML, 200, ['Content-Type' => 'text/html']);
})->name('clear-sw');

// Serve o service-worker.js com headers que impedem cache e bypassam o SW antigo.
// O SW antigo nao intercepta requests para o proprio arquivo do SW.
Route::get('/service-worker.js', function () {
    $path = public_path('service-worker.js');
    return response()->file($path, [
        'Content-Type'  => 'application/javascript',
        'Cache-Control' => 'no-cache, no-store, must-revalidate',
        'Pragma'        => 'no-cache',
        'Expires'       => '0',
        'Service-Worker-Allowed' => '/',
    ]);
});

// App Garçom (Mobile) - Rotas Públicas
Route::get('/app/garcom/login', [GarcomLoginController::class, 'showLogin'])->name('garcom.login');
Route::post('/app/garcom/login', [GarcomLoginController::class, 'login'])->name('garcom.login.post');
Route::post('/app/garcom/logout', [GarcomLoginController::class, 'logout'])->name('garcom.logout');
Route::get('/app/garcom', [GarcomLoginController::class, 'index'])->name('garcom.app.index');
Route::get('/app/garcom/{mesa}', [GarcomLoginController::class, 'atenderMesa'])->name('garcom.app.mesa');
Route::post('/app/garcom/{pedido}/adicionar', [GarcomAppController::class, 'adicionarItem'])->name('garcom.app.adicionar');
Route::delete('/app/garcom/item/{item}', [GarcomAppController::class, 'removerItem'])->name('garcom.app.remover');
Route::post('/app/garcom/{pedido}/fechar', [GarcomAppController::class, 'fecharPedido'])->name('garcom.app.fechar');
Route::post('/app/garcom/mesa/{mesa}/encerrar', [GarcomLoginController::class, 'encerrarAtendimento'])->name('garcom.app.encerrar');
Route::post('/app/garcom/mesa/{mesa}/nova-comanda', [GarcomAppController::class, 'novaComanda'])->name('garcom.app.nova-comanda');
Route::post('/app/garcom/mesa/{mesa}/abrir', [GarcomAppController::class, 'abrirMesa'])->name('garcom.app.abrir-mesa');
Route::get('/app/garcom/pedido/{pedido}', [GarcomLoginController::class, 'atenderPedido'])->name('garcom.app.pedido');
Route::post('/app/garcom/pedido/{pedido}/imprimir', function (\App\Models\Pedido $pedido) {
    try {
        $temImpressora = \App\Models\Setor::where('empresa_id', $pedido->empresa_id)
            ->where(function ($q) {
                $q->whereNotNull('impressora_id')
                  ->orWhere(fn ($q2) => $q2->where('impressora_ativa', true)->whereNotNull('impressora_ip'));
            })->exists();

        if (!$temImpressora) {
            return response()->json(['sucesso' => false, 'erro' => 'Nenhuma impressora de setor configurada.']);
        }

        \App\Jobs\ImprimirComandaJob::dispatch($pedido->id);
        return response()->json(['sucesso' => true, 'mensagem' => 'Impressão enviada com sucesso!']);
    } catch (\Exception $e) {
        \Illuminate\Support\Facades\Log::error('Erro ao despachar impressão de comanda via app garçom: ' . $e->getMessage());
        return response()->json(['sucesso' => false, 'erro' => 'Falha ao enviar impressão']);
    }
})->name('garcom.app.imprimir');

Route::middleware(['auth', 'verified', 'tenant.active'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/mesas', [MesaController::class, 'index'])->name('mesas.index');
    Route::post('/mesas', [MesaController::class, 'store'])->name('mesas.store');
    Route::put('/mesas/{mesa}', [MesaController::class, 'update'])->name('mesas.update');
    Route::post('/mesas/{mesa}/abrir', [MesaController::class, 'abrir'])->name('mesas.abrir');
    Route::post('/mesas/{mesa}/confirmar-chegada', [MesaController::class, 'confirmarChegada'])->name('mesas.confirmar-chegada');
    Route::post('/mesas/{mesa}/transferir', [MesaController::class, 'transferir'])->name('mesas.transferir');
    Route::post('/mesas/{mesa}/agrupar', [MesaController::class, 'agrupar'])->name('mesas.agrupar');
    Route::post('/mesas/{mesa}/qr/gerar', [CardapioQRController::class, 'gerarQR'])->name('mesas.qr.gerar');
    Route::post('/mesas/{mesa}/qr/toggle', [CardapioQRController::class, 'toggleQR'])->name('mesas.qr.toggle');
    Route::get('/mesas/{mesa}/qr/imprimir', [CardapioQRController::class, 'imprimirQR'])->name('mesas.qr.imprimir');
    Route::get('/mesas/qrcodes/gerenciar', [CardapioQRController::class, 'gerenciar'])->name('mesas.qrcode.gerenciar');
    Route::get('/mesas/qrcodes/imprimir-lote', [CardapioQRController::class, 'imprimirLote'])->name('mesas.qrcode.imprimir-lote');
    Route::post('/mesas/{mesa}/desagrupar', [MesaController::class, 'desagrupar'])->name('mesas.desagrupar');
    Route::post('/pedidos/{pedido}/mover-itens', [MesaController::class, 'moverItens'])->name('pedidos.mover-itens');

    // Rotas PDV
    Route::get('/pdv/{mesa}', [PDVController::class, 'show'])->name('pdv.show');
    Route::post('/pdv/{pedido}/adicionar', [PDVController::class, 'adicionarItem'])->name('pdv.adicionar');
    Route::put('/pdv/item/{item}', [PDVController::class, 'updateItem'])->name('pdv.update-item');
    Route::put('/pdv/item/{item}/quantidade', [PDVController::class, 'updateQuantidade'])->name('pdv.update-quantidade');
    Route::delete('/pdv/item/{item}', [PDVController::class, 'removerItem'])->name('pdv.remover');
    Route::post('/pdv/item/{item}/cancelar', [PDVController::class, 'cancelarItem'])->name('pdv.cancelar-item');
    Route::post('/pdv/{pedido}/fechar', [PDVController::class, 'fecharConta'])->name('pdv.fechar');
    Route::post('/pdv/{mesa}/cancelar', [PDVController::class, 'cancelarPedido'])->name('pdv.cancelar');
    Route::post('/pdv/{mesa}/sair', [PDVController::class, 'sair'])->name('pdv.sair');

    // Balcão / Venda Rápida
    Route::get('/balcao', [BalcaoController::class, 'index'])->name('balcao.index');
    Route::post('/balcao/finalizar', [BalcaoController::class, 'carrinho'])->name('balcao.finalizar');

    Route::get('/pdv/{pedido}/fechamento', [FechamentoController::class, 'show'])->name('pdv.fechamento');
    Route::post('/pdv/{pedido}/pagamento', [FechamentoController::class, 'processarPagamento'])->name('pdv.pagamento');
    Route::post('/pdv/{pedido}/dividir', [FechamentoController::class, 'dividirConta'])->name('pdv.dividir');
    Route::get('/pdv/{pedido}/comanda', [FechamentoController::class, 'imprimirComanda'])->name('pdv.comanda');

    Route::get('/pedidos', [PedidoController::class, 'index'])->name('pedidos.index');
    Route::get('/cardapio', [CardapioItemController::class, 'index'])->name('cardapio.index');
    Route::get('/estoque', [\App\Http\Controllers\Estoque\IngredientesController::class, 'index'])->name('estoque.index');
    Route::get('/estoque/alertas', [\App\Http\Controllers\Estoque\IngredientesController::class, 'alertas'])->name('estoque.alertas');
    Route::post('/estoque/itens', [\App\Http\Controllers\Estoque\IngredientesController::class, 'store'])->name('estoque.itens.store');
    Route::put('/estoque/itens/{item}', [\App\Http\Controllers\Estoque\IngredientesController::class, 'update'])->name('estoque.itens.update');
    Route::delete('/estoque/itens/{item}', [\App\Http\Controllers\Estoque\IngredientesController::class, 'destroy'])->name('estoque.itens.destroy');
    Route::post('/estoque/itens/{item}/entrada', [\App\Http\Controllers\Estoque\IngredientesController::class, 'adicionar'])->name('estoque.itens.entrada');
    Route::post('/estoque/itens/{item}/saida', [\App\Http\Controllers\Estoque\IngredientesController::class, 'baixar'])->name('estoque.itens.saida');

    Route::get('/ficha-tecnica', [\App\Http\Controllers\Estoque\FichaTecnicaController::class, 'index'])->name('ficha.tecnica.index');
    Route::post('/ficha-tecnica', [\App\Http\Controllers\Estoque\FichaTecnicaController::class, 'store'])->name('ficha.tecnica.store');
    Route::delete('/ficha-tecnica/{ficha}', [\App\Http\Controllers\Estoque\FichaTecnicaController::class, 'destroy'])->name('ficha.tecnica.destroy');
    Route::get('/ficha-tecnica/custo/{produto}', [\App\Http\Controllers\Estoque\FichaTecnicaController::class, 'calcularCusto'])->name('ficha.tecnica.custo');

    Route::get('/movimentacoes', [\App\Http\Controllers\Estoque\MovimentacoesController::class, 'index'])->name('movimentacoes.index');

    // KDS - Cozinha e Bar
    Route::get('/cozinha', [KDSController::class, 'cozinha'])->name('cozinha.index');
    Route::get('/bar', [KDSController::class, 'bar'])->name('bar.index');
    Route::post('/kds/{item}/iniciar', [KDSController::class, 'iniciarItem'])->name('kds.iniciar');
    Route::post('/kds/{item}/pronto', [KDSController::class, 'marcarPronto'])->name('kds.pronto');

    // Painel Garçom
    Route::get('/garcom', [GarcomController::class, 'index'])->name('garcom.index');
    Route::post('/garcom/{item}/servir', [GarcomController::class, 'servirItem'])->name('garcom.servir');

    Route::get('/relatorios', [RelatoriosController::class, 'index'])->name('relatorios.index');
    Route::get('/relatorios/vendas', [RelatoriosController::class, 'vendas'])->name('relatorios.vendas');
    Route::get('/relatorios/produtos', [RelatoriosController::class, 'produtos'])->name('relatorios.produtos');
    Route::get('/relatorios/garcons', [RelatoriosController::class, 'garcons'])->name('relatorios.garcons');
    Route::get('/relatorios/vendas/pdf', [RelatoriosController::class, 'vendasPdf'])->name('relatorios.vendas.pdf');
    Route::get('/relatorios/produtos/pdf', [RelatoriosController::class, 'produtosPdf'])->name('relatorios.produtos.pdf');
    Route::get('/relatorios/garcons/pdf', [RelatoriosController::class, 'garconsPdf'])->name('relatorios.garcons.pdf');
    Route::get('/relatorios/cancelados', [RelatoriosController::class, 'cancelados'])->name('relatorios.cancelados');
    Route::get('/relatorios/cancelados/pdf', [RelatoriosController::class, 'canceladosPdf'])->name('relatorios.cancelados.pdf');

    Route::get('/dre', [DreController::class, 'index'])->name('dre.index');

    // Auditoria
    Route::get('/auditoria', [AuditoriaController::class, 'index'])->name('auditoria.index');
    Route::get('/auditoria/{auditoria}', [AuditoriaController::class, 'show'])->name('auditoria.show');

    // Caixa
    Route::get('/caixa', [CaixaController::class, 'index'])->name('caixa.index');
    Route::post('/caixa/abrir', [CaixaController::class, 'abrir'])->name('caixa.abrir');
    Route::post('/caixa/fechar', [CaixaController::class, 'fechar'])->name('caixa.fechar');
    Route::post('/caixa/movimento', [CaixaController::class, 'movimento'])->name('caixa.movimento');
    Route::post('/caixa/venda', [CaixaController::class, 'registrarVenda'])->name('caixa.venda');
    Route::get('/caixa/atual', [CaixaController::class, 'getCaixaAtual'])->name('caixa.atual');
    Route::get('/caixa/movimentos', [CaixaController::class, 'getMovimentos'])->name('caixa.movimentos');
    Route::get('/caixa/historico', [CaixaController::class, 'historico'])->name('caixa.historico');
    Route::get('/caixa/{caixa}', [CaixaController::class, 'detalhes'])->name('caixa.detalhes');

    // Configurações
    Route::get('/configuracoes', [ConfigSystemController::class, 'index'])->name('configuracoes.index');
    Route::post('/configuracoes', [ConfigSystemController::class, 'atualizar'])->name('configuracoes.atualizar');
    Route::post('/configuracoes/logo', [ConfigSystemController::class, 'uploadLogo'])->name('configuracoes.logo');
    Route::post('/configuracoes/certificado', [ConfigSystemController::class, 'uploadCertificado'])->name('configuracoes.certificado');
    Route::post('/configuracoes/caixa/abrir', [ConfigSystemController::class, 'abrirCaixa'])->name('configuracoes.caixa.abrir');
    Route::post('/configuracoes/caixa/fechar', [ConfigSystemController::class, 'fecharCaixa'])->name('configuracoes.caixa.fechar');
    Route::post('/configuracoes/caixa/fechar-e-abrir', [ConfigSystemController::class, 'fecharEAbrirNovo'])->name('configuracoes.caixa.fecharEAbrir');
    Route::post('/configuracoes/caixa/movimentar', [ConfigSystemController::class, 'movimentarCaixa'])->name('configuracoes.caixa.movimentar');
    Route::post('/configuracoes/backup', [ConfigSystemController::class, 'gerarBackup'])->name('configuracoes.backup');
    Route::post('/configuracoes/usuarios', [ConfigSystemController::class, 'criarUsuario'])->name('configuracoes.usuarios.criar');
    Route::put('/configuracoes/usuarios/{usuario}', [ConfigSystemController::class, 'atualizarUsuario'])->name('configuracoes.usuarios.atualizar');
    Route::delete('/configuracoes/usuarios/{usuario}', [ConfigSystemController::class, 'excluirUsuario'])->name('configuracoes.usuarios.excluir');

    // Impressão
    Route::get('/impressao', [ImpressaoController::class, 'index'])->name('impressao.index');
    Route::post('/impressao/comanda', [ImpressaoController::class, 'imprimirComanda'])->name('impressao.comanda');
    Route::post('/impressao/conta', [ImpressaoController::class, 'imprimirConta'])->name('impressao.conta');
    // CRUD de impressoras
    Route::post('/impressao/impressoras', [ImpressaoController::class, 'storeImpressora'])->name('impressao.impressoras.store');
    Route::put('/impressao/impressoras/{impressora}', [ImpressaoController::class, 'updateImpressora'])->name('impressao.impressoras.update');
    Route::delete('/impressao/impressoras/{impressora}', [ImpressaoController::class, 'destroyImpressora'])->name('impressao.impressoras.destroy');
    Route::post('/impressao/impressoras/{impressora}/testar', [ImpressaoController::class, 'testarImpressoraById'])->name('impressao.impressoras.testar');
    // Associar impressora a setor
    Route::post('/impressao/setor/{setor}/associar', [ImpressaoController::class, 'associarSetorImpressora'])->name('impressao.setor.associar');
    // Rotas legadas
    Route::post('/impressao/pdv/salvar', [ImpressaoController::class, 'salvarImpressoraPdv'])->name('impressao.pdv.salvar');
    Route::post('/impressao/pdv/testar', [ImpressaoController::class, 'testarImpressoraPdv'])->name('impressao.pdv.testar');
    Route::post('/impressao/setor/{setor}/salvar', [ImpressaoController::class, 'salvarImpressoraSetor'])->name('impressao.setor.salvar');
    Route::post('/impressao/setor/{setor}/testar', [ImpressaoController::class, 'testarImpressoraSetor'])->name('impressao.setor.testar');
    Route::post('/impressao/testar', [ImpressaoController::class, 'testarImpressora'])->name('impressao.testar');

    // Reservas
    Route::get('/reservas', [ReservaController::class, 'index'])->name('reservas.index');
    Route::post('/reservas', [ReservaController::class, 'store'])->name('reservas.store');
    Route::put('/reservas/{reserva}', [ReservaController::class, 'update'])->name('reservas.update');
    Route::delete('/reservas/{reserva}', [ReservaController::class, 'destroy'])->name('reservas.destroy');
    Route::post('/reservas/{reserva}/confirmar', [ReservaController::class, 'confirmar'])->name('reservas.confirmar');
    Route::post('/reservas/{reserva}/cancelar', [ReservaController::class, 'cancelar'])->name('reservas.cancelar');
    Route::post('/reservas/{reserva}/concluir', [ReservaController::class, 'concluir'])->name('reservas.concluir');

    // Clientes
    Route::get('/clientes', [ClienteController::class, 'index'])->name('clientes.index');
    Route::post('/clientes', [ClienteController::class, 'store'])->name('clientes.store');
    Route::put('/clientes/{cliente}', [ClienteController::class, 'update'])->name('clientes.update');
    Route::delete('/clientes/{cliente}', [ClienteController::class, 'destroy'])->name('clientes.destroy');

    // Cadastros
    Route::get('/cadastros', function () {
        return Inertia::render('Cadastros/Index');
    })->name('cadastros.index');

    Route::prefix('cadastros')->group(function () {
        Route::get('/produtos', [CardapioItemController::class, 'index'])->name('cadastros.produtos.index');
        Route::post('/produtos', [CardapioItemController::class, 'store'])->name('cadastros.produtos.store');
        Route::put('/produtos/{produto}', [CardapioItemController::class, 'update'])->name('cadastros.produtos.update');
        Route::delete('/produtos/{produto}', [CardapioItemController::class, 'destroy'])->name('cadastros.produtos.destroy');

        Route::get('/categorias', [CategoriaController::class, 'index'])->name('cadastros.categorias.index');
        Route::post('/categorias', [CategoriaController::class, 'store'])->name('cadastros.categorias.store');
        Route::put('/categorias/{categoria}', [CategoriaController::class, 'update'])->name('cadastros.categorias.update');
        Route::delete('/categorias/{categoria}', [CategoriaController::class, 'destroy'])->name('cadastros.categorias.destroy');

        Route::get('/setores', [SetorController::class, 'index'])->name('cadastros.setores.index');
        Route::post('/setores', [SetorController::class, 'store'])->name('cadastros.setores.store');
        Route::put('/setores/{setor}', [SetorController::class, 'update'])->name('cadastros.setores.update');
        Route::delete('/setores/{setor}', [SetorController::class, 'destroy'])->name('cadastros.setores.destroy');
    });
    // Financeiro
    Route::prefix('financeiro')->name('financeiro.')->group(function () {
        Route::get('/', [FinanceiroController::class, 'index'])->name('index');
        Route::get('/fluxo-caixa', [FinanceiroController::class, 'fluxoCaixa'])->name('fluxo');
        Route::get('/contas-pagar', [FinanceiroController::class, 'contasPagar'])->name('contas');
        Route::post('/contas-pagar', [FinanceiroController::class, 'storeContaPagar'])->name('contas.store');
        Route::put('/contas-pagar/{conta}', [FinanceiroController::class, 'updateContaPagar'])->name('contas.update');
        Route::post('/contas-pagar/{conta}/pagar', [FinanceiroController::class, 'pagarConta'])->name('contas.pagar');
        Route::delete('/contas-pagar/{conta}', [FinanceiroController::class, 'destroyContaPagar'])->name('contas.destroy');
    });
});

// Webhooks (públicos - gateways de pagamento)
Route::post('/webhook/{gateway}', [\App\Http\Controllers\WebhookController::class, 'handle'])->name('webhook.handle');

Route::middleware('auth')->group(function () {
    // API Dashboard em tempo real
    Route::get('/api/dashboard/vendas-hoje', [DashboardController::class, 'vendasHoje']);
    Route::get('/api/dashboard/refresh', [DashboardController::class, 'refresh'])->name('dashboard.refresh');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Assinatura (Tenant)
    Route::get('/assinatura', [\App\Http\Controllers\Tenant\AssinaturaController::class, 'index'])->name('assinatura.index');
    Route::get('/assinatura/checkout/{plano:slug}', [\App\Http\Controllers\Tenant\AssinaturaController::class, 'checkout'])->name('assinatura.checkout');
    Route::post('/assinatura/confirmar', [\App\Http\Controllers\Tenant\AssinaturaController::class, 'confirmarPagamento'])->name('assinatura.confirmar');
});

require __DIR__.'/auth.php';

// SuperAdmin (apenas role = super_admin)
Route::middleware(['auth', 'verified', 'super.admin'])
    ->prefix('superadmin')
    ->group(function () {
        // Dashboard
        Route::get('/dashboard', [App\Http\Controllers\SuperAdmin\DashboardController::class, 'index'])
            ->name('superadmin.dashboard');

        // Empresas
        Route::post('/empresas/{empresa}/toggle-status', [App\Http\Controllers\SuperAdmin\EmpresaController::class, 'toggleStatus'])
            ->name('empresas.toggle-status');
        Route::resource('empresas', App\Http\Controllers\SuperAdmin\EmpresaController::class)->except(['show']);

        // Planos
        Route::resource('planos', App\Http\Controllers\SuperAdmin\PlanoController::class)->except(['show']);

        // Usuários
        Route::get('/usuarios', [App\Http\Controllers\SuperAdmin\UserController::class, 'index'])
            ->name('superadmin.usuarios.index');
        Route::post('/usuarios', [App\Http\Controllers\SuperAdmin\UserController::class, 'store'])
            ->name('superadmin.usuarios.store');
        Route::put('/usuarios/{user}', [App\Http\Controllers\SuperAdmin\UserController::class, 'update'])
            ->name('superadmin.usuarios.update');
        Route::delete('/usuarios/{user}', [App\Http\Controllers\SuperAdmin\UserController::class, 'destroy'])
            ->name('superadmin.usuarios.destroy');

        // Configurações Globais
        Route::get('/configuracoes', [App\Http\Controllers\SuperAdmin\ConfiguracaoGlobalController::class, 'index'])
            ->name('superadmin.configuracoes.index');
        Route::post('/configuracoes', [App\Http\Controllers\SuperAdmin\ConfiguracaoGlobalController::class, 'update'])
            ->name('superadmin.configuracoes.update');
        Route::post('/configuracoes/upload-imagem', [App\Http\Controllers\SuperAdmin\ConfiguracaoGlobalController::class, 'uploadImagem'])
            ->name('superadmin.configuracoes.upload-imagem');
        Route::delete('/configuracoes/remover-imagem', [App\Http\Controllers\SuperAdmin\ConfiguracaoGlobalController::class, 'removerImagem'])
            ->name('superadmin.configuracoes.remover-imagem');

        // Auditoria (Super Admin - logs de todas as empresas)
        Route::get('/auditoria', [App\Http\Controllers\SuperAdmin\AuditoriaController::class, 'index'])
            ->name('superadmin.auditoria.index');
        Route::get('/auditoria/{auditoria}', [App\Http\Controllers\SuperAdmin\AuditoriaController::class, 'show'])
            ->name('superadmin.auditoria.show');
    });