import { useState } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import { router, useForm } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { 
    Calendar, Clock, Users, Phone, Mail, FileText, 
    Plus, Edit2, Trash2, CheckCircle, XCircle, X, Search 
} from 'lucide-react';

const STATUS_COLORS = {
    pendente: 'bg-yellow-100 text-yellow-800',
    confirmada: 'bg-green-100 text-green-800',
    cancelada: 'bg-red-100 text-red-800',
    concluida: 'bg-gray-100 text-gray-600',
};

const STATUS_LABELS = {
    pendente: 'Pendente',
    confirmada: 'Confirmada',
    cancelada: 'Cancelada',
    concluida: 'Concluída',
};

export default function ReservasIndex({ auth, reservas, mesas, clientes }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingReserva, setEditingReserva] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    
    const { data, setData, post, put, processing, reset } = useForm({
        nome_cliente: '',
        telefone: '',
        email: '',
        cliente_id: '',
        data_hora: '',
        quantidade_pessoas: 2,
        observacoes: '',
        mesa_id: '',
    });

    const filteredReservas = reservas?.filter(reserva => {
        const matchesSearch = reserva.nome_cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
            reserva.telefone.includes(searchTerm);
        const matchesStatus = !filterStatus || reserva.status === filterStatus;
        return matchesSearch && matchesStatus;
    }) || [];

    const openModal = (reserva = null) => {
        if (reserva) {
            const dateStr = reserva.data_hora.replace(' ', 'T');
            const date = new Date(dateStr);
            
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            const localDateString = `${year}-${month}-${day}T${hours}:${minutes}`;
            
            setEditingReserva(reserva);
            setData({
                nome_cliente: reserva.nome_cliente,
                telefone: reserva.telefone,
                email: reserva.email || '',
                cliente_id: reserva.cliente_id || '',
                data_hora: localDateString,
                quantidade_pessoas: reserva.quantidade_pessoas,
                observacoes: reserva.observacoes || '',
                mesa_id: reserva.mesa_id || '',
            });
        } else {
            setEditingReserva(null);
            reset();
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingReserva(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (editingReserva) {
            put(`/reservas/${editingReserva.id}`, {
                onSuccess: closeModal,
            });
        } else {
            post('/reservas', {
                onSuccess: closeModal,
            });
        }
    };

    const handleConfirmar = (reserva) => {
        router.post(`/reservas/${reserva.id}/confirmar`);
    };

    const handleCancelar = (reserva) => {
        router.post(`/reservas/${reserva.id}/cancelar`);
    };

    const handleConcluir = (reserva) => {
        router.post(`/reservas/${reserva.id}/concluir`);
    };

    const confirm = useConfirm();

    const handleDelete = async (reserva) => {
        const ok = await confirm({ title: 'Excluir Reserva', message: 'Deseja realmente excluir esta reserva?', confirmText: 'Excluir', variant: 'danger' });
        if (ok) router.delete(`/reservas/${reserva.id}`);
    };

    const handleClienteChange = (clienteId) => {
        if (clienteId) {
            const cliente = clientes.find(c => c.id === clienteId);
            if (cliente) {
                setData({
                    ...data,
                    cliente_id: clienteId,
                    nome_cliente: cliente.nome,
                    telefone: cliente.telefone || '',
                    email: cliente.email || '',
                });
            }
        } else {
            setData({ ...data, cliente_id: '' });
        }
    };

    const formatarDataHora = (dataHora) => {
        if (!dataHora) return '';
        try {
            const dateStr = dataHora.replace(' ', 'T');
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return dataHora;
            
            const dia = String(date.getDate()).padStart(2, '0');
            const mes = String(date.getMonth() + 1).padStart(2, '0');
            const ano = date.getFullYear();
            const hora = String(date.getHours()).padStart(2, '0');
            const minuto = String(date.getMinutes()).padStart(2, '0');
            
            return `${dia}/${mes}/${ano} às ${hora}:${minuto}`;
        } catch {
            return dataHora;
        }
    };

    return (
        <DashboardLayout user={auth.user}>
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Reservas</h1>
                        <p className="text-gray-500 mt-1">Gerencie as reservas do restaurante</p>
                    </div>
                    <button
                        onClick={() => openModal()}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                    >
                        <Plus className="w-5 h-5" />
                        Nova Reserva
                    </button>
                </div>

                <div className="mb-6 flex gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar por nome ou telefone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                        />
                    </div>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-2 rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    >
                        <option value="">Todos os status</option>
                        <option value="pendente">Pendente</option>
                        <option value="confirmada">Confirmada</option>
                        <option value="cancelada">Cancelada</option>
                        <option value="concluida">Concluída</option>
                    </select>
                </div>

                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data/Hora</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pessoas</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Telefone</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mesa</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredReservas.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-8 text-center text-gray-500">
                                            Nenhuma reserva encontrada
                                        </td>
                                    </tr>
                                ) : (
                                    filteredReservas.map((reserva) => (
                                        <tr key={reserva.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3">
                                                <div>
                                                    <p className="font-medium text-gray-900">
                                                        {reserva.cliente ? (
                                                            <span className="text-indigo-600">{reserva.nome_cliente}</span>
                                                        ) : (
                                                            reserva.nome_cliente
                                                        )}
                                                    </p>
                                                    {reserva.email && (
                                                        <p className="text-sm text-gray-500">{reserva.email}</p>
                                                    )}
                                                    {reserva.cliente && (
                                                        <p className="text-xs text-gray-400 flex items-center gap-1">
                                                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                                                            Cliente cadastrado
                                                        </p>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2 text-gray-700">
                                                    <Calendar className="w-4 h-4 text-gray-400" />
                                                    {formatarDataHora(reserva.data_hora)}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2 text-gray-700">
                                                    <Users className="w-4 h-4 text-gray-400" />
                                                    {reserva.quantidade_pessoas}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-gray-700">{reserva.telefone}</td>
                                            <td className="px-4 py-3">
                                                {reserva.mesa ? (
                                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                                        Mesa {reserva.mesa.numero_mesa}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400 text-sm">Não atribuída</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[reserva.status]}`}>
                                                    {STATUS_LABELS[reserva.status]}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    {reserva.status === 'pendente' && (
                                                        <button
                                                            onClick={() => handleConfirmar(reserva)}
                                                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                                                            title="Confirmar"
                                                        >
                                                            <CheckCircle className="w-5 h-5" />
                                                        </button>
                                                    )}
                                                    {(reserva.status === 'pendente' || reserva.status === 'confirmada') && (
                                                        <>
                                                            <button
                                                                onClick={() => handleConcluir(reserva)}
                                                                className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                                                                title="Concluir"
                                                            >
                                                                <CheckCircle className="w-5 h-5" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleCancelar(reserva)}
                                                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                                                                title="Cancelar"
                                                            >
                                                                <XCircle className="w-5 h-5" />
                                                            </button>
                                                        </>
                                                    )}
                                                    <button
                                                        onClick={() => openModal(reserva)}
                                                        className="p-1 text-gray-600 hover:bg-gray-100 rounded"
                                                        title="Editar"
                                                    >
                                                        <Edit2 className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(reserva)}
                                                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                                                        title="Excluir"
                                                    >
                                                        <Trash2 className="w-5 h-5" />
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
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100 sticky top-0 bg-white">
                            <h2 className="text-lg font-bold text-gray-800">
                                {editingReserva ? 'Editar Reserva' : 'Nova Reserva'}
                            </h2>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 p-1">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-4 space-y-3">
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Cliente
                                    </label>
                                    <select
                                        value={data.cliente_id || ''}
                                        onChange={(e) => handleClienteChange(e.target.value)}
                                        className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200"
                                    >
                                        <option value="">Selecione...</option>
                                        {clientes?.map((cliente) => (
                                            <option key={cliente.id} value={cliente.id}>
                                                {cliente.nome}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Nome do Cliente *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={data.nome_cliente}
                                        onChange={(e) => setData('nome_cliente', e.target.value)}
                                        className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Telefone *
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={data.telefone}
                                        onChange={(e) => setData('telefone', e.target.value)}
                                        className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Pessoas *
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="20"
                                        required
                                        value={data.quantidade_pessoas}
                                        onChange={(e) => setData('quantidade_pessoas', parseInt(e.target.value))}
                                        className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Mesa
                                    </label>
                                    <select
                                        value={data.mesa_id || ''}
                                        onChange={(e) => setData('mesa_id', e.target.value || null)}
                                        className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200"
                                    >
                                        <option value="">Selecione...</option>
                                        {mesas?.map((mesa) => (
                                            <option key={mesa.id} value={mesa.id}>
                                                Mesa {mesa.numero_mesa}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Data e Hora *
                                    </label>
                                    <input
                                        type="datetime-local"
                                        required
                                        value={data.data_hora}
                                        onChange={(e) => setData('data_hora', e.target.value)}
                                        className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Observações
                                </label>
                                <textarea
                                    rows="2"
                                    value={data.observacoes}
                                    onChange={(e) => setData('observacoes', e.target.value)}
                                    className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200"
                                />
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="flex-1 px-3 py-2 text-sm border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 px-3 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                                >
                                    {processing ? 'Salvando...' : (editingReserva ? 'Salvar' : 'Criar Reserva')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
