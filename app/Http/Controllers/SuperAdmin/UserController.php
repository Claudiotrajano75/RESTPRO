<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class UserController extends Controller
{
    /**
     * Listar todos os usuários com role = super_admin
     */
    public function index()
    {
        $usuarios = User::where('role', 'super_admin')
            ->orderBy('created_at', 'desc')
            ->get(['id', 'name', 'email', 'role', 'created_at', 'ativo']);

        return Inertia::render('SuperAdmin/Users', [
            'usuarios' => $usuarios,
        ]);
    }

    /**
     * Criar um novo usuário super_admin
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'ativo' => 'required|boolean',
        ], [
            'email.unique' => 'Este e-mail já está em uso.',
            'password.min' => 'A senha deve ter pelo menos 8 caracteres.',
        ]);

        User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => bcrypt($request->password),
            'role' => 'super_admin',
            'ativo' => $request->ativo,
            'empresa_id' => null,
        ]);

        return back()->with('success', 'Usuário Super Admin criado com sucesso.');
    }

    /**
     * Atualizar um usuário super_admin existente
     */
    public function update(Request $request, User $user)
    {
        // Garante que só pode editar super_admins por esta rota
        if ($user->role !== 'super_admin') {
            abort(403, 'Esta rota permite editar apenas usuários super_admin.');
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'password' => 'nullable|string|min:8',
            'ativo' => 'required|boolean',
        ], [
            'email.unique' => 'Este e-mail já está em uso.',
            'password.min' => 'A senha deve ter pelo menos 8 caracteres.',
        ]);

        $data = [
            'name' => $request->name,
            'email' => $request->email,
            'ativo' => $request->ativo,
        ];

        if ($request->filled('password')) {
            $data['password'] = bcrypt($request->password);
        }

        // Se o próprio usuário logado estiver se inativando, impede
        if ($user->id === Auth::id() && !$request->ativo) {
            return back()->with('error', 'Você não pode desativar sua própria conta.');
        }

        $user->update($data);

        return back()->with('success', 'Usuário Super Admin atualizado com sucesso.');
    }

    /**
     * Excluir um usuário super_admin
     */
    public function destroy(User $user)
    {
        // Impede o próprio usuário de se excluir
        if ($user->id === Auth::id()) {
            return back()->with('error', 'Você não pode excluir sua própria conta.');
        }

        // Garante que só pode excluir super_admins por esta rota
        if ($user->role !== 'super_admin') {
            abort(403, 'Esta rota permite excluir apenas usuários super_admin.');
        }

        $nome = $user->name;
        $user->delete();

        return back()->with('success', "Usuário \"{$nome}\" excluído com sucesso.");
    }
}

