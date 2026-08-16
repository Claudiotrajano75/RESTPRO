import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import {
    Building2,
    Search,
    Plus,
    Edit,
    Trash2,
    Power,
    CheckCircle,
    XCircle,
    X,
} from 'lucide-react';

export default function EmpresasIndex({ auth, empresas, filtros }) {
    const [showModal, setShowModal] = useState(false);
    const [editando, setEditando] = useState(null);
    const [busca, setBusca] = useState(filtros?.busca || '');
    const [formData, setFormData] = useState({
        nome: '',
        slug: '',
        email: '',
        telefone: '',
        cnpj: '',
        endereco: '',
        ativa: true,
        trial_dias: 7,
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (editando) {
            setFormData({
                nome: editando.nome || '',
                slug: editando.slug || '',
                email: editando.email || '',
                telefone: editando.telefone || '',
                cnpj: editando.cnpj || '',
                endereco: editando.endereco || '',
                ativa: editando.ativa ?? true,
                trial_dias: 7,
            });
            setShowModal(true);
        }
    }, [editando]);

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('empresas.index'), { busca });
    };

    const openModal = () => {
        setEditando(null);
        setFormData({
            nome: '',
            slug: '',
            email: '',
            telefone: '',
            cnpj: '',
            endereco: '',
            ativa: true,
            trial_dias: 7,
        });
        setShowModal(true);
    };

    const confirm = useConfirm();

    const handleDelete = async (empresa) => {
        const ok = await confirm({ title: 'Excluir Empresa', message: 'Tem certeza que deseja excluir esta empresa?', confirmText: 'Excluir', variant: 'danger' });
        if (ok) {
            router.delete(route('empresas.destroy', { empresa: empresa.slug }));
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);

        const data = {
            ...formData,
            trial_dias: formData.trial_dias || null,
        };

        if (editando) {
            await router.patch(route('empresas.update', editando.slug), data);
        } else {
            await router.post(route('empresas.store'), data);
        }

        setSaving(false);
        setShowModal(false);
        setEditando(null);
    };

    return (
        <SuperAdminLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800">Empresas</h2>
                        <p className="text-sm text-gray-500">Gerencie os tenants da plataforma</p>
                    </div>
                    <button
                        onClick={openModal}
                        className="flex items-center gap-2 bg-cobalt-600 text-white px-4 py-2 rounded-lg hover:bg-cobalt-700 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Nova Empresa
                    </button>
                </div>
            }
        >
            <Head title="Empresas - Admin" />

            {/* Filtros */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
                <form onSubmit={handleSearch} className="flex gap-3">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                            placeholder="Buscar por nome, email ou CNPJ..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-cobalt-500 focus:border-transparent"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                        Buscar
                    </button>
                </form>
            </div>

            {/* Tabela */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Empresa</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Status</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Plano</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Usuários</th>
                            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Criada em</th>
                            <th className="text-right text-xs font-semibold text-gray-500 uppercase px-6 py-3">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {empresas.data.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="text-center py-8 text-gray-400">
                                    Nenhuma empresa encontrada.
                                </td>
                            </tr>
                        ) : (
                            empresas.data.map((empresa) => (
                                <tr key={empresa.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-cobalt-100 rounded-lg flex items-center justify-center">
                                                <Building2 className="w-5 h-5 text-cobalt-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-800">{empresa.nome}</p>
                                                <p className="text-xs text-gray-400">{empresa.email || empresa.slug}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${
                                            empresa.ativa
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-red-100 text-red-700'
                                        }`}>
                                            {empresa.ativa ? (
                                                <><CheckCircle className="w-3 h-3" /> Ativa</>
                                            ) : (
                                                <><XCircle className="w-3 h-3" /> Inativa</>
                                            )}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm text-gray-600">
                                            {empresa.assinatura?.plano?.nome || 'Sem plano'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm text-gray-600">
                                            {empresa.usuarios?.length || 0} usuários
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm text-gray-500">
                                            {new Date(empresa.created_at).toLocaleDateString('pt-BR')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link
                                                href={route('empresas.toggle-status', empresa.slug)}
                                                method="post"
                                                as="button"
                                                className="p-2 text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                                                title="Alterar status"
                                            >
                                                <Power className="w-4 h-4" />
                                            </Link>
                                            <button
                                                onClick={() => {
                                                    setEditando(empresa);
                                                    setShowModal(true);
                                                }}
                                                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="Editar"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(empresa)}
                                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Excluir"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm my-4">
                        <div className="bg-gradient-to-r from-cobalt-600 to-cobalt-700 p-4 text-white rounded-t-2xl">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold">
                                    {editando ? 'Editar Empresa' : 'Nova Empresa'}
                                </h3>
                                <button
                                    onClick={() => {
                                        setShowModal(false);
                                        setEditando(null);
                                    }}
                                    className="p-1 hover:bg-white/20 rounded-full transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="text-cobalt-100 text-sm mt-1">
                                {editando ? 'Atualize os dados da empresa' : 'Adicione uma nova empresa ao sistema'}
                            </p>
                        </div>

                        <form onSubmit={handleSave} className="p-4 space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nome da Empresa *
                                </label>
                                <input
                                    type="text"
                                    value={formData.nome}
                                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-cobalt-500 focus:border-transparent"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Slug (URL)
                                </label>
                                <input
                                    type="text"
                                    value={formData.slug}
                                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                    placeholder="nome-da-empresa"
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-cobalt-500 focus:border-transparent"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-cobalt-500 focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Telefone
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.telefone}
                                        onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-cobalt-500 focus:border-transparent"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    CNPJ
                                </label>
                                <input
                                    type="text"
                                    value={formData.cnpj}
                                    onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-cobalt-500 focus:border-transparent"
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="ativa"
                                    checked={formData.ativa}
                                    onChange={(e) => setFormData({ ...formData, ativa: e.target.checked })}
                                    className="w-4 h-4 text-cobalt-600 rounded focus:ring-cobalt-500"
                                />
                                <label htmlFor="ativa" className="text-sm text-gray-700">
                                    Empresa ativa
                                </label>
                            </div>

                            {!editando && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Dias de Trial
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="30"
                                        value={formData.trial_dias}
                                        onChange={(e) => setFormData({ ...formData, trial_dias: parseInt(e.target.value) })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-cobalt-500 focus:border-transparent"
                                    />
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        setEditando(null);
                                    }}
                                    className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 px-4 py-2 bg-cobalt-600 text-white rounded-lg hover:bg-cobalt-700 transition-colors disabled:opacity-50"
                                >
                                    {saving ? 'Salvando...' : (editando ? 'Atualizar' : 'Criar')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </SuperAdminLayout>
    );
}
