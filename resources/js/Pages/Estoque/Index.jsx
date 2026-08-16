import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import { 
    Package, Plus, Edit2, Trash2, ArrowUpCircle, ArrowDownCircle,
    Search, AlertTriangle, TrendingDown, ChefHat, Scale, History,
    Wine, Beer, Coffee, GlassWater, Grid3X3, List, Filter
} from 'lucide-react';

const UNIDADES = ['kg', 'g', 'L', 'ml', 'un', 'dz', 'lata', 'garrafa', 'pacote', 'caixa', 'fardo', 'dose'];

const TIPOS = {
    insumo:          { label: 'Insumo', icon: Package, color: 'blue' },
    bebida:          { label: 'Bebida', icon: Wine, color: 'purple' },
    produto_acabado: { label: 'Prod. Acabado', icon: Package, color: 'emerald' },
    outros:          { label: 'Outros', icon: Package, color: 'gray' },
};

function getTipoBadge(tipo) {
    const config = TIPOS[tipo] || TIPOS.outros;
    const colors = {
        blue:    'bg-blue-100 text-blue-700',
        purple:  'bg-purple-100 text-purple-700',
        emerald: 'bg-emerald-100 text-emerald-700',
        gray:    'bg-gray-100 text-gray-700',
    };
    return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${colors[config.color]}`}>
            {config.label}
        </span>
    );
}

const CATEGORIAS_BEBIDA = [
    'Refrigerantes', 'Cervejas', 'Sucos', 'Águas',
    'Vinhos', 'Destilados', 'Drinks', 'Energéticos', 'Outras Bebidas',
];

export default function EstoqueIndex({ auth, itens, produtos, filtroTipo, categoriasDisponiveis }) {
    const [activeTab, setActiveTab] = useState(filtroTipo || 'todos');
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [isEntradaModal, setIsEntradaModal] = useState(false);
    const [isSaidaModal, setIsSaidaModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [filterCategoria, setFilterCategoria] = useState('todas');
    const [showGrid, setShowGrid] = useState(true);
    const [formData, setFormData] = useState({
        nome: '',
        tipo: 'insumo',
        categoria: '',
        unidade_medida: 'un',
        quantidade_atual: 0,
        quantidade_minima: 0,
        custo_unitario: 0,
    });
    const [movimentacaoData, setMovimentacaoData] = useState({
        quantidade: 0,
        motivo: '',
    });

    // Trocar unidade e categoria padrão conforme o tipo
    useEffect(() => {
        if (!editingItem) {
            const unidadesPorTipo = {
                insumo: 'kg',
                bebida: 'un',
                produto_acabado: 'un',
                outros: 'un',
            };
            setFormData(prev => ({
                ...prev,
                unidade_medida: unidadesPorTipo[prev.tipo] || 'un',
            }));
        }
    }, [formData.tipo, editingItem]);

    // Filtra por tipo (aba)
    const itensPorTipo = activeTab === 'todos'
        ? itens
        : (itens?.filter(item => item.tipo === activeTab) || []);

    // Aplica busca textual
    const itensBuscados = itensPorTipo.filter(item =>
        item.nome.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Aplica filtro de categoria
    const itensFiltrados = filterCategoria === 'todas'
        ? itensBuscados
        : itensBuscados.filter(item => item.categoria === filterCategoria);

    const itensBaixoEstoque = itensFiltrados.filter(item =>
        Number(item.quantidade_atual) <= Number(item.quantidade_minima)
    );

    const valorTotalEstoque = (itensPorTipo || []).reduce(
        (acc, i) => acc + (Number(i.quantidade_atual) * Number(i.custo_unitario || 0)), 0
    ) || 0;

    // Categorias para o filtro (com base no tipo ativo)
    const categoriasNoTipo = [...new Set(
        (itensPorTipo || [])
            .filter(i => i.categoria)
            .map(i => i.categoria)
    )];

    const resetForm = () => {
        setFormData({
            nome: '',
            tipo: 'insumo',
            categoria: '',
            unidade_medida: 'un',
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
            tipo: item.tipo || 'insumo',
            categoria: item.categoria || '',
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
        // Garante que vírgulas sejam convertidas para ponto (locale pt-BR)
        const payload = {
            ...formData,
            quantidade_atual: parseFloat(String(formData.quantidade_atual).replace(',', '.')) || 0,
            quantidade_minima: parseFloat(String(formData.quantidade_minima).replace(',', '.')) || 0,
            custo_unitario: parseFloat(String(formData.custo_unitario || 0).replace(',', '.')) || 0,
        };
        if (editingItem) {
            router.put(route('estoque.itens.update', editingItem.id), payload, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    resetForm();
                }
            });
        } else {
            router.post(route('estoque.itens.store'), payload, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    resetForm();
                }
            });
        }
    };

    const confirm = useConfirm();

    const handleDelete = async (item) => {
        const confirmed = await confirm({
            title: 'Excluir Item',
            message: `Tem certeza que deseja excluir "${item.nome}"?`,
            confirmText: 'Excluir',
            variant: 'danger',
        });
        if (confirmed) {
            router.delete(route('estoque.itens.destroy', item.id));
        }
    };

    const handleEntrada = (e) => {
        e.preventDefault();
        // Garante que vírgula seja convertida para ponto (locale pt-BR)
        const payload = {
            ...movimentacaoData,
            quantidade: parseFloat(String(movimentacaoData.quantidade).replace(',', '.')) || 0,
        };
        router.post(route('estoque.itens.entrada', selectedItem.id), payload, {
            onSuccess: () => {
                setIsEntradaModal(false);
                setSelectedItem(null);
            }
        });
    };

    const handleSaida = (e) => {
        e.preventDefault();
        // Garante que vírgula seja convertida para ponto (locale pt-BR)
        const quantidade = parseFloat(String(movimentacaoData.quantidade).replace(',', '.')) || 0;
        if (quantidade > selectedItem.quantidade_atual) {
            alert('Quantidade maior que o estoque disponível!');
            return;
        }
        const payload = {
            ...movimentacaoData,
            quantidade,
        };
        router.post(route('estoque.itens.saida', selectedItem.id), payload, {
            onSuccess: () => {
                setIsSaidaModal(false);
                setSelectedItem(null);
            }
        });
    };

    // Troca de abas — 100% local, sem qualquer requisição ao servidor
    const handleTabClick = (tab) => {
        setActiveTab(tab);
        setFilterCategoria('todas');
    };

    // Helper para mostrar categorias disponíveis no select
    const categoriasSelect = formData.tipo === 'bebida'
        ? CATEGORIAS_BEBIDA
        : [];

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-cobalt-100 p-2 rounded-xl">
                            <Package className="w-6 h-6 text-cobalt-600" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">Controle de Estoque</h2>
                            <p className="text-sm text-gray-500">{itens?.length || 0} itens cadastrados</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex bg-gray-100 rounded-lg p-1">
                            <button
                                onClick={() => setShowGrid(true)}
                                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${showGrid ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                <Grid3X3 className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setShowGrid(false)}
                                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${!showGrid ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                <List className="w-4 h-4" />
                            </button>
                        </div>
                        <button
                            onClick={() => { resetForm(); setIsModalOpen(true); }}
                            className="bg-cobalt-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-cobalt-600 transition-colors flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4" /> Novo Item
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Estoque" />

            {/* Stats Cards */}
            <div className="mb-6 bg-gradient-to-r from-cobalt-600 to-cobalt-700 rounded-xl p-6 text-white shadow-lg">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-3 rounded-xl">
                            <Package className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-cobalt-200 text-sm">Total de Itens</p>
                            <p className="text-2xl font-bold">{itensPorTipo?.length || 0}</p>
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
                                R$ {valorTotalEstoque.toFixed(2).replace('.', ',')}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-3 rounded-xl">
                            <Wine className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-cobalt-200 text-sm">Bebidas</p>
                            <p className="text-2xl font-bold">
                                {itens?.filter(i => i.tipo === 'bebida')?.length || 0}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs por Tipo */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                <div className="flex border-b border-gray-100 overflow-x-auto">
                    {[
                        { key: 'todos', label: 'Todos', icon: Package },
                        { key: 'insumo', label: 'Insumos', icon: ChefHat },
                        { key: 'bebida', label: 'Bebidas', icon: Wine },
                        { key: 'produto_acabado', label: 'Prod. Acabados', icon: Package },
                        { key: 'outros', label: 'Outros', icon: Package },
                    ].map(({ key, label, icon: Icon }) => (
                        <button
                            key={key}
                            onClick={() => handleTabClick(key)}
                            className={`flex-1 px-4 py-4 text-sm font-medium transition-colors whitespace-nowrap ${
                                activeTab === key
                                    ? 'text-cobalt-600 border-b-2 border-cobalt-600 bg-cobalt-50/50'
                                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <div className="flex items-center justify-center gap-2">
                                <Icon className="w-4 h-4" />
                                {label}
                                {key !== 'todos' && (
                                    <span className="text-xs bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded-full">
                                        {itens?.filter(i => key === 'todos' || i.tipo === key)?.length || 0}
                                    </span>
                                )}
                            </div>
                        </button>
                    ))}
                    <button
                        onClick={() => router.visit(route('ficha.tecnica.index'))}
                        className="px-4 py-4 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Scale className="w-4 h-4" />
                            Ficha Técnica
                        </div>
                    </button>
                    <button
                        onClick={() => router.visit(route('movimentacoes.index'))}
                        className="px-4 py-4 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
                    >
                        <div className="flex items-center justify-center gap-2">
                            <History className="w-4 h-4" />
                            Movimentações
                        </div>
                    </button>
                </div>

                {/* Search and Filters */}
                <div className="p-4 border-b border-gray-100 flex flex-wrap gap-4">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar item..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 rounded-lg border-gray-200 focus:border-cobalt-500 focus:ring-cobalt-500 text-sm"
                        />
                    </div>

                    {/* Filtro de Categoria (mostra apenas se houver categorias disponíveis) */}
                    {(categoriasNoTipo.length > 0 || activeTab === 'bebida') && (
                        <div className="flex items-center gap-2">
                            <Filter className="w-4 h-4 text-gray-400" />
                            <select
                                value={filterCategoria}
                                onChange={(e) => setFilterCategoria(e.target.value)}
                                className="border-gray-200 rounded-lg text-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                            >
                                <option value="todas">Todas as Categorias</option>
                                {(activeTab === 'bebida' ? CATEGORIAS_BEBIDA : categoriasNoTipo).map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                {/* Content */}
                {itensFiltrados.length > 0 ? (
                    showGrid ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
                            {itensFiltrados.map((item) => {
                                const isLow = Number(item.quantidade_atual) <= Number(item.quantidade_minima);
                                return (
                                    <div
                                        key={item.id}
                                        className={`rounded-xl border-2 overflow-hidden transition-all hover:shadow-md ${
                                            isLow ? 'border-red-200 bg-red-50/50' : 'border-gray-100 bg-white'
                                        }`}
                                    >
                                        <div className="p-4">
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="flex-1 min-w-0">
                                                    {getTipoBadge(item.tipo)}
                                                    {item.categoria && (
                                                        <span className="ml-1 text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-full">
                                                            {item.categoria}
                                                        </span>
                                                    )}
                                                </div>
                                                {isLow && (
                                                    <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse shrink-0" />
                                                )}
                                            </div>

                                            <h3 className={`font-semibold text-sm truncate ${isLow ? 'text-red-800' : 'text-gray-900'}`}>
                                                {item.nome}
                                            </h3>

                                            <div className="mt-2 flex items-baseline gap-1">
                                                <span className={`text-xl font-bold ${isLow ? 'text-red-600' : 'text-gray-800'}`}>
                                                    {Number(item.quantidade_atual).toFixed(item.tipo === 'bebida' ? 0 : 3)}
                                                </span>
                                                <span className="text-xs text-gray-500">{item.unidade_medida}</span>
                                            </div>

                                            <div className="mt-1 text-xs text-gray-500">
                                                Mín: {Number(item.quantidade_minima).toFixed(item.tipo === 'bebida' ? 0 : 3)} {item.unidade_medida}
                                            </div>

                                            {item.custo_unitario > 0 && (
                                                <div className="mt-1 text-xs text-emerald-600 font-medium">
                                                    R$ {Number(item.custo_unitario).toFixed(2)} / {item.unidade_medida}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex border-t border-gray-100 divide-x divide-gray-100">
                                            <button
                                                onClick={() => openEntradaModal(item)}
                                                className="flex-1 p-2 text-green-600 hover:bg-green-50 transition-colors flex items-center justify-center gap-1 text-xs font-medium"
                                            >
                                                <ArrowUpCircle className="w-3.5 h-3.5" /> Entrada
                                            </button>
                                            <button
                                                onClick={() => openSaidaModal(item)}
                                                className="flex-1 p-2 text-orange-600 hover:bg-orange-50 transition-colors flex items-center justify-center gap-1 text-xs font-medium"
                                            >
                                                <ArrowDownCircle className="w-3.5 h-3.5" /> Saída
                                            </button>
                                            <button
                                                onClick={() => openEditModal(item)}
                                                className="flex-1 p-2 text-cobalt-600 hover:bg-cobalt-50 transition-colors flex items-center justify-center"
                                            >
                                                <Edit2 className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item)}
                                                className="flex-1 p-2 text-red-600 hover:bg-red-50 transition-colors flex items-center justify-center"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm whitespace-nowrap">
                                <thead className="bg-gray-50 uppercase text-gray-500 text-xs font-semibold tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4">Tipo</th>
                                        <th className="px-6 py-4">Nome</th>
                                        <th className="px-6 py-4">Categoria</th>
                                        <th className="px-6 py-4 text-right">Qtd. Atual</th>
                                        <th className="px-6 py-4 text-center">Un.</th>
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
                                                <td className="px-6 py-4">{getTipoBadge(item.tipo)}</td>
                                                <td className={`px-6 py-4 font-medium ${isLow ? 'text-red-800' : 'text-gray-900'}`}>
                                                    {isLow && <AlertTriangle className="w-4 h-4 inline mr-2 text-red-500" />}
                                                    {item.nome}
                                                </td>
                                                <td className="px-6 py-4 text-gray-500">
                                                    {item.categoria || '-'}
                                                </td>
                                                <td className={`px-6 py-4 text-right font-bold ${isLow ? 'text-red-600 text-lg' : 'text-gray-700'}`}>
                                                    {Number(item.quantidade_atual).toFixed(item.tipo === 'bebida' ? 0 : 3)}
                                                </td>
                                                <td className="px-6 py-4 text-center text-gray-500">{item.unidade_medida}</td>
                                                <td className="px-6 py-4 text-right text-gray-500">
                                                    {Number(item.quantidade_minima).toFixed(item.tipo === 'bebida' ? 0 : 3)}
                                                </td>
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
                        </div>
                    )
                ) : (
                    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                            {activeTab === 'bebida' ? (
                                <Wine className="w-8 h-8 text-gray-300" />
                            ) : (
                                <Package className="w-8 h-8 text-gray-300" />
                            )}
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">
                            {searchTerm || filterCategoria !== 'todas'
                                ? 'Nenhum resultado encontrado'
                                : activeTab === 'bebida'
                                ? 'Nenhuma bebida cadastrada'
                                : 'Nenhum item cadastrado'}
                        </h3>
                        <p className="text-gray-500 max-w-sm mb-6 text-sm">
                            {searchTerm || filterCategoria !== 'todas'
                                ? 'Tente buscar por outro termo ou limpe os filtros.'
                                : activeTab === 'bebida'
                                ? 'Cadastre bebidas no estoque para controlar o inventário de refrigerantes, cervejas, sucos, etc.'
                                : 'Comece adicionando novos itens para controlar seu estoque.'}
                        </p>
                        <button
                            onClick={() => { resetForm(); setIsModalOpen(true); }}
                            className="bg-cobalt-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-cobalt-600 transition-colors"
                        >
                            <Plus className="w-4 h-4 inline mr-2" />
                            {activeTab === 'bebida' ? 'Nova Bebida' : 'Novo Item'}
                        </button>
                    </div>
                )}
            </div>

            {/* Modal Novo/Editar Item */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-900">
                                {editingItem ? 'Editar Item' : 'Novo Item no Estoque'}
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
                                    placeholder={formData.tipo === 'bebida' ? 'Ex: Coca-Cola 600ml' : 'Ex: Arroz Branco'}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                                    <select
                                        value={formData.tipo}
                                        onChange={(e) => setFormData({...formData, tipo: e.target.value, categoria: ''})}
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                    >
                                        {Object.entries(TIPOS).map(([key, { label }]) => (
                                            <option key={key} value={key}>{label}</option>
                                        ))}
                                    </select>
                                </div>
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
                            </div>

                            {/* Categoria (mostra opções de bebida se tipo=bebida) */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Categoria {formData.tipo === 'bebida' && <span className="text-gray-400">(ex: Refrigerantes, Cervejas...)</span>}
                                </label>
                                {formData.tipo === 'bebida' ? (
                                    <select
                                        value={formData.categoria}
                                        onChange={(e) => setFormData({...formData, categoria: e.target.value})}
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                    >
                                        <option value="">Sem categoria</option>
                                        {CATEGORIAS_BEBIDA.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        type="text"
                                        value={formData.categoria}
                                        onChange={(e) => setFormData({...formData, categoria: e.target.value})}
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                        placeholder="Ex: Grãos, Limpeza, Embalagens..."
                                    />
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        {editingItem ? 'Qtd. Atual' : 'Qtd. Inicial'}
                                    </label>
                                    <input
                                        type="number"
                                        step={formData.tipo === 'bebida' ? '1' : '0.001'}
                                        min="0"
                                        value={formData.quantidade_atual}
                                        onChange={(e) => setFormData({...formData, quantidade_atual: e.target.value})}
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Estoque Mínimo</label>
                                    <input
                                        type="number"
                                        step={formData.tipo === 'bebida' ? '1' : '0.001'}
                                        min="0"
                                        value={formData.quantidade_minima}
                                        onChange={(e) => setFormData({...formData, quantidade_minima: e.target.value})}
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Custo Unitário (R$)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formData.custo_unitario}
                                    onChange={(e) => setFormData({...formData, custo_unitario: e.target.value})}
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                    placeholder="0.00"
                                />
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

            {/* Modal Entrada */}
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
                                    <span className="font-bold">
                                        {Number(selectedItem.quantidade_atual).toFixed(selectedItem.tipo === 'bebida' ? 0 : 3)} {selectedItem.unidade_medida}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade a Adicionar</label>
                                <input
                                    type="number"
                                    step={selectedItem.tipo === 'bebida' ? '1' : '0.001'}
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
                                    placeholder={selectedItem.tipo === 'bebida' ? 'Ex: Compra de bebidas' : 'Ex: Compra de fornecedores'}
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

            {/* Modal Saída */}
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
                                    <span className="font-bold">
                                        {Number(selectedItem.quantidade_atual).toFixed(selectedItem.tipo === 'bebida' ? 0 : 3)} {selectedItem.unidade_medida}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade a Baixar</label>
                                <input
                                    type="number"
                                    step={selectedItem.tipo === 'bebida' ? '1' : '0.001'}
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
