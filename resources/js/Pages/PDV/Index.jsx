import React, { useState, useEffect } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { ArrowLeft, ShoppingCart, Trash2, CheckCircle, Search, Receipt, DollarSign, ArrowRightLeft, X, Armchair, AlertTriangle, Edit3, MessageSquare, Plus, Minus, Printer, XCircle } from 'lucide-react';
import FechamentoModal from '@/Components/FechamentoModal';
import ComandaPrintModal from '@/Components/ComandaPrintModal';

const MODIFICACOES_RAPIDAS = [
    'Sem cebola',
    'Sem tomate',
    'Sem azeitona',
    'Bem passado',
    'Pouco sal',
    'Extra bacon',
    'Sem lactose',
    'Sem glúten',
    'Sem alho',
    'Ao ponto',
];

export default function PDVIndex({ mesa, pedido, cardapio, categorias }) {
    const { props } = usePage();
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('Todos');
    const [moveModal, setMoveModal] = useState({ open: false });
    const [selectedItems, setSelectedItems] = useState([]);
    const [fechamentoModalOpen, setFechamentoModalOpen] = useState(false);
    const [removeModal, setRemoveModal] = useState({ open: false, item: null });
    const [cancelItemModal, setCancelItemModal] = useState({ open: false, item: null, motivo: '' });
    const [addItemModal, setAddItemModal] = useState({ open: false, produto: null, quantidade: 1, modificacao: '' });
    const [editModificacaoModal, setEditModificacaoModal] = useState({ open: false, item: null, modificacao: '' });
    const [printModalOpen, setPrintModalOpen] = useState(false);
    const [cancelModalOpen, setCancelModalOpen] = useState(false);
    const [cancelLoading, setCancelLoading] = useState(false);

const cancelarPedido = async () => {
        setCancelLoading(true);
        try {
            await router.post(route('pdv.cancelar', { mesa: mesa.id }));
        } catch (error) {
            console.error('Erro ao cancelar:', error);
            setCancelLoading(false);
        }
    };

    const handleConfirmCancel = () => {
        setCancelModalOpen(false);
        cancelarPedido();
    };

    // Filter products
    const filteredProducts = cardapio.filter(item => {
        const matchesSearch = item.nome.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = activeCategory === 'Todos' || item.categoria === activeCategory;
        return matchesSearch && matchesCategory;
    });

    // Subtotal calculations
    const taxaServico = pedido.total * 0.1;
    const totalComTaxa = parseFloat(pedido.total) + taxaServico;

    // Actions
    const openAddItemModal = (produto) => {
        setAddItemModal({ open: true, produto, quantidade: 1, modificacao: '' });
    };

    const handleAddItem = () => {
        if (!addItemModal.produto) return;
        
        router.post(route('pdv.adicionar', pedido.id), {
            item_id: addItemModal.produto.id,
            quantidade: addItemModal.quantidade,
            observacoes: addItemModal.modificacao
        }, { 
            preserveScroll: true,
            onSuccess: () => setAddItemModal({ open: false, produto: null, quantidade: 1, modificacao: '' })
        });
    };

    const handleUpdateItemQuantity = (item, delta) => {
        const novaQuantidade = item.quantidade + delta;
        if (novaQuantidade <= 0) {
            setRemoveModal({ open: true, item });
        } else {
            router.put(route('pdv.update-quantidade', item.id), {
                quantidade: novaQuantidade
            }, { preserveScroll: true });
        }
    };

    const openEditModificacao = (item) => {
        setEditModificacaoModal({ open: true, item, modificacao: item.observacoes || '' });
    };

    const handleSaveModificacao = () => {
        if (!editModificacaoModal.item) return;
        
        router.put(route('pdv.update-item', editModificacaoModal.item.id), {
            observacoes: editModificacaoModal.modificacao
        }, { 
            preserveScroll: true,
            onSuccess: () => setEditModificacaoModal({ open: false, item: null, modificacao: '' })
        });
    };

    const handleAddModificacaoRapida = (modificacao) => {
        if (addItemModal.modificacao.includes(modificacao)) {
            setAddItemModal({ ...addItemModal, modificacao: addItemModal.modificacao.replace(modificacao, '').replace(', ,', ', ').trim() });
        } else {
            setAddItemModal({ ...addItemModal, modificacao: addItemModal.modificacao ? `${addItemModal.modificacao}, ${modificacao}` : modificacao });
        }
    };

    const handleRemoveItem = (item) => {
        setRemoveModal({ open: true, item });
    };

    const handleCancelItem = (item) => {
        setCancelItemModal({ open: true, item, motivo: '' });
    };

    const confirmCancelItem = () => {
        if (cancelItemModal.item) {
            router.post(route('pdv.cancelar-item', cancelItemModal.item.id), {
                motivo: cancelItemModal.motivo,
                preserveScroll: true,
                onSuccess: () => setCancelItemModal({ open: false, item: null, motivo: '' })
            });
        }
    };

    const confirmRemoveItem = () => {
        if (removeModal.item) {
            router.post(route('pdv.cancelar-item', removeModal.item.id), {
                motivo: 'Cancelado pelo operador',
            }, {
                preserveScroll: true,
                onSuccess: () => {
                    setRemoveModal({ open: false, item: null });
                }
            });
        }
    };

    const handleFaturar = () => {
        if (pedido.itens.length === 0) {
            alert('A comanda está vazia.');
            return;
        }
        setFechamentoModalOpen(true);
    };

    const handleFechamentoSucesso = () => {
        router.visit(route('mesas.index'));
    };

    const openMoveModal = () => {
        setSelectedItems([]);
        setMoveModal({ open: true });
    };

    const toggleItemSelection = (itemId) => {
        if (selectedItems.includes(itemId)) {
            setSelectedItems(selectedItems.filter(id => id !== itemId));
        } else {
            setSelectedItems([...selectedItems, itemId]);
        }
    };

    const handleMoveItems = (mesaDestinoId) => {
        if (selectedItems.length === 0) {
            alert('Selecione pelo menos um item para mover.');
            return;
        }
        router.post(route('pedidos.mover-itens', pedido.id), {
            mesa_destino_id: mesaDestinoId,
            itens: selectedItems,
        }, {
            onSuccess: () => {
                setMoveModal({ open: false });
                setSelectedItems([]);
            }
        });
    };

    const mesasDisponiveis = (props.mesas || []).filter(m => m.id !== mesa.id && m.status !== 'reservada');

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'F2') {
                e.preventDefault();
                handleFaturar();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [pedido]);

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
            <Head title={`PDV - Mesa ${mesa.numero_mesa}`} />

            {/* Main Content - Left Panel (Products) */}
            <div className="flex-1 flex flex-col pt-4 pl-4 pb-4">
                
                {/* Header */}
                <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm mb-4">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.visit(route('mesas.index'))} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <ArrowLeft className="w-6 h-6 text-gray-600" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Mesa {mesa.numero_mesa}</h1>
                            {props.mesasAgrupadas?.length > 1 && (
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs text-orange-600 font-medium">Agrupada com:</span>
                                    {props.mesasAgrupadas?.filter(m => m.id !== mesa.id).map(m => (
                                        <span key={m.id} className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                                            Mesa {m.numero_mesa}
                                        </span>
                                    ))}
                                </div>
                            )}
                            <p className="text-sm text-green-500 font-medium tracking-wide uppercase">Conta Aberta</p>
                        </div>
                    </div>
                    <div className="relative w-64">
                        <input 
                            type="text" 
                            placeholder="Buscar produto..." 
                            className="w-full pl-10 pr-4 py-2 border-none bg-gray-100 rounded-lg focus:ring-2 focus:ring-cobalt-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
                    </div>
                </div>

                {/* Categories */}
                <div className="flex gap-2 overflow-x-auto pb-2 mb-2 custom-scrollbar hide-scrollbar">
                    <button 
                        onClick={() => setActiveCategory('Todos')}
                        className={`px-6 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${activeCategory === 'Todos' ? 'bg-gray-800 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                    >
                        Todos
                    </button>
                    {categorias.map(cat => (
                        <button 
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-6 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${activeCategory === cat ? 'bg-gray-800 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Products Grid */}
                <div className="flex-1 overflow-y-auto pr-2 grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 content-start">
                    {filteredProducts.map(produto => (
                        <button 
                            key={produto.id}
                            onClick={() => openAddItemModal(produto)}
                            className="relative bg-white p-4 rounded-xl shadow-sm hover:shadow-md border border-gray-100 hover:border-cobalt-300 transition-all flex flex-col items-center text-center active:scale-95"
                        >
                            {produto.imagem ? (
                                <img 
                                    src={`/${produto.imagem}`} 
                                    alt={produto.nome}
                                    className="w-16 h-16 object-cover rounded-full mb-3"
                                />
                            ) : (
                                <div className="w-16 h-16 bg-gray-50 rounded-full mb-3 flex items-center justify-center text-xl">
                                    🍽️
                                </div>
                            )}
                            {produto.tipo === 'combo' && (
                                <span className="absolute top-2 right-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                                    COMBO
                                </span>
                            )}
                            <h3 className="font-semibold text-gray-800 text-sm mb-1 leading-tight">{produto.nome}</h3>
                            {produto.tipo === 'combo' && produto.itens_combo_nomes?.length > 0 && (
                                <p className="text-orange-600 text-xs mt-1">{produto.itens_combo_nomes.slice(0, 2).join(' + ')}{produto.itens_combo_nomes.length > 2 ? ' +' : ''}</p>
                            )}
                            <p className="text-cobalt-600 font-bold mt-auto">R$ {parseFloat(produto.preco).toFixed(2)}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Right Panel - Comanda (Cart) */}
            <div className="w-[400px] bg-white shadow-xl flex flex-col m-4 rounded-xl border border-gray-100 overflow-hidden z-10">
                <div className="bg-gray-800 text-white p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShoppingCart className="w-5 h-5" />
                        <h2 className="font-bold text-lg">Comanda</h2>
                    </div>
                    <span className="bg-gray-700 px-3 py-1 rounded-lg text-sm font-medium">
                        {pedido.itens.length} {pedido.itens.length === 1 ? 'item' : 'itens'}
                    </span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {pedido.itens.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                            <ShoppingCart className="w-12 h-12 mb-3 opacity-20" />
                            <p>Comanda vazia</p>
                        </div>
                    ) : (
                        pedido.itens.map(item => (
                            <div key={item.id} className="flex gap-2 items-start border-b border-gray-50 pb-3 group">
                                {props.mesasAgrupadas?.length > 1 && item.mesa_numero && (
                                    <span className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded-full shrink-0">
                                        M{item.mesa_numero}
                                    </span>
                                )}
                                <div className="flex items-center gap-1 shrink-0">
                                    {!item.cancelado_em ? (
                                        <>
                                            <button 
                                                onClick={() => handleUpdateItemQuantity(item, -1)}
                                                className="w-6 h-6 bg-gray-100 hover:bg-red-100 text-gray-600 hover:text-red-500 rounded flex items-center justify-center transition-colors"
                                                title="Diminuir"
                                            >
                                                <Minus className="w-3 h-3" />
                                            </button>
                                            <span className="bg-gray-100 text-gray-800 font-bold w-8 h-8 rounded flex items-center justify-center text-sm">
                                                {item.quantidade}x
                                            </span>
                                            <button 
                                                onClick={() => handleUpdateItemQuantity(item, 1)}
                                                className="w-6 h-6 bg-gray-100 hover:bg-green-100 text-gray-600 hover:text-green-500 rounded flex items-center justify-center transition-colors"
                                                title="Aumentar"
                                            >
                                                <Plus className="w-3 h-3" />
                                            </button>
                                        </>
                                    ) : (
                                        <span className="bg-red-50 text-red-600 font-bold w-8 h-8 rounded flex items-center justify-center text-sm">
                                            {item.quantidade}x
                                        </span>
                                    )}

                                </div>
                                <div className={`flex-1 min-w-0 ${item.cancelado_em ? 'opacity-50' : ''}`}>
                                    <h4 className={`font-semibold text-sm ${item.cancelado_em ? 'text-red-600 line-through' : 'text-gray-800'}`}>
                                        {item.item.nome}
                                    </h4>
                                    {item.cancelado_em && (
                                        <p className="text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded mt-1 inline-block font-medium">
                                            Cancelado
                                        </p>
                                    )}
                                    {item.observacoes && !item.cancelado_em && (
                                        <p className="text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded mt-1 flex items-center gap-1">
                                            <MessageSquare className="w-3 h-3" />
                                            {item.observacoes}
                                        </p>
                                    )}
                                    <p className="text-gray-500 text-xs mt-0.5">R$ {parseFloat(item.preco_unitario).toFixed(2)}</p>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <span className={`font-bold text-sm ${item.cancelado_em ? 'text-red-500 line-through' : 'text-gray-800'}`}>
                                        R$ {parseFloat(item.valor_total).toFixed(2)}
                                    </span>
                                    {!item.cancelado_em && (
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => openEditModificacao(item)}
                                                className="p-1 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                                title="Editar Observação"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                            <button 
                                                onClick={() => handleRemoveItem(item)}
                                                className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                                title="Remover Item"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer Totals */}
                <div className="bg-gray-50 p-4 border-t border-gray-100">
                    <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-gray-600 text-sm">
                            <span>Subtotal</span>
                            <span>R$ {parseFloat(pedido.total).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500 text-sm">
                            <span>Taxa de Serviço (10%)</span>
                            <span>R$ {taxaServico.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between border-t border-gray-200 pt-2 mt-2">
                            <span className="font-bold text-gray-800 text-lg">Total</span>
                            <span className="font-bold text-emerald-600 text-xl">R$ {totalComTaxa.toFixed(2)}</span>
                        </div>
                    </div>

                    <button 
                        onClick={handleFaturar}
                        disabled={pedido.itens.length === 0}
                        className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 text-white font-bold text-lg transition-all shadow-sm ${pedido.itens.length === 0 ? 'bg-gray-300 cursor-not-allowed' : 'bg-emerald-500 hover:bg-emerald-600 hover:shadow-md active:scale-95'}`}
                    >
                        <Receipt className="w-6 h-6" />
                        Fechar Conta [F2]
                    </button>

                    {pedido.itens.length > 0 && (
                        <>
                            <button 
                                onClick={() => setPrintModalOpen(true)}
                                className="w-full py-3 mt-2 rounded-xl flex items-center justify-center gap-2 text-white font-bold transition-all shadow-sm bg-gray-700 hover:bg-gray-800"
                            >
                                <Printer className="w-5 h-5" />
                                Imprimir Comandas
                            </button>
                            <button 
                                onClick={openMoveModal}
                                className="w-full py-3 mt-2 rounded-xl flex items-center justify-center gap-2 text-white font-bold transition-all shadow-sm bg-blue-500 hover:bg-blue-600"
                            >
                                <ArrowRightLeft className="w-5 h-5" />
                                Mover Itens
                            </button>
                            {pedido.itens.length > 0 && (
                                <button 
                                    onClick={() => setCancelModalOpen(true)}
                                    className="w-full py-3 mt-2 rounded-xl flex items-center justify-center gap-2 text-white font-bold transition-all shadow-sm bg-red-500 hover:bg-red-600"
                                >
                                    <Trash2 className="w-5 h-5" />
                                    Cancelar Pedido
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Move Items Modal */}
            {moveModal.open && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-blue-500 text-white">
                            <div className="flex items-center gap-3">
                                <ArrowRightLeft className="w-5 h-5" />
                                <h3 className="text-lg font-bold">Mover Itens</h3>
                            </div>
                            <button 
                                onClick={() => setMoveModal({ open: false })}
                                className="p-2 hover:bg-blue-600 rounded-full"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 flex-1 overflow-y-auto">
                            <p className="text-sm text-gray-600 mb-4">Selecione os itens que deseja mover:</p>
                            
                            <div className="space-y-2 mb-6">
                                {pedido.itens.map(item => (
                                    <button
                                        key={item.id}
                                        onClick={() => toggleItemSelection(item.id)}
                                        className={`w-full p-3 rounded-xl border-2 flex items-center justify-between transition-colors ${
                                            selectedItems.includes(item.id)
                                                ? 'border-blue-500 bg-blue-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                                selectedItems.includes(item.id)
                                                    ? 'border-blue-500 bg-blue-500'
                                                    : 'border-gray-300'
                                            }`}>
                                                {selectedItems.includes(item.id) && (
                                                    <CheckCircle className="w-4 h-4 text-white" />
                                                )}
                                            </div>
                                            <div className="text-left">
                                                <p className="font-medium text-gray-800">{item.item.nome}</p>
                                                <p className="text-sm text-gray-500">{item.quantidade}x • R$ {parseFloat(item.preco_unitario).toFixed(2)}</p>
                                            </div>
                                        </div>
                                        <span className="font-bold text-gray-800">R$ {parseFloat(item.valor_total).toFixed(2)}</span>
                                    </button>
                                ))}
                            </div>

                            {selectedItems.length > 0 && (
                                <>
                                    <p className="text-sm text-gray-600 mb-4">Selecione a mesa de destino:</p>
                                    <div className="grid grid-cols-3 gap-3">
                                        {mesasDisponiveis.map(m => (
                                            <button
                                                key={m.id}
                                                onClick={() => handleMoveItems(m.id)}
                                                className={`p-4 rounded-xl border-2 flex flex-col items-center transition-colors ${
                                                    m.status === 'livre'
                                                        ? 'border-green-200 bg-green-50 hover:bg-green-100 hover:border-green-400'
                                                        : 'border-orange-200 bg-orange-50 hover:bg-orange-100 hover:border-orange-400'
                                                }`}
                                            >
                                                <Armchair className={`w-8 h-8 mb-2 ${
                                                    m.status === 'livre' ? 'text-green-600' : 'text-orange-600'
                                                }`} />
                                                <span className="font-bold text-sm">{m.numero_mesa}</span>
                                                <span className={`text-xs ${
                                                    m.status === 'livre' ? 'text-green-600' : 'text-orange-600'
                                                }`}>
                                                    {m.status === 'livre' ? 'Livre' : 'Ocupada'}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between">
                            <span className="text-sm text-gray-500">
                                {selectedItems.length} item(s) selecionado(s)
                            </span>
                            <button
                                onClick={() => setMoveModal({ open: false })}
                                className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <FechamentoModal
                isOpen={fechamentoModalOpen}
                onClose={() => setFechamentoModalOpen(false)}
                pedido={pedido}
                mesa={mesa}
                onFechado={handleFechamentoSucesso}
            />

            {/* Modal de Confirmação de Remoção */}
            {removeModal.open && removeModal.item && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-scale-in">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <XCircle className="w-8 h-8 text-orange-500" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Cancelar Item</h3>
                            <p className="text-gray-500 mb-1">
                                Deseja cancelar <span className="font-semibold text-gray-700">{removeModal.item.item?.nome || 'este item'}</span>?
                            </p>
                            <p className="text-sm text-gray-400">
                                Quantidade: {removeModal.item.quantidade}x — Valor: R$ {parseFloat(removeModal.item.valor_total).toFixed(2).replace('.', ',')}
                            </p>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setRemoveModal({ open: false, item: null })}
                                className="flex-1 px-4 py-3 border-2 border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={confirmRemoveItem}
                                className="flex-1 px-4 py-3 bg-orange-500 text-white font-medium rounded-xl hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
                            >
                                <XCircle className="w-4 h-4" />
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes scale-in {
                    from {
                        transform: scale(0.9);
                        opacity: 0;
                    }
                    to {
                        transform: scale(1);
                        opacity: 1;
                    }
                }
                .animate-scale-in {
                    animation: scale-in 0.2s ease-out;
                }
            `}</style>

            {/* Modal Adicionar Item com Modificação */}
            {addItemModal.open && addItemModal.produto && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="bg-gradient-to-r from-cobalt-500 to-cobalt-600 p-6 text-white">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold">Adicionar à Comanda</h3>
                                <button onClick={() => setAddItemModal({ open: false, produto: null, quantidade: 1, modificacao: '' })} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <p className="text-cobalt-100 mt-1">{addItemModal.produto.nome}</p>
                        </div>

                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade</label>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => setAddItemModal({ ...addItemModal, quantidade: Math.max(1, addItemModal.quantidade - 1) })}
                                        className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center text-gray-600 transition-colors"
                                    >
                                        <Minus className="w-6 h-6" />
                                    </button>
                                    <span className="text-3xl font-bold text-gray-800 w-16 text-center">{addItemModal.quantidade}</span>
                                    <button
                                        onClick={() => setAddItemModal({ ...addItemModal, quantidade: addItemModal.quantidade + 1 })}
                                        className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center text-gray-600 transition-colors"
                                    >
                                        <Plus className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Modificações <span className="text-gray-400 font-normal">(opcional)</span>
                                </label>
                                <textarea
                                    value={addItemModal.modificacao}
                                    onChange={(e) => setAddItemModal({ ...addItemModal, modificacao: e.target.value })}
                                    placeholder="Ex: Sem cebola, bem passado..."
                                    rows={2}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:border-cobalt-500 focus:ring-2 focus:ring-cobalt-200 resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Modificações Rápidas</label>
                                <div className="flex flex-wrap gap-2">
                                    {MODIFICACOES_RAPIDAS.map(mod => (
                                        <button
                                            key={mod}
                                            onClick={() => handleAddModificacaoRapida(mod)}
                                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                                                addItemModal.modificacao.includes(mod)
                                                    ? 'bg-cobalt-500 text-white'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                        >
                                            {mod}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                            <div className="text-gray-600">
                                <span className="text-sm">Total: </span>
                                <span className="text-xl font-bold text-gray-800">
                                    R$ {(addItemModal.quantidade * addItemModal.produto.preco).toFixed(2)}
                                </span>
                            </div>
                            <button
                                onClick={handleAddItem}
                                className="px-6 py-3 bg-cobalt-500 text-white font-bold rounded-xl hover:bg-cobalt-600 transition-colors flex items-center gap-2"
                            >
                                <Plus className="w-5 h-5" />
                                Adicionar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Editar Modificação */}
            {editModificacaoModal.open && editModificacaoModal.item && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold">Editar Observação</h3>
                                <button onClick={() => setEditModificacaoModal({ open: false, item: null, modificacao: '' })} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <p className="text-blue-100 mt-1">{editModificacaoModal.item.item?.nome}</p>
                        </div>

                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Observação / Modificação
                                </label>
                                <textarea
                                    value={editModificacaoModal.modificacao}
                                    onChange={(e) => setEditModificacaoModal({ ...editModificacaoModal, modificacao: e.target.value })}
                                    placeholder="Ex: Sem cebola, bem passado..."
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none"
                                    autoFocus
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Modificações Rápidas</label>
                                <div className="flex flex-wrap gap-2">
                                    {MODIFICACOES_RAPIDAS.map(mod => (
                                        <button
                                            key={mod}
                                            onClick={() => {
                                                const current = editModificacaoModal.modificacao;
                                                if (current.includes(mod)) {
                                                    setEditModificacaoModal({ 
                                                        ...editModificacaoModal, 
                                                        modificacao: current.replace(mod, '').replace(/, ,/g, ', ').replace(/^,|,$/g, '').trim()
                                                    });
                                                } else {
                                                    setEditModificacaoModal({ 
                                                        ...editModificacaoModal, 
                                                        modificacao: current ? `${current}, ${mod}` : mod
                                                    });
                                                }
                                            }}
                                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                                                editModificacaoModal.modificacao.includes(mod)
                                                    ? 'bg-blue-500 text-white'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                        >
                                            {mod}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-3">
                            <button
                                onClick={() => setEditModificacaoModal({ open: false, item: null, modificacao: '' })}
                                className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-100 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSaveModificacao}
                                className="flex-1 px-4 py-3 bg-blue-500 text-white font-bold rounded-xl hover:bg-blue-600 transition-colors"
                            >
                                Salvar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {cancelModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                                <Trash2 className="w-8 h-8 text-red-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Cancelar Pedido?</h3>
                            <p className="text-gray-600 mb-2">
                                Você está prestes a cancelar todo o pedido da <strong>Mesa {mesa.numero_mesa}</strong>.
                            </p>
                            <p className="text-gray-500 text-sm">
                                {pedido.itens.length} itens serão removidos e a mesa será liberada.
                            </p>
                        </div>
                        <div className="flex border-t border-gray-100">
                            <button
                                onClick={() => setCancelModalOpen(false)}
                                className="flex-1 px-4 py-4 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                            >
                                Não, manter
                            </button>
                            <button
                                onClick={handleConfirmCancel}
                                disabled={cancelLoading}
                                className="flex-1 px-4 py-4 text-red-600 font-bold border-l border-gray-100 hover:bg-red-50 transition-colors disabled:opacity-50"
                            >
                                {cancelLoading ? 'Cancelando...' : 'Sim, cancelar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ComandaPrintModal
                isOpen={printModalOpen}
                onClose={() => setPrintModalOpen(false)}
                pedido={pedido}
                mesa={mesa}
            />
        </div>
    );
}
