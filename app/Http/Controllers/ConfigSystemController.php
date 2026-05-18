<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\Caixa;
use App\Models\Configuracao;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ConfigSystemController extends Controller
{
    public function index()
    {
        $configs = [
            // Dados da Empresa
            'restaurante_nome' => Configuracao::get('restaurante_nome', 'RestPro'),
            'restaurante_razao_social' => Configuracao::get('restaurante_razao_social', ''),
            'restaurante_cnpj' => Configuracao::get('restaurante_cnpj', ''),
            'restaurante_ie' => Configuracao::get('restaurante_ie', ''),
            'restaurante_cep' => Configuracao::get('restaurante_cep', ''),
            'restaurante_endereco' => Configuracao::get('restaurante_endereco', ''),
            'restaurante_bairro' => Configuracao::get('restaurante_bairro', ''),
            'restaurante_cidade' => Configuracao::get('restaurante_cidade', ''),
            'restaurante_estado' => Configuracao::get('restaurante_estado', ''),
            'restaurante_telefone' => Configuracao::get('restaurante_telefone', ''),
            'restaurante_email' => Configuracao::get('restaurante_email', ''),
            'restaurante_instagram' => Configuracao::get('restaurante_instagram', ''),
            'restaurante_facebook' => Configuracao::get('restaurante_facebook', ''),
            'restaurante_website' => Configuracao::get('restaurante_website', ''),
            'restaurante_logo' => Configuracao::get('restaurante_logo', ''),

            // Operação e Horários
            'operacao_fuso_horario' => Configuracao::get('operacao_fuso_horario', 'America/Sao_Paulo'),
            'operacao_dias_horarios' => Configuracao::get('operacao_dias_horarios', []),

            // Fiscal / NFC-e
            'fiscal_regime_tributario' => Configuracao::get('fiscal_regime_tributario', 'simples'),
            'fiscal_ambiente' => Configuracao::get('fiscal_ambiente', 'homologacao'),
            'fiscal_cfop_padrao' => Configuracao::get('fiscal_cfop_padrao', '5102'),
            'fiscal_ncm_padrao' => Configuracao::get('fiscal_ncm_padrao', ''),
            'fiscal_csosn' => Configuracao::get('fiscal_csosn', '500'),
            'fiscal_csc_id' => Configuracao::get('fiscal_csc_id', ''),
            'fiscal_csc_token' => Configuracao::get('fiscal_csc_token', ''),
            'fiscal_serie' => Configuracao::get('fiscal_serie', '1'),
            'fiscal_cert_nome' => Configuracao::get('fiscal_cert_nome', ''),

            // Financeiro
            'taxa_servico' => Configuracao::get('taxa_servico', 10),
            'taxa_servico_ativa_padrao' => Configuracao::get('taxa_servico_ativa_padrao', true),
            'comissao_garcom' => Configuracao::get('comissao_garcom', 10),
            'couvert_valor' => Configuracao::get('couvert_valor', 0),
            'couvert_ativo' => Configuracao::get('couvert_ativo', false),
            'gateway_pix_tipo' => Configuracao::get('gateway_pix_tipo', ''),
            'gateway_pix_chave' => Configuracao::get('gateway_pix_chave', ''),
            'gateway_mp_token' => Configuracao::get('gateway_mp_token', ''),
            'gateway_mp_pix_id' => Configuracao::get('gateway_mp_pix_id', ''),

            // Integrações
            'integracao_ifood_client_id' => Configuracao::get('integracao_ifood_client_id', ''),
            'integracao_ifood_client_secret' => Configuracao::get('integracao_ifood_client_secret', ''),
            'integracao_whatsapp_token' => Configuracao::get('integracao_whatsapp_token', ''),
            'integracao_whatsapp_numero' => Configuracao::get('integracao_whatsapp_numero', ''),

            // Personalização (White Label)
            'wl_cor_primaria' => Configuracao::get('wl_cor_primaria', '#2563EB'),
            'wl_cor_secundaria' => Configuracao::get('wl_cor_secundaria', '#7C3AED'),
            'wl_mensagem_cupom' => Configuracao::get('wl_mensagem_cupom', 'Obrigado pela preferência! Volte sempre.'),

            // Sistema / Backup
            'impressora_usb_vendor_id' => Configuracao::get('impressora_usb_vendor_id', ''),
            'backup_automatico' => Configuracao::get('backup_automatico', false),
            'backup_dias' => Configuracao::get('backup_dias', '0,6'),
            'backup_hora' => Configuracao::get('backup_hora', '02:00'),
        ];

        $query = User::query();
        if (auth()->check() && !auth()->user()->isSuperAdmin()) {
            $query->where('empresa_id', auth()->user()->empresa_id);
        }
        $usuarios = $query->orderBy('name')->get();

        return inertia('Configuracoes/Index', [
            'empresa' => EmpresaHelper::getAll(),
            'configs' => $configs,
            'usuarios' => $usuarios,
        ]);
    }

    public function atualizar(Request $request)
    {
        $dados = $request->validate([
            // Empresa
            'restaurante_nome' => 'nullable|string|max:255',
            'restaurante_razao_social' => 'nullable|string|max:255',
            'restaurante_cnpj' => 'nullable|string|max:20',
            'restaurante_ie' => 'nullable|string|max:50',
            'restaurante_cep' => 'nullable|string|max:10',
            'restaurante_endereco' => 'nullable|string|max:500',
            'restaurante_bairro' => 'nullable|string|max:100',
            'restaurante_cidade' => 'nullable|string|max:100',
            'restaurante_estado' => 'nullable|string|max:2',
            'restaurante_telefone' => 'nullable|string|max:20',
            'restaurante_email' => 'nullable|email|max:255',
            'restaurante_instagram' => 'nullable|string|max:255',
            'restaurante_facebook' => 'nullable|string|max:255',
            'restaurante_website' => 'nullable|string|max:255',
            // Operação
            'operacao_fuso_horario' => 'nullable|string',
            'operacao_dias_horarios' => 'nullable|array',
            // Fiscal
            'fiscal_regime_tributario' => 'nullable|string|in:simples,presumido,real',
            'fiscal_ambiente' => 'nullable|string|in:homologacao,producao',
            'fiscal_cfop_padrao' => 'nullable|string|max:10',
            'fiscal_ncm_padrao' => 'nullable|string|max:20',
            'fiscal_csosn' => 'nullable|string|max:10',
            'fiscal_csc_id' => 'nullable|string|max:20',
            'fiscal_csc_token' => 'nullable|string|max:255',
            'fiscal_serie' => 'nullable|string|max:5',
            // Financeiro
            'taxa_servico' => 'nullable|numeric|min:0|max:100',
            'taxa_servico_ativa_padrao' => 'nullable|boolean',
            'comissao_garcom' => 'nullable|numeric|min:0|max:100',
            'couvert_valor' => 'nullable|numeric|min:0',
            'couvert_ativo' => 'nullable|boolean',
            'gateway_pix_tipo' => 'nullable|string',
            'gateway_pix_chave' => 'nullable|string|max:255',
            'gateway_mp_token' => 'nullable|string|max:500',
            'gateway_mp_pix_id' => 'nullable|string|max:255',
            // Integrações
            'integracao_ifood_client_id' => 'nullable|string|max:255',
            'integracao_ifood_client_secret' => 'nullable|string|max:255',
            'integracao_whatsapp_token' => 'nullable|string|max:500',
            'integracao_whatsapp_numero' => 'nullable|string|max:30',
            // White Label
            'wl_cor_primaria' => 'nullable|string|max:10',
            'wl_cor_secundaria' => 'nullable|string|max:10',
            'wl_mensagem_cupom' => 'nullable|string|max:500',
            // Sistema
            'impressora_usb_vendor_id' => 'nullable|string',
            'backup_automatico' => 'nullable|boolean',
            'backup_dias' => 'nullable|string',
            'backup_hora' => 'nullable|string',
        ]);

        $booleanos = ['backup_automatico', 'taxa_servico_ativa_padrao', 'couvert_ativo'];
        $numeros   = ['taxa_servico', 'comissao_garcom', 'couvert_valor'];
        $jsons     = ['operacao_dias_horarios'];

        foreach ($dados as $chave => $valor) {
            if (in_array($chave, $booleanos)) {
                $tipo = 'boolean';
            } elseif (in_array($chave, $numeros)) {
                $tipo = 'number';
            } elseif (in_array($chave, $jsons)) {
                $tipo = 'json';
            } else {
                $tipo = 'string';
            }
            Configuracao::set($chave, $valor, $tipo);
        }

        return back()->with('success', 'Configurações salvas com sucesso!');
    }

    public function uploadCertificado(Request $request)
    {
        $request->validate([
            'certificado' => 'required|file|mimes:pfx,p12|max:5120',
            'certificado_senha' => 'required|string|max:255',
        ]);

        $file = $request->file('certificado');
        $filename = 'cert_'.auth()->user()->empresa_id.'.'.$file->getClientOriginalExtension();
        $path = $file->storeAs('certificados', $filename, 'local');

        Configuracao::set('fiscal_cert_path', $path, 'string');
        Configuracao::set('fiscal_cert_nome', $file->getClientOriginalName(), 'string');
        Configuracao::set('fiscal_cert_senha', encrypt($request->certificado_senha), 'string');

        return back()->with('success', 'Certificado digital enviado com sucesso!');
    }

    public function uploadLogo(Request $request)
    {
        $request->validate([
            'logo' => 'required|image|mimes:png,jpg,jpeg,gif,svg|max:2048',
        ]);

        $file = $request->file('logo');
        $filename = 'logo_'.time().'.'.$file->getClientOriginalExtension();
        $path = $file->storeAs('logos', $filename, 'public');

        Configuracao::set('restaurante_logo', '/storage/'.$path, 'string');

        return back()->with('success', 'Logo atualizada!');
    }

    public function abrirCaixa(Request $request)
    {
        $caixa = Caixa::getDia();

        if ($caixa && $caixa->status === 'aberto') {
            return back()->with('error', 'Caixa já está aberto!');
        }

        $request->validate([
            'saldo_inicial' => 'required|numeric|min:0',
        ]);

        Caixa::abrirDia($request->saldo_inicial, auth()->id());

        return back()->with('success', 'Caixa aberto!');
    }

    public function fecharCaixa(Request $request)
    {
        $caixa = Caixa::getDia();

        if (! $caixa || $caixa->status !== 'aberto') {
            return back()->with('error', 'Caixa não está aberto!');
        }

        $caixa->fechar(auth()->id());
        $caixa->update(['observacoes' => $request->observacoes]);

        return back()->with('success', 'Caixa fechado!');
    }

    public function fecharEAbrirNovo(Request $request)
    {
        $caixaPendente = Caixa::where('status', 'aberto')
            ->whereDate('data', '<', date('Y-m-d'))
            ->first();

        if (! $caixaPendente) {
            return back()->with('error', 'Não há caixa pendente para fechar!');
        }

        $caixaPendente->fechar(auth()->id());

        $request->validate([
            'saldo_inicial' => 'required|numeric|min:0',
        ]);

        Caixa::abrirDia($request->saldo_inicial, auth()->id());

        return back()->with('success', 'Caixa anterior fechado e novo caixa aberto!');
    }

    public function movimentarCaixa(Request $request)
    {
        $caixa = Caixa::getDia();

        if (! $caixa || $caixa->status !== 'aberto') {
            return back()->with('error', 'Caixa não está aberto!');
        }

        $request->validate([
            'tipo' => 'required|in:entrada,saida',
            'valor' => 'required|numeric|min:0.01',
            'motivo' => 'nullable|string|max:255',
        ]);

        if ($request->tipo === 'entrada') {
            $caixa->adicionarEntrada($request->valor);
        } else {
            $caixa->adicionarSaida($request->valor, $request->motivo);
        }

        return back()->with('success', 'Movimentação registrada!');
    }

    public function gerarBackup(Request $request)
    {
        $nomeArquivo = 'restpro_backup_'.date('Y-m-d_His').'.sql';
        $caminho = storage_path('backups/'.$nomeArquivo);

        if (!is_dir(dirname($caminho))) {
            mkdir(dirname($caminho), 0755, true);
        }

        $username = config('database.connections.mysql.username');
        $password = config('database.connections.mysql.password');
        $database = config('database.connections.mysql.database');

        $comando = "mysqldump -u$username -p$password $database > \"$caminho\" 2>&1";

        $descriptorspec = [
            0 => ["pipe", "r"],
            1 => ["pipe", "w"],
            2 => ["pipe", "w"]
        ];

        $process = proc_open($comando, $descriptorspec, $pipes);

        if (is_resource($process)) {
            fclose($pipes[0]);
            $output = stream_get_contents($pipes[1]);
            fclose($pipes[1]);
            $error = stream_get_contents($pipes[2]);
            fclose($pipes[2]);
            $retorno = proc_close($process);
        } else {
            $retorno = -1;
        }

        if ($retorno !== 0 || !file_exists($caminho)) {
            return back()->with('error', 'Erro ao gerar backup. Verifique as configurações do banco de dados.');
        }

        Configuracao::set('ultimo_backup', now()->format('Y-m-d H:i:s'));

        return back()->with('success', 'Backup criado com sucesso!')->with('backup_arquivo', $nomeArquivo);
    }

    public function criarUsuario(Request $request)
    {
        \Illuminate\Support\Facades\Log::info('criarUsuario request', $request->all());
        
        $request->merge([
            'name' => $request->nome,
        ]);

        $request->validate([
            'nome' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'role' => 'required|string|in:admin,gerente,caixa,garcom',
            'codigo_garcom' => [
                'nullable',
                'string',
                Rule::unique('users')->where(function ($query) {
                    return $query->where('empresa_id', auth()->user()->empresa_id);
                })
            ],
        ]);

        try {
            $usuario = User::create([
                'name' => $request->nome,
                'email' => $request->email,
                'password' => bcrypt($request->password),
                'role' => $request->role,
                'codigo_garcom' => $request->codigo_garcom,
                'is_garcom' => $request->role === 'garcom',
                'ativo' => $request->ativo ?? true,
                'empresa_id' => auth()->user()->isSuperAdmin() ? null : auth()->user()->empresa_id,
            ]);
            
            \Illuminate\Support\Facades\Log::info('Usuario criado com sucesso', ['id' => $usuario->id]);
            
            return back()->with('success', 'Usuário criado!');
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Erro ao criar usuario: ' . $e->getMessage());
            return back()->with('error', 'Erro interno ao criar usuário.');
        }
    }

    public function atualizarUsuario(Request $request, User $usuario)
    {
        if (!auth()->user()->isSuperAdmin() && $usuario->empresa_id !== auth()->user()->empresa_id) {
            abort(403, 'Acesso negado');
        }

        $request->merge([
            'name' => $request->nome,
        ]);

        $dados = $request->validate([
            'nome' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,'.$usuario->id,
            'password' => 'nullable|string|min:8',
            'role' => 'required|string|in:admin,gerente,caixa,garcom',
            'codigo_garcom' => [
                'nullable',
                'string',
                Rule::unique('users')->ignore($usuario->id)->where(function ($query) {
                    return $query->where('empresa_id', auth()->user()->empresa_id);
                })
            ],
            'ativo' => 'nullable|boolean',
        ]);

        $updateData = [
            'name' => $request->nome,
            'email' => $request->email,
            'role' => $request->role,
            'codigo_garcom' => $request->codigo_garcom,
            'is_garcom' => $request->role === 'garcom',
            'ativo' => $request->ativo ?? true,
        ];

        if (! empty($dados['password'])) {
            $updateData['password'] = bcrypt($dados['password']);
        }

        $usuario->update($updateData);

        return back()->with('success', 'Usuário atualizado!');
    }

    public function excluirUsuario(User $usuario)
    {
        if (!auth()->user()->isSuperAdmin() && $usuario->empresa_id !== auth()->user()->empresa_id) {
            abort(403, 'Acesso negado');
        }
        if ($usuario->id === auth()->id()) {
            return back()->with('error', 'Você não pode excluir a si mesmo!');
        }

        $usuario->delete();

        return back()->with('success', 'Usuário excluído!');
    }
}
