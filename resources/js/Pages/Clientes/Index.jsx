import { useState } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import { router, useForm } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { 
    Users, Plus, Search, Edit2, Trash2, Phone, Mail, 
    Calendar, X, User
} from 'lucide-react';

export default function ClientesIndex({ auth, clientes }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCliente, setEditingCliente] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    
    const { data, setData, post, put, processing, reset } = useForm({
        nome: '',
        telefone: '',
        email: '',
        data_nascimento: '',
        observacoes: '',
    });

    const filteredClientes = clientes?.filter(cliente => {
        const busca = searchTerm.toLowerCase();
        return cliente.nome.toLowerCase().includes(busca) ||
            cliente.telefone.includes(busca) ||
            (cliente.email && cliente.email.toLowerCase().includes(busca));
    }) || [];

    const openModal = (cliente = null) => {
        if (cliente) {
            setEditingCliente(cliente);
            setData({
                nome: cliente.nome,
                telefone: cliente.telefone,
                email: cliente.email || '',
                data_nascimento: cliente.data_nascimento || '',
                observacoes: cliente.observacoes || '',
            });
        } else {
            setEditingCliente(null);
            reset();
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCliente(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (editingCliente) {
            put(`/clientes/${editingCliente.id}`, {
                onSuccess: closeModal,
            });
        } else {
            post('/clientes', {
                onSuccess: closeModal,
            });
        }
    };

    const confirm = useConfirm();

    const handleDelete = async (cliente) => {
        const confirmed = await confirm({
            title: 'Excluir Cliente',
            message: `Deseja realmente excluir o cliente "${cliente.nome}"?`,
            confirmText: 'Excluir',
            variant: 'danger',
        });
        if (confirmed) {
            router.delete(`/clientes/${cliente.id}`);
        }
    };

    const formatarData = (data) => {
        if (!data) return '';
        const date = new Date(data);
        return date.toLocaleDateString('pt-BR');
    };

    return (
        <DashboardLayout user={auth.user}>
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo-100 rounded-xl">
                            <Users className="w-8 h-8 text-indigo-600" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Clientes</h1>
                            <p className="text-gray-500 mt-1">{clientes?.length || 0} clientes cadastrados</p>
                        </div>
                    </div>
                    <button
                        onClick={() => openModal()}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                    >
                        <Plus className="w-5 h-5" />
                        Novo Cliente
                    </button>
                </div>

                <div className="mb-6">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar por nome, telefone ou email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                        />
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Telefone</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nascimento</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredClientes.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-4 py-12 text-center">
                                            <div className="flex flex-col items-center text-gray-400">
                                                <Users className="w-12 h-12 mb-3" />
                                                <p className="text-lg font-medium">Nenhum cliente encontrado</p>
                                                <p className="text-sm mt-1">Cadastre seu primeiro cliente</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredClientes.map((cliente) => (
                                        <tr key={cliente.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                                                        <User className="w-5 h-5 text-indigo-600" />
                                                    </div>
                                                    <span className="font-medium text-gray-900">{cliente.nome}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Phone className="w-4 h-4 text-gray-400" />
                                                    {cliente.telefone}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                {cliente.email ? (
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Mail className="w-4 h-4 text-gray-400" />
                                                        {cliente.email}
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 text-sm">Não informado</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                {cliente.data_nascimento ? (
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Calendar className="w-4 h-4 text-gray-400" />
                                                        {formatarData(cliente.data_nascimento)}
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 text-sm">Não informado</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => openModal(cliente)}
                                                        className="p-2 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors"
                                                        title="Editar"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(cliente)}
                                                        className="p-2 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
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
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-800">
                                {editingCliente ? 'Editar Cliente' : 'Novo Cliente'}
                            </h2>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nome *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={data.nome}
                                    onChange={(e) => setData('nome', e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                                    placeholder="Nome completo"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Telefone *
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={data.telefone}
                                        onChange={(e) => setData('telefone', e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                                        placeholder="(00) 00000-0000"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Nascimento
                                    </label>
                                    <input
                                        type="date"
                                        value={data.data_nascimento}
                                        onChange={(e) => setData('data_nascimento', e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                                    placeholder="email@exemplo.com"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Observações
                                </label>
                                <textarea
                                    rows="3"
                                    value={data.observacoes}
                                    onChange={(e) => setData('observacoes', e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                                    placeholder="Observações sobre o cliente..."
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="flex-1 px-4 py-3 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50"
                                >
                                    {processing ? 'Salvando...' : (editingCliente ? 'Salvar' : 'Cadastrar')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
