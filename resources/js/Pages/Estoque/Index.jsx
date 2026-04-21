import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { 
    Package, Plus, Edit2, Trash2, ArrowUpCircle, ArrowDownCircle,
    Search, AlertTriangle, TrendingDown, ChefHat, Scale, History
} from 'lucide-react';

const UNIDADES = ['kg', 'g', 'L', 'ml', 'un', 'dz', 'lata', 'garrafa', 'pacote'];

export default function EstoqueIndex({ auth, itens, produtos }) {
    const [activeTab, setActiveTab] = useState('ingredientes');
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [isEntradaModal, setIsEntradaModal] = useState(false);
    const [isSaidaModal, setIsSaidaModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [formData, setFormData] = useState({
        nome: '',
        unidade_medida: 'kg',
        quantidade_atual: 0,
        quantidade_minima: 0,
        custo_unitario: 0,
    });
    const [movimentacaoData, setMovimentacaoData] = useState({
        quantidade: 0,
        motivo: '',
    });

    const itensFiltrados = itens?.filter(item => 
        item.nome.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    const itensBaixoEstoque = itensFiltrados.filter(item => 
        Number(item.quantidade_atual) <= Number(item.quantidade_minima)
    );

    const resetForm = () => {
        setFormData({
            nome: '',
            unidade_medida: 'kg',
            quantidade_atual: 0,
            quantidade_minima: 0,
            custo_unitario: 0,
        });
        setEditingItem(null);
    };

    const openEditModal = (item) => {
        setEditingItem(item);
        setFormData({
            nome: item.nome,
            unidade_medida: item.unidade_medida,
            quantidade_atual: item.quantidade_atual,
            quantidade_minima: item.quantidade_minima,
            custo_unitario: item.custo_unitario || 0,
        });
        setIsModalOpen(true);
    };

    const openEntradaModal = (item) => {
        setSelectedItem(item);
        setMovimentacaoData({ quantidade: 0, motivo: '' });
        setIsEntradaModal(true);
    };

    const openSaidaModal = (item) => {
        setSelectedItem(item);
        setMovimentacaoData({ quantidade: 0, motivo: '' });
        setIsSaidaModal(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            router.put(route('estoque.itens.update', editingItem.id), formData, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    resetForm();
                }
            });
        } else {
            router.post(route('estoque.itens.store'), formData, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    resetForm();
                }
            });
        }
    };

    const handleDelete = (item) => {
        if (confirm(`Tem certeza que deseja excluir "${item.nome}"?`)) {
            router.delete(route('estoque.itens.destroy', item.id));
        }
    };

    const handleEntrada = (e) => {
        e.preventDefault();
        router.post(route('estoque.itens.entrada', selectedItem.id), movimentacaoData, {
            onSuccess: () => {
                setIsEntradaModal(false);
                setSelectedItem(null);
            }
        });
    };

    const handleSaida = (e) => {
        e.preventDefault();
        if (movimentacaoData.quantidade > selectedItem.quantidade_atual) {
            alert('Quantidade maior que o estoque disponível!');
            return;
        }
        router.post(route('estoque.itens.saida', selectedItem.id), movimentacaoData, {
            onSuccess: () => {
                setIsSaidaModal(false);
                setSelectedItem(null);
            }
        });
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">Controle de Estoque</h2>
                    <button
                        onClick={() => { resetForm(); setIsModalOpen(true); }}
                        className="bg-cobalt-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-cobalt-600 transition-colors flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> Novo Ingrediente
                    </button>
                </div>
            }
        >
            <Head title="Estoque" />

            <div className="mb-6 bg-gradient-to-r from-cobalt-600 to-cobalt-700 rounded-xl p-6 text-white shadow-lg">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-3 rounded-xl">
                            <Package className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-cobalt-200 text-sm">Total de Itens</p>
                            <p className="text-2xl font-bold">{itens?.length || 0}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-3 rounded-xl">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-cobalt-200 text-sm">Estoque Baixo</p>
                            <p className="text-2xl font-bold">{itensBaixoEstoque.length}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-3 rounded-xl">
                            <TrendingDown className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-cobalt-200 text-sm">Valor em Estoque</p>
                            <p className="text-2xl font-bold">
                                R$ {itens?.reduce((acc, i) => acc + (Number(i.quantidade_atual) * Number(i.custo_unitario || 0)), 0).toFixed(2).replace('.', ',')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                <div className="flex border-b border-gray-100">
                    <button
                        onClick={() => setActiveTab('ingredientes')}
                        className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                            activeTab === 'ingredientes' 
                                ? 'text-cobalt-600 border-b-2 border-cobalt-600 bg-cobalt-50/50' 
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Package className="w-4 h-4" />
                            Ingredientes
                        </div>
                    </button>
                    <button
                        onClick={() => setActiveTab('ficha')}
                        className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                            activeTab === 'ficha' 
                                ? 'text-cobalt-600 border-b-2 border-cobalt-600 bg-cobalt-50/50' 
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <ChefHat className="w-4 h-4" />
                            Ficha Técnica
                        </div>
                    </button>
                    <button
                        onClick={() => router.visit(route('movimentacoes.index'))}
                        className="flex-1 px-6 py-4 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <div className="flex items-center justify-center gap-2">
                            <History className="w-4 h-4" />
                            Movimentações
                        </div>
                    </button>
                </div>

                <div className="p-4 border-b border-gray-100">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar ingrediente..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 rounded-lg border-gray-200 focus:border-cobalt-500 focus:ring-cobalt-500 text-sm"
                        />
                    </div>
                </div>

                {activeTab === 'ingredientes' && (
                    <div className="overflow-x-auto">
                        {itensFiltrados.length > 0 ? (
                            <table className="w-full text-left text-sm whitespace-nowrap">
                                <thead className="bg-gray-50 uppercase text-gray-500 text-xs font-semibold tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4">Ingrediente</th>
                                        <th className="px-6 py-4 text-right">Qtd. Atual</th>
                                        <th className="px-6 py-4 text-center">Unidade</th>
                                        <th className="px-6 py-4 text-right">Mínimo</th>
                                        <th className="px-6 py-4 text-right">Custo Unit.</th>
                                        <th className="px-6 py-4 text-center">Status</th>
                                        <th className="px-6 py-4 text-center">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {itensFiltrados.map((item) => {
                                        const isLow = Number(item.quantidade_atual) <= Number(item.quantidade_minima);
                                        return (
                                            <tr key={item.id} className={`transition-colors ${isLow ? 'bg-red-50 hover:bg-red-100' : 'hover:bg-gray-50'}`}>
                                                <td className={`px-6 py-4 font-medium ${isLow ? 'text-red-800' : 'text-gray-900'}`}>
                                                    {isLow && <AlertTriangle className="w-4 h-4 inline mr-2 text-red-500" />}
                                                    {item.nome}
                                                </td>
                                                <td className={`px-6 py-4 text-right font-bold ${isLow ? 'text-red-600 text-lg' : 'text-gray-700'}`}>
                                                    {Number(item.quantidade_atual).toFixed(3)}
                                                </td>
                                                <td className="px-6 py-4 text-center text-gray-500">{item.unidade_medida}</td>
                                                <td className="px-6 py-4 text-right text-gray-500">{Number(item.quantidade_minima).toFixed(3)}</td>
                                                <td className="px-6 py-4 text-right text-emerald-600">
                                                    R$ {Number(item.custo_unitario || 0).toFixed(2).replace('.', ',')}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    {isLow ? (
                                                        <span className="inline-flex items-center gap-1 py-1 px-2.5 rounded-full text-xs font-bold bg-red-500 text-white animate-pulse">
                                                            <AlertTriangle className="w-3.5 h-3.5" /> REPOR
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 py-1 px-2.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                                            OK
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <button
                                                            onClick={() => openEntradaModal(item)}
                                                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                                            title="Entrada"
                                                        >
                                                            <ArrowUpCircle className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => openSaidaModal(item)}
                                                            className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                                                            title="Saída"
                                                        >
                                                            <ArrowDownCircle className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => openEditModal(item)}
                                                            className="p-2 text-cobalt-600 hover:bg-cobalt-50 rounded-lg transition-colors"
                                                            title="Editar"
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(item)}
                                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                            title="Excluir"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                    <Package className="w-8 h-8 text-gray-300" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-1">
                                    {searchTerm ? 'Nenhum resultado encontrado' : 'Nenhum ingrediente cadastrado'}
                                </h3>
                                <p className="text-gray-500 max-w-sm mb-6 text-sm">
                                    {searchTerm ? 'Tente buscar por outro termo.' : 'Comece adicionando novos ingredientes para controlar seu estoque.'}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'ficha' && (
                    <div className="p-6">
                        <FichaTecnicaTab produtos={produtos} ingredientes={itens} />
                    </div>
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-900">
                                {editingItem ? 'Editar Ingrediente' : 'Novo Ingrediente'}
                            </h3>
                            <button onClick={() => { setIsModalOpen(false); resetForm(); }} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.nome}
                                    onChange={(e) => setFormData({...formData, nome: e.target.value})}
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                    placeholder="Ex: Arroz Branco"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Unidade</label>
                                    <select
                                        value={formData.unidade_medida}
                                        onChange={(e) => setFormData({...formData, unidade_medida: e.target.value})}
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                    >
                                        {UNIDADES.map(u => (
                                            <option key={u} value={u}>{u}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Qtd. Inicial</label>
                                    <input
                                        type="number"
                                        step="0.001"
                                        min="0"
                                        value={formData.quantidade_atual}
                                        onChange={(e) => setFormData({...formData, quantidade_atual: e.target.value})}
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Estoque Mínimo</label>
                                    <input
                                        type="number"
                                        step="0.001"
                                        min="0"
                                        value={formData.quantidade_minima}
                                        onChange={(e) => setFormData({...formData, quantidade_minima: e.target.value})}
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Custo Unit. (R$)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formData.custo_unitario}
                                        onChange={(e) => setFormData({...formData, custo_unitario: e.target.value})}
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                    />
                                </div>
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => { setIsModalOpen(false); resetForm(); }}
                                    className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-cobalt-600 text-white font-medium hover:bg-cobalt-700 rounded-lg transition-colors"
                                >
                                    {editingItem ? 'Salvar Alterações' : 'Adicionar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isEntradaModal && selectedItem && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-green-50">
                            <div className="flex items-center gap-3">
                                <div className="bg-green-100 p-2 rounded-xl">
                                    <ArrowUpCircle className="w-5 h-5 text-green-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Entrada de Estoque</h3>
                                    <p className="text-sm text-gray-500">{selectedItem.nome}</p>
                                </div>
                            </div>
                            <button onClick={() => setIsEntradaModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                        </div>
                        <form onSubmit={handleEntrada} className="p-6 space-y-4">
                            <div className="bg-gray-50 rounded-xl p-4 mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Estoque Atual:</span>
                                    <span className="font-bold">{Number(selectedItem.quantidade_atual).toFixed(3)} {selectedItem.unidade_medida}</span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade a Adicionar</label>
                                <input
                                    type="number"
                                    step="0.001"
                                    min="0.001"
                                    required
                                    value={movimentacaoData.quantidade}
                                    onChange={(e) => setMovimentacaoData({...movimentacaoData, quantidade: e.target.value})}
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Motivo (opcional)</label>
                                <input
                                    type="text"
                                    value={movimentacaoData.motivo}
                                    onChange={(e) => setMovimentacaoData({...movimentacaoData, motivo: e.target.value})}
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                    placeholder="Ex: Compra de fornecedores"
                                />
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsEntradaModal(false)}
                                    className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-green-600 text-white font-medium hover:bg-green-700 rounded-lg transition-colors"
                                >
                                    Confirmar Entrada
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isSaidaModal && selectedItem && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-orange-50">
                            <div className="flex items-center gap-3">
                                <div className="bg-orange-100 p-2 rounded-xl">
                                    <ArrowDownCircle className="w-5 h-5 text-orange-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Baixa de Estoque</h3>
                                    <p className="text-sm text-gray-500">{selectedItem.nome}</p>
                                </div>
                            </div>
                            <button onClick={() => setIsSaidaModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                        </div>
                        <form onSubmit={handleSaida} className="p-6 space-y-4">
                            <div className="bg-gray-50 rounded-xl p-4 mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Estoque Atual:</span>
                                    <span className="font-bold">{Number(selectedItem.quantidade_atual).toFixed(3)} {selectedItem.unidade_medida}</span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade a Baixar</label>
                                <input
                                    type="number"
                                    step="0.001"
                                    min="0.001"
                                    max={selectedItem.quantidade_atual}
                                    required
                                    value={movimentacaoData.quantidade}
                                    onChange={(e) => setMovimentacaoData({...movimentacaoData, quantidade: e.target.value})}
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Motivo (opcional)</label>
                                <input
                                    type="text"
                                    value={movimentacaoData.motivo}
                                    onChange={(e) => setMovimentacaoData({...movimentacaoData, motivo: e.target.value})}
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                    placeholder="Ex: Venda, Perda, Quebra"
                                />
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsSaidaModal(false)}
                                    className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-orange-600 text-white font-medium hover:bg-orange-700 rounded-lg transition-colors"
                                >
                                    Confirmar Baixa
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}

function FichaTecnicaTab({ produtos, ingredientes }) {
    const [selectedProduct, setSelectedProduct] = useState(produtos?.[0]?.id || null);
    const [isAddModal, setIsAddModal] = useState(false);
    const [newIngredient, setNewIngredient] = useState({ ingrediente_id: '', quantidade: 1 });

    const product = produtos?.find(p => p.id === selectedProduct);

    const handleAddIngredient = (e) => {
        e.preventDefault();
        router.post(route('ficha.tecnica.store'), {
            produto_id: selectedProduct,
            ingrediente_id: newIngredient.ingrediente_id,
            quantidade: newIngredient.quantidade,
        }, {
            onSuccess: () => {
                setIsAddModal(false);
                setNewIngredient({ ingrediente_id: '', quantidade: 1 });
            }
        });
    };

    const handleRemoveIngredient = (ficha) => {
        if (confirm('Remover este ingrediente da ficha técnica?')) {
            router.delete(route('ficha.tecnica.destroy', ficha.id));
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Selecione um Produto</label>
                    <select
                        value={selectedProduct || ''}
                        onChange={(e) => setSelectedProduct(e.target.value)}
                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                    >
                        <option value="">Selecione...</option>
                        {produtos?.map(p => (
                            <option key={p.id} value={p.id}>{p.nome} - R$ {Number(p.preco).toFixed(2).replace('.', ',')}</option>
                        ))}
                    </select>
                </div>
                <button
                    onClick={() => setIsAddModal(true)}
                    disabled={!selectedProduct}
                    className="mt-6 px-4 py-2 bg-cobalt-600 text-white font-medium rounded-lg hover:bg-cobalt-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    Adicionar
                </button>
            </div>

            {selectedProduct && product && (
                <div className="bg-gradient-to-r from-cobalt-50 to-cobalt-100/50 rounded-xl p-6 border border-cobalt-100">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">{product.nome}</h3>
                            <p className="text-cobalt-600 font-semibold">Preço de Venda: R$ {Number(product.preco).toFixed(2).replace('.', ',')}</p>
                        </div>
                    </div>
                </div>
            )}

            {isAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-900">Adicionar Ingrediente</h3>
                            <button onClick={() => setIsAddModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                        </div>
                        <form onSubmit={handleAddIngredient} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Ingrediente</label>
                                <select
                                    required
                                    value={newIngredient.ingrediente_id}
                                    onChange={(e) => setNewIngredient({...newIngredient, ingrediente_id: e.target.value})}
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                >
                                    <option value="">Selecione...</option>
                                    {ingredientes?.map(i => (
                                        <option key={i.id} value={i.id}>{i.nome} ({i.unidade_medida})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade por Porção</label>
                                <input
                                    type="number"
                                    step="0.001"
                                    min="0.001"
                                    required
                                    value={newIngredient.quantidade}
                                    onChange={(e) => setNewIngredient({...newIngredient, quantidade: e.target.value})}
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                />
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModal(false)}
                                    className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-cobalt-600 text-white font-medium hover:bg-cobalt-700 rounded-lg transition-colors"
                                >
                                    Adicionar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
