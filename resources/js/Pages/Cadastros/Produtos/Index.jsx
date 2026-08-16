import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import { 
    Plus, Edit2, Trash2, Search, DollarSign, ImageIcon, X, Upload,
    ChefHat, UtensilsCrossed, Wine, Coffee, IceCream, Cake, Sandwich, Salad, Pizza, Printer,
    Package as PackageIcon, Link as LinkIcon
} from 'lucide-react';

const CATEGORIA_ICONS = {
    'Pizzas': Pizza,
    'Bebidas': Wine,
    'Massas': ChefHat,
    'Sobremesas': IceCream,
    'Entradas': Salad,
    'Lanches': Sandwich,
};

export default function ProdutosIndex({ auth, itens, categorias, setores }) {
    const { props } = usePage();
    const estoqueItens = props.estoqueItens || [];
    const estoqueBebidas = estoqueItens.filter(i => i.tipo === 'bebida');
    const estoqueProdutos = estoqueItens.filter(i => i.tipo === 'produto_acabado');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategoria, setFilterCategoria] = useState('Todos');
    const [formData, setFormData] = useState({
        nome: '',
        descricao: '',
        preco: '',
        custo: '',
        categoria: '',
        setor: 'Cozinha',
        imagem: null,
        tipo: 'normal',
        itens_combo: [],
        codigo: '',
        visivel_cardapio: true,
        estoque_item_id: '',
    });
    const [previewImage, setPreviewImage] = useState(null);
    const [showGrid, setShowGrid] = useState(true);

    const filteredItens = itens?.filter(item => {
        const termo = searchTerm.toLowerCase();
        const matchesSearch = 
            item.nome.toLowerCase().includes(termo) ||
            (item.codigo && item.codigo.toLowerCase().includes(termo));
        const matchesCategoria = filterCategoria === 'Todos' || item.categoria?.nome === filterCategoria;
        return matchesSearch && matchesCategoria;
    }) || [];

    const getIconForCategoria = (catNome) => {
        const IconComponent = CATEGORIA_ICONS[catNome] || UtensilsCrossed;
        return <IconComponent className="w-5 h-5" />;
    };

    const openModal = (item = null) => {
        if (item) {
            setFormData({
                nome: item.nome,
                descricao: item.descricao || '',
                preco: item.preco,
                custo: item.custo || '',
                categoria: item.categoria?.nome || item.categoria || '',
                setor: item.setor || 'Cozinha',
                imagem: null,
                tipo: item.tipo || 'normal',
                itens_combo: item.itens_combo || [],
                codigo: item.codigo || '',
                visivel_cardapio: item.visivel_cardapio !== false,
                estoque_item_id: item.estoque_item_id || '',
            });
            setPreviewImage(item.imagem ? `/${item.imagem}` : null);
            setSelectedItem(item);
        } else {
            setFormData({
                nome: '',
                descricao: '',
                preco: '',
                custo: '',
                categoria: categorias?.[0]?.nome || '',
                setor: setores?.[0]?.nome || 'Cozinha',
                imagem: null,
                tipo: 'normal',
                itens_combo: [],
                codigo: '',
                visivel_cardapio: true,
                estoque_item_id: '',
            });
            setPreviewImage(null);
            setSelectedItem(null);
        }
        setIsModalOpen(true);
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, imagem: file });
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setFormData({ ...formData, imagem: null });
        setPreviewImage(selectedItem?.imagem ? `/${selectedItem.imagem}` : null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const formDataToSend = new FormData();
        formDataToSend.append('nome', formData.nome);
        formDataToSend.append('descricao', formData.descricao);
        formDataToSend.append('preco', formData.preco);
        formDataToSend.append('custo', formData.custo || 0);
        formDataToSend.append('categoria', formData.categoria);
        formDataToSend.append('setor', formData.setor);
        formDataToSend.append('tipo', formData.tipo);
        formDataToSend.append('codigo', formData.codigo || '');
        formDataToSend.append('visivel_cardapio', formData.visivel_cardapio ? 1 : 0);
        if (formData.estoque_item_id) {
            formDataToSend.append('estoque_item_id', formData.estoque_item_id);
        }
        if (formData.imagem) {
            formDataToSend.append('imagem', formData.imagem);
        }
        if (formData.tipo === 'combo' && formData.itens_combo.length > 0) {
            formData.itens_combo.forEach(id => {
                formDataToSend.append('itens_combo[]', id);
            });
        }

        if (selectedItem) {
            formDataToSend.append('_method', 'PUT');
            router.post(route('cadastros.produtos.update', selectedItem.id), formDataToSend, {
                onSuccess: () => setIsModalOpen(false)
            });
        } else {
            router.post(route('cadastros.produtos.store'), formDataToSend, {
                onSuccess: () => setIsModalOpen(false)
            });
        }
    };

    const confirm = useConfirm();

    const handleDelete = async (item) => {
        const confirmed = await confirm({
            title: 'Excluir Produto',
            message: `Excluir produto "${item.nome}"?`,
            confirmText: 'Excluir',
            variant: 'danger',
        });
        if (confirmed) {
            router.delete(route('cadastros.produtos.destroy', item.id));
        }
    };

    const getCategoriaCor = (categoriaNome) => {
        const cat = categorias?.find(c => c.nome === categoriaNome);
        return cat?.cor || '#6B7280';
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-cobalt-100 p-2 rounded-xl">
                            <UtensilsCrossed className="w-6 h-6 text-cobalt-600" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">Produtos</h2>
                            <p className="text-sm text-gray-500">{itens?.length || 0} itens no cardápio</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex bg-gray-100 rounded-lg p-1">
                            <button
                                onClick={() => setShowGrid(true)}
                                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${showGrid ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Grade
                            </button>
                            <button
                                onClick={() => setShowGrid(false)}
                                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${!showGrid ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Lista
                            </button>
                        </div>
                        <button
                            onClick={() => openModal()}
                            className="bg-cobalt-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-cobalt-600 transition-colors flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4" /> Novo Produto
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Produtos - Cadastros" />

            <div className="space-y-4">
                <div className="bg-gradient-to-r from-cobalt-500 to-cobalt-600 rounded-xl p-6 text-white shadow-sm">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="bg-white/20 p-3 rounded-xl">
                                <UtensilsCrossed className="w-8 h-8" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">Gerenciamento de Produtos</h3>
                                <p className="text-cobalt-100 text-sm">Organize seu cardápio e cadastre novos itens</p>
                            </div>
                        </div>
                        <div className="text-center">
                            <p className="text-3xl font-bold">{itens?.length || 0}</p>
                            <p className="text-xs text-cobalt-100">Produtos</p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Buscar produto..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:border-cobalt-500 focus:ring-cobalt-500"
                        />
                    </div>
                    <select
                        value={filterCategoria}
                        onChange={(e) => setFilterCategoria(e.target.value)}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:border-cobalt-500 focus:ring-cobalt-500"
                    >
                        <option value="Todos">Todas as Categorias</option>
                        {categorias?.map(cat => (
                            <option key={cat.id} value={cat.nome}>{cat.nome}</option>
                        ))}
                    </select>
                </div>

                {filteredItens.length > 0 ? (
                    showGrid ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            {filteredItens.map((item) => (
                                <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
                                    <div className="aspect-square bg-gray-100 relative overflow-hidden">
                                        {item.imagem ? (
                                            <img
                                                src={`/${item.imagem}`}
                                                alt={item.nome}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                    e.target.nextSibling.style.display = 'flex';
                                                }}
                                            />
                                        ) : null}
                                        <div className={`w-full h-full absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center ${item.imagem ? 'hidden' : 'flex'}`}>
                                            <ImageIcon className="w-12 h-12 text-gray-300" />
                                        </div>
                                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => openModal(item)}
                                                className="p-2 bg-white/90 rounded-lg shadow-sm hover:bg-white text-gray-600 hover:text-cobalt-500 transition-colors"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item)}
                                                className="p-2 bg-white/90 rounded-lg shadow-sm hover:bg-white text-gray-600 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="p-4">
                                        <span
                                            className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium text-white mb-2"
                                            style={{ backgroundColor: item.categoria?.cor || '#6B7280' }}
                                        >
                                            {item.categoria?.nome || item.categoria}
                                        </span>
                                        {item.visivel_cardapio === false && (
                                            <span className="ml-1 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-600 mb-2">
                                                Oculto no QR
                                            </span>
                                        )}
                                        <h3 className="font-semibold text-gray-900 truncate">
                                            {item.codigo ? `#${item.codigo} - ` : ''}{item.nome}
                                        </h3>
                                        {item.descricao && (
                                            <p className="text-sm text-gray-500 truncate mt-1">{item.descricao}</p>
                                        )}
                                        <div className="flex items-center justify-between mt-3">
                                            <span className="text-lg font-bold text-emerald-600 flex items-center gap-1">
                                                <DollarSign className="w-4 h-4" />
                                                {parseFloat(item.preco).toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 border-b border-gray-100">
                                        <tr>
                                            <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Produto</th>
                                            <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Categoria</th>
                                            <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Preço</th>
                                            <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {filteredItens.map((item) => (
                                            <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                                            {item.imagem ? (
                                                                <img src={`/${item.imagem}`} alt={item.nome} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center">
                                                                    <ImageIcon className="w-5 h-5 text-gray-300" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <h3 className="font-medium text-gray-900">
                                                                {item.codigo ? `#${item.codigo} - ` : ''}{item.nome}
                                                            </h3>
                                                            {item.descricao && (
                                                                <p className="text-sm text-gray-500 truncate max-w-xs">{item.descricao}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span
                                                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium text-white"
                                                        style={{ backgroundColor: item.categoria?.cor || '#6B7280' }}
                                                    >
                                                        {item.categoria?.nome || item.categoria}
                                                    </span>
                                                    {item.visivel_cardapio === false && (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-600">
                                                            Oculto no QR
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-gray-900 font-semibold flex items-center gap-1">
                                                        <DollarSign className="w-4 h-4 text-gray-400" />
                                                        {parseFloat(item.preco).toFixed(2)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => openModal(item)}
                                                            className="p-2 text-gray-400 hover:text-cobalt-500 hover:bg-cobalt-50 rounded-lg transition-colors"
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(item)}
                                                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-16 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <ImageIcon className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            {searchTerm || filterCategoria !== 'Todos' ? 'Nenhum produto encontrado' : 'Nenhum produto cadastrado'}
                        </h3>
                        <p className="text-gray-500 mb-6">
                            {searchTerm || filterCategoria !== 'Todos' 
                                ? 'Tente ajustar sua busca ou filtro'
                                : 'Cadastre produtos para o seu cardápio'
                            }
                        </p>
                        <button
                            onClick={() => openModal()}
                            className="bg-cobalt-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-cobalt-600 transition-colors"
                        >
                            {itens?.length > 0 ? 'Adicionar Produto' : 'Criar Primeiro Produto'}
                        </button>
                    </div>
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                            <h3 className="text-lg font-bold text-gray-900">
                                {selectedItem ? 'Editar Produto' : 'Novo Produto'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="p-6 space-y-4">
                                <div className="flex justify-center">
                                    <div className="relative">
                                        <div className="w-32 h-32 rounded-xl border-2 border-dashed border-gray-300 overflow-hidden flex items-center justify-center bg-gray-50">
                                            {previewImage ? (
                                                <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                                            ) : (
                                                <ImageIcon className="w-10 h-10 text-gray-300" />
                                            )}
                                        </div>
                                        {previewImage && (
                                            <button
                                                type="button"
                                                onClick={removeImage}
                                                className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        )}
                                        <label className="absolute bottom-2 left-1/2 -translate-x-1/2 cursor-pointer">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                className="hidden"
                                            />
                                            <span className="flex items-center gap-1 px-3 py-1 bg-cobalt-500 text-white text-xs rounded-full hover:bg-cobalt-600 transition-colors">
                                                <Upload className="w-3 h-3" />
                                                {previewImage ? 'Trocar' : 'Adicionar'}
                                            </span>
                                        </label>
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Produto</label>
                                    <input
                                        type="text"
                                        value={formData.nome}
                                        onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                                        placeholder="Ex: Pizza Margherita"
                                        required
                                        className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500 px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                                    <textarea
                                        value={formData.descricao}
                                        onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                                        placeholder="Descrição opcional do produto"
                                        rows={2}
                                        className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500 px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                                    <select
                                        value={formData.tipo}
                                        onChange={(e) => setFormData({ ...formData, tipo: e.target.value, itens_combo: e.target.value === 'combo' ? formData.itens_combo : [] })}
                                        className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500 px-3 py-2"
                                    >
                                        <option value="normal">Produto Normal</option>
                                        <option value="combo">Combo (agrupa itens)</option>
                                    </select>
                                </div>
                                {formData.tipo === 'combo' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Itens do Combo</label>
                                        <select
                                            multiple
                                            value={formData.itens_combo}
                                            onChange={(e) => {
                                                const selected = Array.from(e.target.selectedOptions, option => option.value);
                                                setFormData({ ...formData, itens_combo: selected });
                                            }}
                                            className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500 px-3 py-2 h-32"
                                        >
                                            {itens?.filter(i => i.tipo !== 'combo').map((item) => (
                                                <option key={item.id} value={item.id}>{item.nome}</option>
                                            ))}
                                        </select>
                                        <p className="text-xs text-gray-500 mt-1">Segure Ctrl para selecionar múltiplos itens</p>
                                    </div>
                                )}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Preço (R$)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            value={formData.preco}
                                            onChange={(e) => setFormData({ ...formData, preco: e.target.value })}
                                            placeholder="0.00"
                                            required
                                            className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500 px-3 py-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Custo (R$)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={formData.custo}
                                            onChange={(e) => setFormData({ ...formData, custo: e.target.value })}
                                            placeholder="0.00"
                                            className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500 px-3 py-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                                        <select
                                            value={formData.categoria}
                                            onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                                            required
                                            className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500 px-3 py-2"
                                        >
                                            <option value="">Selecione...</option>
                                            {categorias?.map(cat => (
                                                <option key={cat.id} value={cat.nome}>{cat.nome}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Código</label>
                                        <input
                                            type="text"
                                            value={formData.codigo}
                                            onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                                            placeholder="Ex: 101"
                                            className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500 px-3 py-2"
                                        />
                                    </div>
                                </div>
                                {/* Vincular Item de Estoque */}
                                <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                                        <PackageIcon className="w-4 h-4 text-purple-600" />
                                        Vincular Item de Estoque
                                    </label>
                                    <select
                                        value={formData.estoque_item_id}
                                        onChange={(e) => setFormData({ ...formData, estoque_item_id: e.target.value })}
                                        className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500 px-3 py-2 mt-1"
                                    >
                                        <option value="">Sem vínculo com estoque</option>
                                        {estoqueBebidas?.length > 0 && (
                                            <optgroup label="🍺 Bebidas">
                                                {estoqueBebidas.map(item => (
                                                    <option key={item.id} value={item.id}>
                                                        {item.nome} ({Number(item.quantidade_atual).toFixed(0)} {item.unidade_medida})
                                                    </option>
                                                ))}
                                            </optgroup>
                                        )}
                                        {estoqueProdutos?.length > 0 && (
                                            <optgroup label="📦 Prod. Acabados">
                                                {estoqueProdutos.map(item => (
                                                    <option key={item.id} value={item.id}>
                                                        {item.nome} ({Number(item.quantidade_atual).toFixed(0)} {item.unidade_medida})
                                                    </option>
                                                ))}
                                            </optgroup>
                                        )}
                                    </select>
                                    {formData.estoque_item_id && (
                                        <p className="text-xs text-purple-600 mt-1 flex items-center gap-1">
                                            <LinkIcon className="w-3 h-3" />
                                            Ao vender este produto, o estoque será baixado automaticamente.
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                                        <Printer className="w-4 h-4" /> Setor
                                    </label>
                                    <select
                                        value={formData.setor}
                                        onChange={(e) => setFormData({ ...formData, setor: e.target.value })}
                                        className="w-full border border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500 px-3 py-2"
                                    >
                                        <option value="">Selecione...</option>
                                        {setores?.map(setor => (
                                            <option key={setor.id} value={setor.nome}>
                                                {setor.nome}
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Define para qual setor o pedido será enviado e onde a comanda será impressa.
                                    </p>
                                </div>

                                {/* Visível no Cardápio Digital */}
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                                    <div>
                                        <p className="text-sm font-medium text-gray-700">Visível no Cardápio Digital</p>
                                        <p className="text-xs text-gray-500">Se desativado, o produto não aparece para o cliente via QR Code</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, visivel_cardapio: !formData.visivel_cardapio })}
                                        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                            formData.visivel_cardapio ? 'bg-cobalt-600' : 'bg-gray-300'
                                        }`}
                                    >
                                        <span
                                            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                                formData.visivel_cardapio ? 'translate-x-5' : 'translate-x-0'
                                            }`}
                                        />
                                    </button>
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
                                    {selectedItem ? 'Atualizar' : 'Criar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
