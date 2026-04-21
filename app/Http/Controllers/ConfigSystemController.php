<?php

namespace App\Http\Controllers;

use App\Helpers\EmpresaHelper;
use App\Models\Caixa;
use App\Models\Configuracao;
use App\Models\User;
use Illuminate\Http\Request;

class ConfigSystemController extends Controller
{
    public function index()
    {
        $configs = [
            'restaurante_nome' => Configuracao::get('restaurante_nome', 'RestPro'),
            'restaurante_cnpj' => Configuracao::get('restaurante_cnpj', ''),
            'restaurante_endereco' => Configuracao::get('restaurante_endereco', ''),
            'restaurante_telefone' => Configuracao::get('restaurante_telefone', ''),
            'restaurante_logo' => Configuracao::get('restaurante_logo', ''),
            'taxa_servico' => Configuracao::get('taxa_servico', 10),
            'impressora_usb_vendor_id' => Configuracao::get('impressora_usb_vendor_id', ''),
            'backup_automatico' => Configuracao::get('backup_automatico', false),
            'backup_dias' => Configuracao::get('backup_dias', '0,6'),
            'backup_hora' => Configuracao::get('backup_hora', '02:00'),
        ];

        $usuarios = User::orderBy('name')->get();

        return inertia('Configuracoes/Index', [
            'empresa' => EmpresaHelper::getAll(),
            'configs' => $configs,
            'usuarios' => $usuarios,
        ]);
    }

    public function atualizar(Request $request)
    {
        $dados = $request->validate([
            'restaurante_nome' => 'nullable|string|max:255',
            'restaurante_cnpj' => 'nullable|string|max:20',
            'restaurante_endereco' => 'nullable|string|max:500',
            'restaurante_telefone' => 'nullable|string|max:20',
            'restaurante_logo' => 'nullable|string',
            'taxa_servico' => 'nullable|numeric|min:0|max:100',
            'impressora_usb_vendor_id' => 'nullable|string',
            'backup_automatico' => 'nullable|boolean',
            'backup_dias' => 'nullable|string',
            'backup_hora' => 'nullable|string',
        ]);

        foreach ($dados as $chave => $valor) {
            $tipo = match ($chave) {
                'taxa_servico' => 'number',
                'backup_automatico' => 'boolean',
                default => 'string',
            };
            Configuracao::set($chave, $valor, $tipo);
        }

        return back()->with('success', 'Configurações salvas!');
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

    public function exportarUsuarios(Request $request)
    {
        $request->merge([
            'name' => $request->nome,
        ]);

        $request->validate([
            'nome' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
        ]);

        $usuario = User::create([
            'name' => $request->nome,
            'email' => $request->email,
            'password' => bcrypt($request->password),
            'is_garcom' => $request->is_garcom ?? false,
            'ativo' => $request->ativo ?? true,
        ]);

        return back()->with('success', 'Usuário criado!');
    }

    public function atualizarUsuario(Request $request, User $usuario)
    {
        $request->merge([
            'name' => $request->nome,
        ]);

        $dados = $request->validate([
            'nome' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,'.$usuario->id,
            'password' => 'nullable|string|min:8',
            'is_garcom' => 'nullable|boolean',
            'ativo' => 'nullable|boolean',
            'is_admin' => 'nullable|boolean',
        ]);

        $updateData = [
            'name' => $request->nome,
            'email' => $request->email,
            'is_garcom' => $request->is_garcom ?? false,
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
        if ($usuario->id === auth()->id()) {
            return back()->with('error', 'Você não pode excluir a si mesmo!');
        }

        $usuario->delete();

        return back()->with('success', 'Usuário excluído!');
    }
}
