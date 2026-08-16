<?php

namespace App\Http\Controllers;

use App\Models\Atendimento;
use App\Models\CardapioItem;
use App\Models\Categoria;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\User;
use Illuminate\Http\Request;

class GarcomLoginController extends Controller
{
    public function showLogin(Request $request)
    {
        // Lista de empresas ativas para o select. Nao vao ser muitas em
        // operacao normal (alguns dezenas no maximo). Expoe nomes/slugs
        // publicamente — a tela do app garcom e publica por design.
        $empresas = \App\Models\Empresa::where('ativa', true)
            ->where('slug', '!=', 'super-admin')
            ->orderBy('nome')
            ->get(['nome', 'slug']);

        return inertia('GarcomApp/Login', [
            'empresas'     => $empresas,
            // Permite link direto: /app/garcom/login?empresa=bom-sabor
            // Tambem usado para "lembrar" a ultima empresa apos logout.
            'empresa_slug' => $request->query('empresa') ?? session('garcom_empresa_slug'),
        ]);
    }

    public function login(Request $request)
    {
        $request->validate([
            'empresa_slug' => 'required|string',
            'codigo'       => 'required|string',
        ]);

        // Busca a empresa pelo slug. Mensagem generica de erro tanto aqui
        // quanto no codigo para nao vazar quais empresas existem nem quais
        // codigos de garcom sao validos em outras empresas (multi-tenant).
        $empresa = \App\Models\Empresa::where('slug', $request->empresa_slug)
            ->where('ativa', true)
            ->first();

        if (! $empresa) {
            return back()->with('error', 'Empresa ou codigo invalidos!');
        }

        $garcom = User::where('codigo_garcom', $request->codigo)
            ->where('empresa_id', $empresa->id)
            ->where('is_garcom', true)
            ->where('ativo', true)
            ->first();

        if (! $garcom) {
            return back()->with('error', 'Empresa ou codigo invalidos!');
        }

        session([
            'garcom_id'           => $garcom->id,
            'garcom_nome'         => $garcom->name,
            'garcom_empresa_id'   => $garcom->empresa_id,
            'garcom_empresa_slug' => $empresa->slug,
        ]);

        return redirect()->route('garcom.app.index');
    }

    public function logout()
    {
        session()->forget([
            'garcom_id',
            'garcom_nome',
            'garcom_empresa_id',
            'garcom_empresa_slug',
        ]);

        return redirect()->route('garcom.login');
    }

    public function index()
    {
        $garcomId = session('garcom_id');
        $garcomNome = session('garcom_nome');

        if (! $garcomId) {
            return redirect()->route('garcom.login');
        }

        $garcom = User::find($garcomId);
        $empresaId = $garcom->empresa_id;

        $mesas = Mesa::where('empresa_id', $empresaId)
            ->whereIn('status', ['livre', 'ocupada', 'reservada'])
            ->orderBy('numero_mesa')
            ->with(['pedidos' => function ($query) {
                $query->whereIn('status', ['pendente', 'em_preparo'])
                    ->with(['itens' => function ($q) {
                        $q->whereNull('cancelado_em'); // exclui itens cancelados da contagem
                    }]);
            }])
            ->get();

        foreach ($mesas as $mesa) {
            $atendimento = Atendimento::withoutGlobalScopes()
                ->where('mesa_id', $mesa->id)
                ->where('status', 'ativo')
                ->whereNull('encerrado_em')
                ->with('garcom')
                ->first();
            $mesa->atendente = $atendimento?->garcom;
        }

        return inertia('GarcomApp/Index', [
            'mesas' => $mesas,
            'garcomLogado' => [
                'id' => $garcomId,
                'nome' => $garcomNome,
                'empresa_id' => $empresaId,
            ],
        ]);
    }

    public function atenderMesa(Mesa $mesa)
    {
        $garcomId = session('garcom_id');
        $garcomNome = session('garcom_nome');

        if (! $garcomId) {
            return redirect()->route('garcom.login');
        }

        $garcom = User::find($garcomId);

        if ($mesa->empresa_id !== $garcom->empresa_id) {
            abort(403, 'Acesso não autorizado.');
        }

        $mesa->load(['pedidos' => function ($query) {
            $query->whereIn('status', ['pendente', 'em_preparo'])
                ->with('itens.item')
                ->orderBy('comanda_numero');
        }]);

        $comandasAbertas = $mesa->pedidos;

        // Mesa livre (sem comandas) → redireciona para o app do garçom
        // para que o fluxo de abertura via modal seja respeitado.
        // Não criamos pedido aqui para evitar duplicatas.
        if ($comandasAbertas->isEmpty()) {
            return redirect()->route('garcom.app.index')
                ->with('info', 'A mesa está livre. Use o botão da mesa para abri-la.');
        }

        // Sempre mostra a lista de comandas para permitir adicionar novas (multicomandas)
        return inertia('GarcomApp/Comandas', [
            'mesa'        => $mesa,
            'comandas'    => $comandasAbertas,
            'garcomLogado'=> ['id' => $garcomId, 'nome' => $garcomNome, 'empresa_id' => $garcom->empresa_id],
        ]);
    }

    public function atenderPedido(\App\Models\Pedido $pedido)
    {
        $garcomId = session('garcom_id');
        $garcomNome = session('garcom_nome');

        if (! $garcomId) {
            return redirect()->route('garcom.login');
        }

        $garcom = User::find($garcomId);
        $mesa = $pedido->mesa;

        if ($mesa->empresa_id !== $garcom->empresa_id) {
            abort(403, 'Acesso não autorizado.');
        }

        return $this->renderMesaComPedido($mesa, $pedido, $garcomId, $garcomNome);
    }

    private function renderMesaComPedido(Mesa $mesa, Pedido $pedido, $garcomId, $garcomNome)
    {
        // Buscar atendimento ATIVO (não encerrado)
        $atendimentoExistente = Atendimento::withoutGlobalScopes()
            ->where('mesa_id', $mesa->id)
            ->where('status', 'ativo')
            ->whereNull('encerrado_em')
            ->first();

        // NÃO criar atendimento automaticamente! Só quem tem atendimento pode adicionar itens.
        // Se já existe atendimento de outro garçom, mostra quem é e bloqueia.
        $atendenteAtual = false;
        $mostrarAtendente = false;
        
        if ($atendimentoExistente) {
            if ((string) $atendimentoExistente->garcom_id === (string) $garcomId) {
                $atendenteAtual = true;
                $mostrarAtendente = false;
            } else {
                $mostrarAtendente = true;
            }
        }

        $categorias = Categoria::where('empresa_id', $mesa->empresa_id)->orderBy('nome')->get();
        foreach ($categorias as $categoria) {
            $categoria->itens = CardapioItem::where('categoria', $categoria->nome)
                ->where('empresa_id', $mesa->empresa_id)
                ->orderBy('nome')
                ->get();
        }

        $pedido->load(['itens' => function ($query) {
            $query->with('item');
        }]);

        $comandasCount = Pedido::where('mesa_id', $mesa->id)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->count();

        return inertia('GarcomApp/Mesa', [
            'mesa'          => $mesa,
            'pedido'        => $pedido,
            'categorias'    => $categorias,
            'garcomLogado'  => ['id' => $garcomId, 'nome' => $garcomNome, 'empresa_id' => $mesa->empresa_id],
            'atendenteAtual' => $atendenteAtual,
            'atendente'     => $mostrarAtendente ? $atendimentoExistente->garcom : null,
            'comandasCount' => $comandasCount,
        ]);
    }

    public function encerrarAtendimento(Mesa $mesa)
    {
        $garcomId = session('garcom_id');

        $atendimento = Atendimento::withoutGlobalScopes()
            ->where('mesa_id', $mesa->id)
            ->where('garcom_id', $garcomId)
            ->where('status', 'ativo')
            ->whereNull('encerrado_em')
            ->first();

        if ($atendimento) {
            $atendimento->update(['status' => 'encerrado', 'encerrado_em' => now()]);
        }

        // Se o garçom abriu a mesa e saiu sem adicionar nenhum item,
        // o pedido fica vazio (total = 0). Nesse caso, remove o pedido
        // e reverte a mesa para 'livre' automaticamente.
        $pedidoVazio = Pedido::where('mesa_id', $mesa->id)
            ->whereIn('status', ['pendente', 'em_preparo'])
            ->where('total', 0)
            ->whereDoesntHave('itens', function ($q) {
                $q->whereNull('cancelado_em');
            })
            ->first();

        if ($pedidoVazio) {
            $pedidoVazio->delete();
            $mesa->update(['status' => 'livre']);
        }

        return redirect()->route('garcom.app.index');
    }

}
