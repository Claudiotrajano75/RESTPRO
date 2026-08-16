import { useState, useEffect } from 'react';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { Head, router, usePage, useForm } from '@inertiajs/react';
import { 
    Users, 
    Trash2, 
    Shield, 
    AlertTriangle, 
    X, 
    CheckCircle, 
    XCircle, 
    Eye, 
    Edit2, 
    Plus, 
    Lock, 
    Mail, 
    User, 
    Calendar,
    Clock
} from 'lucide-react';

export default function UsersPage({ auth, usuarios }) {
    // Estado de controle dos modais
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [formModalOpen, setFormModalOpen] = useState(false);
    
    const [usuarioSelecionado, setUsuarioSelecionado] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [flashVisible, setFlashVisible] = useState(true);

    const { flash } = usePage().props;

    // Monitora novas flash messages para exibi-las
    useEffect(() => {
        if (flash?.success || flash?.error) {
            setFlashVisible(true);
        }
    }, [flash]);

    // Formulário do Inertia
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        email: '',
        password: '',
        ativo: true,
    });

    // Funções do Modal de Exclusão
    function abrirDeleteModal(usuario) {
        setUsuarioSelecionado(usuario);
        setDeleteModalOpen(true);
    }

    function fecharDeleteModal() {
        setDeleteModalOpen(false);
        setUsuarioSelecionado(null);
    }

    function confirmarExclusao() {
        if (!usuarioSelecionado) return;
        router.delete(route('superadmin.usuarios.destroy', usuarioSelecionado.id), {
            preserveScroll: true,
            onFinish: () => {
                fecharDeleteModal();
                setFlashVisible(true);
            },
        });
    }

    // Funções do Modal de Visualização
    function abrirViewModal(usuario) {
        setUsuarioSelecionado(usuario);
        setViewModalOpen(true);
    }

    function fecharViewModal() {
        setViewModalOpen(false);
        setUsuarioSelecionado(null);
    }

    // Funções do Modal de Formulário (Criar / Editar)
    function abrirFormModal(usuario = null) {
        clearErrors();
        if (usuario) {
            // Modo Edição
            setEditMode(true);
            setUsuarioSelecionado(usuario);
            setData({
                name: usuario.name || '',
                email: usuario.email || '',
                password: '',
                ativo: usuario.ativo !== false,
            });
        } else {
            // Modo Criação
            setEditMode(false);
            setUsuarioSelecionado(null);
            reset();
        }
        setFormModalOpen(true);
    }

    function fecharFormModal() {
        setFormModalOpen(false);
        setUsuarioSelecionado(null);
        reset();
        clearErrors();
    }

    function handleSubmit(e) {
        e.preventDefault();
        if (editMode) {
            put(route('superadmin.usuarios.update', usuarioSelecionado.id), {
                onSuccess: () => {
                    fecharFormModal();
                    setFlashVisible(true);
                },
            });
        } else {
            post(route('superadmin.usuarios.store'), {
                onSuccess: () => {
                    fecharFormModal();
                    setFlashVisible(true);
                },
            });
        }
    }

    // Utilitário de formatação de data
    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <SuperAdminLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                        <Shield className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800">Usuários Super Admin</h2>
                        <p className="text-sm text-gray-500">Gerencie os usuários com acesso total ao sistema</p>
                    </div>
                </div>
            }
        >
            <Head title="Usuários Super Admin" />

            {/* Flash Messages */}
            {flashVisible && flash?.success && (
                <div className="mb-6 flex items-center gap-3 bg-green-50 border border-green-200 text-green-800 px-5 py-4 rounded-xl shadow-sm animate-fade-in">
                    <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                    <span className="flex-1 text-sm font-medium">{flash.success}</span>
                    <button onClick={() => setFlashVisible(false)} className="text-green-400 hover:text-green-600 transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
            {flashVisible && flash?.error && (
                <div className="mb-6 flex items-center gap-3 bg-red-50 border border-red-200 text-red-800 px-5 py-4 rounded-xl shadow-sm animate-fade-in">
                    <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                    <span className="flex-1 text-sm font-medium">{flash.error}</span>
                    <button onClick={() => setFlashVisible(false)} className="text-red-400 hover:text-red-600 transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Card principal */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Cabeçalho da tabela */}
                <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-1.5 bg-gray-100 rounded-lg">
                            <Users className="w-5 h-5 text-gray-500" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-800">
                                {usuarios.length} usuário{usuarios.length !== 1 ? 's' : ''} cadastrado{usuarios.length !== 1 ? 's' : ''}
                            </h3>
                            <p className="text-xs text-gray-400">Total de administradores globais</p>
                        </div>
                    </div>
                    
                    <button
                        onClick={() => abrirFormModal()}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white
                            bg-gradient-to-r from-purple-600 to-indigo-600
                            hover:from-purple-700 hover:to-indigo-700
                            active:scale-95
                            transition-all duration-200
                            shadow-sm hover:shadow-md shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        Novo Super Admin
                    </button>
                </div>

                {/* Tabela */}
                {usuarios.length === 0 ? (
                    <div className="py-20 flex flex-col items-center text-gray-400">
                        <Users className="w-12 h-12 mb-3 opacity-30 animate-pulse" />
                        <p className="text-sm font-medium">Nenhum usuário Super Admin cadastrado.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-500 text-xs font-semibold uppercase tracking-wide">
                                    <th className="text-left px-6 py-4 font-semibold">Nome</th>
                                    <th className="text-left px-6 py-4 font-semibold">E-mail</th>
                                    <th className="text-left px-6 py-4 font-semibold">Status</th>
                                    <th className="text-left px-6 py-4 font-semibold">Criado em</th>
                                    <th className="text-right px-6 py-4 font-semibold">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100/60">
                                {usuarios.map((usuario) => {
                                    const isMe = usuario.id === auth.user.id;
                                    return (
                                        <tr
                                            key={usuario.id}
                                            className="hover:bg-slate-50/40 transition-colors group"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm">
                                                        {usuario.name?.charAt(0)?.toUpperCase() || 'U'}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-900 leading-none mb-1">{usuario.name}</p>
                                                        <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-600 text-[10px] font-bold px-1.5 py-0.5 rounded">
                                                            <Shield className="w-2.5 h-2.5" />
                                                            SUPER ADMIN
                                                        </span>
                                                        {isMe && (
                                                            <span className="text-[10px] text-gray-400 font-medium ml-1.5">Você</span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600 font-medium">{usuario.email}</td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                                                    usuario.ativo !== false
                                                        ? 'bg-green-50 text-green-700 border border-green-100'
                                                        : 'bg-gray-50 text-gray-500 border border-gray-100'
                                                }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${usuario.ativo !== false ? 'bg-green-500' : 'bg-gray-400'}`} />
                                                    {usuario.ativo !== false ? 'Ativo' : 'Inativo'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-500 font-medium">
                                                {new Date(usuario.created_at).toLocaleDateString('pt-BR')}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => abrirViewModal(usuario)}
                                                        className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 active:scale-95 transition-all"
                                                        title="Visualizar Detalhes"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                    
                                                    <button
                                                        onClick={() => abrirFormModal(usuario)}
                                                        className="p-1.5 rounded-lg text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 active:scale-95 transition-all"
                                                        title="Editar Usuário"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>

                                                    {isMe ? (
                                                        <div className="w-7 h-7 flex items-center justify-center" title="Sua própria conta">
                                                            <span className="text-[10px] text-gray-400 italic font-semibold">Self</span>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => abrirDeleteModal(usuario)}
                                                            className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 active:scale-95 transition-all"
                                                            title="Excluir Usuário"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* MODAL 1: VISUALIZAR DETALHES */}
            {viewModalOpen && usuarioSelecionado && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm animate-fade-in-backdrop" onClick={fecharViewModal} />
                    
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up-modal">
                        <div className="h-1.5 bg-gradient-to-r from-purple-500 to-indigo-600" />
                        
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-lg font-bold text-gray-900">Detalhes do Super Admin</h3>
                                <button onClick={fecharViewModal} className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="flex flex-col items-center pb-6 border-b border-gray-100 mb-5">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold mb-3 shadow-md">
                                    {usuarioSelecionado.name?.charAt(0)?.toUpperCase()}
                                </div>
                                <h4 className="font-bold text-gray-900 text-lg leading-tight mb-1">{usuarioSelecionado.name}</h4>
                                <span className="text-sm text-gray-500 font-medium mb-3">{usuarioSelecionado.email}</span>
                                
                                <div className="flex gap-2">
                                    <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                                        <Shield className="w-3.5 h-3.5" />
                                        Super Admin
                                    </span>
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                        usuarioSelecionado.ativo !== false
                                            ? 'bg-green-50 text-green-700 border-green-200'
                                            : 'bg-gray-50 text-gray-500 border-gray-200'
                                    }`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${usuarioSelecionado.ativo !== false ? 'bg-green-500' : 'bg-gray-400'}`} />
                                        {usuarioSelecionado.ativo !== false ? 'Conta Ativa' : 'Conta Inativa'}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 px-4 py-3 rounded-xl">
                                    <Calendar className="w-4 h-4 text-purple-500 shrink-0" />
                                    <div>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Criado em</p>
                                        <p className="font-medium text-gray-800">{formatDate(usuarioSelecionado.created_at)}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 px-4 py-3 rounded-xl">
                                    <Clock className="w-4 h-4 text-purple-500 shrink-0" />
                                    <div>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Perfil</p>
                                        <p className="font-medium text-gray-800">Acesso Total (Sistema & Empresas)</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 flex justify-end">
                                <button
                                    onClick={fecharViewModal}
                                    className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold rounded-xl transition-colors active:scale-95"
                                >
                                    Fechar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 2: FORMULÁRIO (CRIAR / EDITAR) */}
            {formModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm animate-fade-in-backdrop" onClick={fecharFormModal} />
                    
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up-modal">
                        <div className="h-1.5 bg-gradient-to-r from-purple-600 to-indigo-600" />
                        
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">
                                        {editMode ? 'Editar Super Admin' : 'Novo Super Admin'}
                                    </h3>
                                    <p className="text-xs text-gray-400">
                                        {editMode ? 'Atualize as informações do administrador' : 'Cadastre um novo administrador global'}
                                    </p>
                                </div>
                                <button 
                                    type="button" 
                                    onClick={fecharFormModal} 
                                    className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                {/* Nome */}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Nome Completo</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                            <User className="w-4 h-4 text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={e => setData('name', e.target.value)}
                                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 ${
                                                errors.name ? 'border-red-300 bg-red-50/20' : 'border-gray-200'
                                            }`}
                                            placeholder="Ex: João Silva"
                                            required
                                        />
                                    </div>
                                    {errors.name && <p className="text-xs text-red-600 mt-1 font-medium">{errors.name}</p>}
                                </div>

                                {/* E-mail */}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">E-mail de Acesso</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                            <Mail className="w-4 h-4 text-gray-400" />
                                        </div>
                                        <input
                                            type="email"
                                            value={data.email}
                                            onChange={e => setData('email', e.target.value)}
                                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 ${
                                                errors.email ? 'border-red-300 bg-red-50/20' : 'border-gray-200'
                                            }`}
                                            placeholder="Ex: admin@restpro.com"
                                            required
                                        />
                                    </div>
                                    {errors.email && <p className="text-xs text-red-600 mt-1 font-medium">{errors.email}</p>}
                                </div>

                                {/* Senha */}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                                        Senha
                                        {editMode && <span className="text-[10px] text-gray-400 font-normal ml-1"> (Deixe vazio para manter atual)</span>}
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                            <Lock className="w-4 h-4 text-gray-400" />
                                        </div>
                                        <input
                                            type="password"
                                            value={data.password}
                                            onChange={e => setData('password', e.target.value)}
                                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 ${
                                                errors.password ? 'border-red-300 bg-red-50/20' : 'border-gray-200'
                                            }`}
                                            placeholder="Mínimo de 8 caracteres"
                                            required={!editMode}
                                        />
                                    </div>
                                    {errors.password && <p className="text-xs text-red-600 mt-1 font-medium">{errors.password}</p>}
                                </div>

                                {/* Status Ativo/Inativo */}
                                <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-between border border-slate-100 mt-2">
                                    <div>
                                        <span className="text-sm font-semibold text-gray-700 block">Usuário Ativo</span>
                                        <span className="text-[10px] text-gray-400 font-medium">Permite ou bloqueia o login imediato no sistema</span>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={data.ativo}
                                            onChange={e => setData('ativo', e.target.checked)}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                                    </label>
                                </div>
                            </div>

                            {/* Botões */}
                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={fecharFormModal}
                                    disabled={processing}
                                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-white
                                        bg-gradient-to-r from-purple-600 to-indigo-600
                                        hover:from-purple-700 hover:to-indigo-700
                                        active:scale-95
                                        transition-all duration-200
                                        disabled:opacity-60 disabled:cursor-not-allowed
                                        shadow-sm hover:shadow-md"
                                >
                                    {processing ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                            </svg>
                                            Salvando...
                                        </span>
                                    ) : (
                                        editMode ? 'Salvar Alterações' : 'Criar Administrador'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 3: CONFIRMAR EXCLUSÃO */}
            {deleteModalOpen && usuarioSelecionado && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm animate-fade-in-backdrop" onClick={fecharDeleteModal} />

                    {/* Caixa do modal */}
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up-modal">
                        <div className="h-1.5 bg-gradient-to-r from-red-500 to-rose-600" />

                        <div className="p-6">
                            <div className="flex justify-center mb-4">
                                <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
                                    <AlertTriangle className="w-7 h-7 text-red-500 animate-bounce-short" />
                                </div>
                            </div>

                            <h3 className="text-lg font-bold text-gray-900 text-center mb-2">
                                Excluir usuário
                            </h3>
                            <p className="text-sm text-gray-500 text-center mb-1">
                                Tem certeza que deseja excluir o usuário:
                            </p>
                            <p className="text-sm font-bold text-gray-800 text-center mb-1 bg-red-50 py-1.5 rounded-lg max-w-xs mx-auto">
                                {usuarioSelecionado.name}
                            </p>
                            <p className="text-xs text-gray-400 text-center mb-6">
                                {usuarioSelecionado.email}
                            </p>

                            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6">
                                <p className="text-xs text-amber-700 text-center">
                                    ⚠️ Esta ação <strong>não pode ser desfeita</strong>. O usuário perderá imediatamente todo o acesso ao sistema.
                                </p>
                            </div>

                            {/* Botões */}
                            <div className="flex gap-3">
                                <button
                                    onClick={fecharDeleteModal}
                                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={confirmarExclusao}
                                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white
                                        bg-gradient-to-r from-red-500 to-rose-600
                                        hover:from-red-600 hover:to-rose-700
                                        active:scale-95
                                        transition-all duration-200
                                        shadow-sm hover:shadow-md"
                                >
                                    Sim, excluir
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Estilos para animações de modal fluidas */}
            <style>{`
                @keyframes fadeInBackdrop {
                    from { opacity: 0; }
                    to   { opacity: 1; }
                }
                @keyframes slideUpModal {
                    from { opacity: 0; transform: translateY(30px) scale(0.95); }
                    to   { opacity: 1; transform: translateY(0)    scale(1);    }
                }
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(-8px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-backdrop { animation: fadeInBackdrop 0.18s ease-out forwards; }
                .animate-slide-up-modal { animation: slideUpModal 0.22s cubic-bezier(0.34,1.4,0.64,1) forwards; }
                .animate-fade-in { animation: fade-in 0.25s ease-out; }
                @keyframes bounceShort {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-4px); }
                }
                .animate-bounce-short { animation: bounceShort 1.5s infinite ease-in-out; }
            `}</style>
        </SuperAdminLayout>
    );
}
