import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import { Settings, Plus, Edit2, Trash2, X, Printer, Check, Circle, AlertCircle } from 'lucide-react';

const CORES_PREENCHIDAS = [
    '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', 
    '#EC4899', '#6366F1', '#14B8A6', '#F97316', '#6B7280'
];

export default function SetoresIndex({ auth, setores }) {
    const { errors, flash } = usePage().props;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSetor, setEditingSetor] = useState(null);
    const [toast, setToast] = useState(null);
    const [formData, setFormData] = useState({
        nome: '',
        cor: '#3B82F6',
        icone: 'printer',
        ordem: 0,
        ativo: true,
    });

    // Toast de sucesso/erro vindo do backend (flash)
    useEffect(() => {
        if (flash?.success) {
            setToast({ type: 'success', text: flash.success });
            setTimeout(() => setToast(null), 3500);
        } else if (flash?.error) {
            setToast({ type: 'error', text: flash.error });
            setTimeout(() => setToast(null), 5000);
        }
    }, [flash]);

    const openModal = (setor = null) => {
        if (setor) {
            setEditingSetor(setor);
            setFormData({
                nome: setor.nome,
                cor: setor.cor,
                icone: setor.icone || 'printer',
                ordem: setor.ordem || 0,
                ativo: setor.ativo ?? true,
            });
        } else {
            setEditingSetor(null);
            setFormData({
                nome: '',
                cor: '#3B82F6',
                icone: 'printer',
                ordem: setores?.length || 0,
                ativo: true,
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (editingSetor) {
            router.put(route('cadastros.setores.update', editingSetor.id), formData, {
                onSuccess: () => setIsModalOpen(false)
            });
        } else {
            router.post(route('cadastros.setores.store'), formData, {
                onSuccess: () => setIsModalOpen(false)
            });
        }
    };

    const confirm = useConfirm();

    const handleDelete = async (setor) => {
        const ok = await confirm({ title: 'Excluir Setor', message: `Excluir setor "${setor.nome}"?`, confirmText: 'Excluir', variant: 'danger' });
        if (ok) router.delete(route('cadastros.setores.destroy', setor.id));
    };

    const handleToggleAtivo = (setor) => {
        router.put(route('cadastros.setores.update', setor.id), {
            ...setor,
            ativo: !setor.ativo,
        });
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-100 p-2 rounded-xl">
                            <Printer className="w-6 h-6 text-indigo-600" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">Setores / Impressoras</h2>
                            <p className="text-sm text-gray-500">{setores?.length || 0} setores configurados</p>
                        </div>
                    </div>
                    <button
                        onClick={() => openModal()}
                        className="bg-indigo-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-indigo-600 transition-colors flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> Novo Setor
                    </button>
                </div>
            }
        >
            <Head title="Setores - Cadastros" />

            {/* Toast de feedback (sucesso/erro do backend) */}
            {toast && (
                <div className={`fixed top-4 right-4 z-[200] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 max-w-sm animate-in slide-in-from-right ${
                    toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                }`}>
                    {toast.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    <span className="text-sm font-medium flex-1">{toast.text}</span>
                    <button onClick={() => setToast(null)} className="hover:bg-white/20 rounded p-1">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            <div className="space-y-6">
                <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl p-6 text-white shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="bg-white/20 p-3 rounded-xl">
                            <Settings className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">Configuração de Impressão</h3>
                            <p className="text-indigo-100 text-sm">
                                Gerencie os setores onde cada produto será impresso (Cozinha, Bar, Pizzaria, etc.)
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="text-left px-6 py-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Setor</th>
                                    <th className="text-left px-6 py-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Cor</th>
                                    <th className="text-center px-6 py-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Produtos</th>
                                    <th className="text-center px-6 py-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="text-right px-6 py-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {setores?.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                                            <Printer className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                            <p className="text-lg font-medium">Nenhum setor cadastrado</p>
                                            <p className="text-sm mt-1">Clique em "Novo Setor" para adicionar</p>
                                        </td>
                                    </tr>
                                ) : (
                                    setores?.map((setor) => (
                                        <tr key={setor.id} className={`hover:bg-gray-50 transition-colors ${!setor.ativo ? 'opacity-60' : ''}`}>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div 
                                                        className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                                                        style={{ backgroundColor: setor.cor }}
                                                    >
                                                        {setor.nome.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h3 className="font-semibold text-gray-900">{setor.nome}</h3>
                                                        <p className="text-xs text-gray-500">Ordem: {setor.ordem}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div 
                                                        className="w-6 h-6 rounded-full border-2"
                                                        style={{ borderColor: setor.cor, backgroundColor: setor.cor }}
                                                    />
                                                    <span className="text-sm text-gray-600 font-mono">{setor.cor}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                                                    - produtos
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <button
                                                    onClick={() => handleToggleAtivo(setor)}
                                                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                                                        setor.ativo 
                                                            ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                                                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                                    }`}
                                                >
                                                    {setor.ativo ? (
                                                        <>
                                                            <Check className="w-4 h-4" /> Ativo
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Circle className="w-4 h-4" /> Inativo
                                                        </>
                                                    )}
                                                </button>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => openModal(setor)}
                                                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                        title="Editar"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(setor)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 p-6 text-white">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold">
                                    {editingSetor ? 'Editar Setor' : 'Novo Setor'}
                                </h3>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Setor</label>
                                <input
                                    type="text"
                                    value={formData.nome}
                                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                                    placeholder="Ex: Cozinha, Bar, Pizzaria"
                                    required
                                    className={`w-full border rounded-lg shadow-sm focus:ring-indigo-500 px-3 py-2 ${errors?.nome ? 'border-red-400 focus:border-red-500' : 'border-gray-300 focus:border-indigo-500'}`}
                                />
                                {errors?.nome && (
                                    <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                                        <AlertCircle className="w-3 h-3" /> {errors.nome}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Cor</label>
                                <div className="flex flex-wrap gap-2">
                                    {CORES_PREENCHIDAS.map(cor => (
                                        <button
                                            key={cor}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, cor })}
                                            className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${
                                                formData.cor === cor ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''
                                            }`}
                                            style={{ backgroundColor: cor }}
                                        />
                                    ))}
                                </div>
                                <input
                                    type="text"
                                    value={formData.cor}
                                    onChange={(e) => setFormData({ ...formData, cor: e.target.value })}
                                    placeholder="#000000"
                                    className="w-full mt-2 border border-gray-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Ordem de Exibição</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={formData.ordem}
                                    onChange={(e) => setFormData({ ...formData, ordem: parseInt(e.target.value) || 0 })}
                                    className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="ativo"
                                    checked={formData.ativo}
                                    onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
                                    className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                />
                                <label htmlFor="ativo" className="text-sm text-gray-700">
                                    Setor ativo (será exibido na impressão)
                                </label>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-indigo-500 text-white font-medium rounded-lg hover:bg-indigo-600 transition-colors"
                                >
                                    {editingSetor ? 'Salvar' : 'Criar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
