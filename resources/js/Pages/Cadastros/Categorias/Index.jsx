import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import { Plus, Edit2, Trash2, Palette, Tag, Layers, FolderOpen, AlertCircle, Check, X } from 'lucide-react';

const CORES_PALETTE = [
    '#EF4444', '#F97316', '#F59E0B', '#84CC16', '#22C55E',
    '#14B8A6', '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6',
    '#A855F7', '#D946EF', '#EC4899', '#F43F5E', '#6B7280'
];

const CATEGORIA_ICONS = {
    'Pizzas': '🍕',
    'Bebidas': '🍹',
    'Massas': '🍝',
    'Sobremesas': '🍰',
    'Entradas': '🥗',
    'Lanches': '🍔',
};

export default function CategoriasIndex({ auth, categorias }) {
    const { errors, flash } = usePage().props;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCategoria, setSelectedCategoria] = useState(null);
    const [formData, setFormData] = useState({ nome: '', cor: '#6B7280' });
    const [toast, setToast] = useState(null);

    // Toast de sucesso/erro do backend
    useEffect(() => {
        if (flash?.success) {
            setToast({ type: 'success', text: flash.success });
            setTimeout(() => setToast(null), 3500);
        } else if (flash?.error) {
            setToast({ type: 'error', text: flash.error });
            setTimeout(() => setToast(null), 5000);
        }
    }, [flash]);

    const openModal = (categoria = null) => {
        if (categoria) {
            setFormData({ nome: categoria.nome, cor: categoria.cor || '#6B7280' });
            setSelectedCategoria(categoria);
        } else {
            setFormData({ nome: '', cor: '#6B7280' });
            setSelectedCategoria(null);
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (selectedCategoria) {
            router.put(route('cadastros.categorias.update', selectedCategoria.id), formData, {
                onSuccess: () => setIsModalOpen(false)
            });
        } else {
            router.post(route('cadastros.categorias.store'), formData, {
                onSuccess: () => setIsModalOpen(false)
            });
        }
    };

    const confirm = useConfirm();

    const handleDelete = async (categoria) => {
        const confirmed = await confirm({
            title: 'Excluir Categoria',
            message: `Excluir categoria "${categoria.nome}"?`,
            confirmText: 'Excluir',
            variant: 'danger',
        });
        if (confirmed) {
            router.delete(route('cadastros.categorias.destroy', categoria.id));
        }
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-emerald-100 p-2 rounded-xl">
                            <Layers className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">Categorias</h2>
                            <p className="text-sm text-gray-500">{categorias?.length || 0} categorias cadastradas</p>
                        </div>
                    </div>
                    <button
                        onClick={() => openModal()}
                        className="bg-cobalt-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-cobalt-600 transition-colors flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> Nova Categoria
                    </button>
                </div>
            }
        >
            <Head title="Categorias - Cadastros" />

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

            <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl p-6 text-white shadow-sm mb-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="bg-white/20 p-3 rounded-xl">
                            <FolderOpen className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">Organize seu Cardápio</h3>
                            <p className="text-emerald-100 text-sm">Crie categorias para agrupar seus produtos</p>
                        </div>
                    </div>
                    <div className="text-center">
                        <p className="text-3xl font-bold">{categorias?.length || 0}</p>
                        <p className="text-xs text-emerald-100">Categorias</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center gap-3 text-gray-600">
                        <Tag className="w-5 h-5" />
                        <span className="text-sm">Gerencie as categorias para organizar seus produtos no cardápio</span>
                    </div>
                </div>

                {categorias && categorias.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-6">
                        {categorias.map((categoria) => (
                            <div
                                key={categoria.id}
                                className="flex items-center justify-between p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-sm"
                                        style={{ backgroundColor: categoria.cor || '#6B7280' }}
                                    >
                                        {CATEGORIA_ICONS[categoria.nome] || '📂'}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800">{categoria.nome}</h3>
                                        <p className="text-xs text-gray-500">
                                            {categoria.itens_count || 0} produtos
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => openModal(categoria)}
                                        className="p-2 text-gray-400 hover:text-cobalt-500 hover:bg-cobalt-50 rounded-lg transition-colors"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(categoria)}
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <Tag className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma categoria cadastrada</h3>
                        <p className="text-gray-500 mb-6">Cadastre categorias para organizar seus produtos</p>
                        <button
                            onClick={() => openModal()}
                            className="bg-cobalt-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-cobalt-600 transition-colors"
                        >
                            Criar Primeira Categoria
                        </button>
                    </div>
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-900">
                                {selectedCategoria ? 'Editar Categoria' : 'Nova Categoria'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Categoria</label>
                                    <input
                                        type="text"
                                        value={formData.nome}
                                        onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                                        placeholder="Ex: Pizzas, Bebidas, Sobremesas"
                                        required
                                        className={`w-full border rounded-lg shadow-sm focus:ring-cobalt-500 px-3 py-2 ${errors?.nome ? 'border-red-400 focus:border-red-500' : 'border-gray-300 focus:border-cobalt-500'}`}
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
                                        {CORES_PALETTE.map((cor) => (
                                            <button
                                                key={cor}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, cor })}
                                                className={`w-8 h-8 rounded-lg transition-transform ${formData.cor === cor ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-105'}`}
                                                style={{ backgroundColor: cor }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="px-6 py-4 bg-gray-50 flex justify-end gap-3 rounded-b-xl border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-cobalt-600 text-white font-medium hover:bg-cobalt-700 rounded-lg transition-colors"
                                >
                                    {selectedCategoria ? 'Atualizar' : 'Criar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
