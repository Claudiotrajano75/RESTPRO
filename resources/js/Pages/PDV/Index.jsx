import React, { useState, useEffect } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { ArrowLeft, ShoppingCart, Trash2, CheckCircle, Search, Receipt, DollarSign, ArrowRightLeft, X, Armchair, AlertTriangle, Edit3, MessageSquare, Plus, Minus, Printer, XCircle } from 'lucide-react';
import FechamentoModal from '@/Components/FechamentoModal';
import ComandaPrintModal from '@/Components/ComandaPrintModal';
import { imprimirCupom } from '../../utils/impressao';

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

export default function PDVIndex({ mesa, pedido, pedidos: todasComandas, cardapio, categorias }) {
    const { props } = usePage();
    // Seletor de comanda ativa (para múltiplas comandas)
    const [activePedidoId, setActivePedidoId] = useState(pedido?.id);
    // A comanda atualmente exibida no painel direito
    const activePedido = todasComandas?.find(p => p.id === activePedidoId) || pedido;

    // ── Estado local para respostas JSON (evita reload completo da página) ──
    const [pedidoItens, setPedidoItens] = useState(activePedido?.itens || []);

    // Sincroniza estado local quando troca de comanda
    useEffect(() => {
        setPedidoItens(activePedido?.itens || []);
    }, [activePedidoId, activePedido?.id]);

    // Atualiza estado local a partir de resposta JSON do servidor
    const atualizarPedidoLocal = (data) => {
        if (data?.pedido) {
            setPedidoItens(data.pedido.itens || []);
        }
    };

    const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.content;
    const headersJson = () => ({
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': csrfToken(),
        'Accept': 'application/json',
    });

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

    // Impressão térmica via servidor (para impressora de rede)
    const [imprimindoConferencia, setImprimindoConferencia] = useState(false);
    const [imprimindoComanda, setImprimindoComanda] = useState(false);

    const handleImprimirConferencia = async () => {
        if (itensSemCancelamento.length === 0) return;
        setImprimindoConferencia(true);
        const { empresa } = props;
        const taxaAtiva = empresa?.taxa_servico_ativa_padrao ?? true;
        const percTaxa = parseFloat(empresa?.taxa_servico ?? 10) / 100;
        const taxaCalculada = taxaAtiva ? subtotalAtivo * percTaxa : 0;
        
        const couvertAtivo = empresa?.couvert_ativo ?? false;
        const couvertCalculado = couvertAtivo ? parseFloat(empresa?.couvert_valor ?? 0) : 0;
        
        const totalCalculado = subtotalAtivo + taxaCalculada + couvertCalculado;

        try {
            const resp = await fetch(route('impressao.conta'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
                body: JSON.stringify({ pedido_id: activePedido.id }),
            });
            const data = await resp.json();
            if (!data.sucesso) {
                // Fallback: impressão no browser se impressora não configurada
                imprimirCupom('conferencia', activePedido, mesa, props.empresa, {
                    subtotal: subtotalAtivo, taxaServico: taxaCalculada, couvert: couvertCalculado, desconto: 0, total: totalCalculado
                });
            }
        } catch {
            // Fallback: impressão no browser
            imprimirCupom('conferencia', activePedido, mesa, props.empresa, {
                subtotal: subtotalAtivo, taxaServico: taxaCalculada, couvert: couvertCalculado, desconto: 0, total: totalCalculado
            });
        } finally {
            setImprimindoConferencia(false);
        }
    };

    const handleImprimirComandaSetor = async () => {
        if (itensSemCancelamento.length === 0) return;
        setImprimindoComanda(true);
        try {
            const resp = await fetch(route('impressao.comanda'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                },
                body: JSON.stringify({ pedido_id: activePedido.id }),
            });
            const data = await resp.json();
            if (!data.sucesso) {
                alert('⚠️ Nenhuma impressora de setor configurada. Acesse Configurações → Impressoras.');
            }
        } catch {
            alert('Erro ao conectar com a impressora.');
        } finally {
            setImprimindoComanda(false);
        }
    };

    // Filter products
    const filteredProducts = cardapio.filter(item => {
        const termo = searchTerm.toLowerCase();
        const matchesSearch = 
            item.nome.toLowerCase().includes(termo) ||
            (item.codigo && item.codigo.toLowerCase().includes(termo));
        const catNome = item.categoria?.nome || item.categoria || '';
        const matchesCategory = activeCategory === 'Todos' || 
            (catNome && activeCategory && catNome.toLowerCase().trim() === activeCategory.toLowerCase().trim());
        return matchesSearch && matchesCategory;
    });

    // Subtotal calculations — usa estado local (sem reload da página)
    const itensSemCancelamento = pedidoItens.filter(i => !i.cancelado_em) || [];
    const subtotalAtivo = itensSemCancelamento.reduce((acc, i) => acc + parseFloat(i.valor_total), 0);
    
    // Only used to display on screen if needed, actual calculations for print happen above
    const taxaServico = (props.empresa?.taxa_servico_ativa_padrao !== false) 
        ? subtotalAtivo * (parseFloat(props.empresa?.taxa_servico ?? 10) / 100) 
        : 0;
    const couvertAtivo = props.empresa?.couvert_ativo ?? false;
    const couvertCalculado = couvertAtivo ? parseFloat(props.empresa?.couvert_valor ?? 0) : 0;
    const totalComTaxa = subtotalAtivo + taxaServico + couvertCalculado;

    // Actions
    const openAddItemModal = (produto) => {
        setAddItemModal({ open: true, produto, quantidade: 1, modificacao: '' });
    };

    const handleAddItem = async () => {
        if (!addItemModal.produto) return;
        try {
            const resp = await fetch(route('pdv.adicionar', pedido.id), {
                method: 'POST',
                headers: headersJson(),
                body: JSON.stringify({
                    item_id: addItemModal.produto.id,
                    quantidade: addItemModal.quantidade,
                    observacoes: addItemModal.modificacao,
                }),
            });
            const data = await resp.json();
            if (!resp.ok || !data.success) {
                alert(data.message || 'Erro ao adicionar item');
                return;
            }
            atualizarPedidoLocal(data);
            setAddItemModal({ open: false, produto: null, quantidade: 1, modificacao: '' });
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro de conexão ao adicionar item');
        }
    };

    const handleUpdateItemQuantity = async (item, delta) => {
        const novaQuantidade = item.quantidade + delta;
        if (novaQuantidade <= 0) {
            setRemoveModal({ open: true, item });
            return;
        }
        try {
            const resp = await fetch(route('pdv.update-quantidade', item.id), {
                method: 'PUT',
                headers: headersJson(),
                body: JSON.stringify({ quantidade: novaQuantidade }),
            });
            const data = await resp.json();
            if (!resp.ok || !data.success) {
                alert(data.message || 'Erro ao atualizar quantidade');
                return;
            }
            atualizarPedidoLocal(data);
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro de conexão ao atualizar quantidade');
        }
    };

    const openEditModificacao = (item) => {
        setEditModificacaoModal({ open: true, item, modificacao: item.observacoes || '' });
    };

    const handleSaveModificacao = async () => {
        if (!editModificacaoModal.item) return;
        try {
            const resp = await fetch(route('pdv.update-item', editModificacaoModal.item.id), {
                method: 'PUT',
                headers: headersJson(),
                body: JSON.stringify({ observacoes: editModificacaoModal.modificacao }),
            });
            const data = await resp.json();
            if (!resp.ok || !data.success) {
                alert(data.message || 'Erro ao salvar observação');
                return;
            }
            atualizarPedidoLocal(data);
            setEditModificacaoModal({ open: false, item: null, modificacao: '' });
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro de conexão ao salvar observação');
        }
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

    const confirmCancelItem = async () => {
        if (!cancelItemModal.item) return;
        try {
            const resp = await fetch(route('pdv.cancelar-item', cancelItemModal.item.id), {
                method: 'POST',
                headers: headersJson(),
                body: JSON.stringify({ motivo: cancelItemModal.motivo }),
            });
            const data = await resp.json();
            if (!resp.ok || !data.success) {
                alert(data.message || 'Erro ao cancelar item');
                return;
            }
            atualizarPedidoLocal(data);
            setCancelItemModal({ open: false, item: null, motivo: '' });
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro de conexão ao cancelar item');
        }
    };

    const confirmRemoveItem = async () => {
        if (!removeModal.item) return;
        try {
            const resp = await fetch(route('pdv.cancelar-item', removeModal.item.id), {
                method: 'POST',
                headers: headersJson(),
                body: JSON.stringify({ motivo: 'Cancelado pelo operador' }),
            });
            const data = await resp.json();
            if (!resp.ok || !data.success) {
                alert(data.message || 'Erro ao remover item');
                return;
            }
            atualizarPedidoLocal(data);
            setRemoveModal({ open: false, item: null });
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro de conexão ao remover item');
        }
    };

    const handleFaturar = () => {
        if (itensSemCancelamento.length === 0) {
            alert('A comanda está vazia.');
            return;
        }
        setFechamentoModalOpen(true);
    };

    const handleFechamentoSucesso = () => {
        setFechamentoModalOpen(false);
        // O redirect do backend (Inertia) controla a navegação:
        // - Se ainda há comandas → recarrega o PDV desta mesa
        // - Se era a última → vai para lista de mesas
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

    const handleMoveItems = async (mesaDestinoId) => {
        if (selectedItems.length === 0) {
            alert('Selecione pelo menos um item para mover.');
            return;
        }
        try {
            const resp = await fetch(route('pedidos.mover-itens', pedido.id), {
                method: 'POST',
                headers: headersJson(),
                body: JSON.stringify({
                    mesa_destino_id: mesaDestinoId,
                    itens: selectedItems,
                }),
            });
            const data = await resp.json();
            if (!resp.ok || !data.success) {
                alert(data.message || 'Erro ao mover itens');
                return;
            }
            if (data.pedido) {
                // Ainda restam itens neste pedido → atualiza estado local
                atualizarPedidoLocal(data);
                setMoveModal({ open: false });
                setSelectedItems([]);
                if (data.message) alert(data.message);
            } else if (data.redirect) {
                // Todos os itens foram movidos → redireciona para lista de mesas
                if (data.message) alert(data.message);
                router.visit(data.redirect);
            }
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro de conexão ao mover itens');
        }
    };

    const mesasDisponiveis = (props.mesas || []).filter(m => m.id !== mesa.id && m.status !== 'reservada');

    // Helpers para extrair nome e cor da categoria de forma segura
    const getCategoriaNome = (item) => {
        if (item.categoria?.nome) return item.categoria.nome;
        if (typeof item.categoria === 'string') return item.categoria;
        return null;
    };
    const getCategoriaCor = (item) => {
        return item.categoria?.cor || '#6B7280';
    };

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
            <div className="flex-1 flex flex-col pt-4 pl-4 pb-4 min-w-0 min-h-0">
                
                {/* Header */}
                <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm mb-4">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.post(route('pdv.sair', mesa.id))} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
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
                        className={`px-5 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${activeCategory === 'Todos' ? 'bg-gray-800 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                    >
                        Todos
                    </button>
                    {categorias.map(cat => (
                        <button 
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.nome)}
                            className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors flex items-center gap-2 ${activeCategory === cat.nome ? 'bg-gray-800 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                        >
                            <span 
                                className="w-3 h-3 rounded-full flex-shrink-0"
                                style={{ backgroundColor: cat.cor || '#6B7280' }}
                            />
                            {cat.nome}
                        </button>
                    ))}
                </div>

                {/* Products Grid — scroll container separado do grid para evitar colapso */}
                <div className="flex-1 min-h-0 overflow-y-auto">
                    <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 pb-4 content-start">
                        {filteredProducts.map(produto => (
                            <div
                                key={produto.id}
                                className="bg-white border border-gray-200 flex flex-col overflow-hidden group cursor-pointer hover:shadow-md hover:border-gray-300 transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cobalt-500"
                                onClick={() => openAddItemModal(produto)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAddItemModal(produto); } }}
                            >
                                {/* Imagem com altura fixa — nunca colapsa */}
                                <div className="relative w-full h-[150px] bg-gray-100 overflow-hidden flex-shrink-0">
                                    {produto.imagem ? (
                                        <img
                                            src={`/${produto.imagem}`}
                                            alt={produto.nome}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            loading="lazy"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                                            <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                                            </svg>
                                        </div>
                                    )}
                                    {produto.tipo === 'combo' && (
                                        <span className="absolute top-1.5 right-1.5 bg-orange-500 text-white text-[9px] font-bold px-1.5 py-0.5">
                                            COMBO
                                        </span>
                                    )}
                                </div>

                                {/* Info section */}
                                <div className="p-2 flex flex-col gap-1 flex-1">
                                    <h3 className="font-semibold text-gray-900 text-[13px] leading-tight line-clamp-2 min-h-[2.5em]">
                                        {produto.nome}
                                    </h3>
                                    {/* Badge de categoria — mesmo estilo dos cards de cadastro */}
                                    {getCategoriaNome(produto) && (
                                        <span
                                            className="inline-flex items-center self-start px-2 py-0.5 rounded-full text-[10px] font-medium text-white leading-tight"
                                            style={{ backgroundColor: getCategoriaCor(produto) }}
                                        >
                                            {getCategoriaNome(produto)}
                                        </span>
                                    )}
                                    {produto.tipo === 'combo' && produto.itens_combo_nomes?.length > 0 && (
                                        <p className="text-orange-500 text-[10px] leading-tight line-clamp-1">
                                            {produto.itens_combo_nomes.slice(0, 2).join(' + ')}{produto.itens_combo_nomes.length > 2 ? ' +' : ''}
                                        </p>
                                    )}
                                    <div className="flex items-center justify-between mt-auto pt-1">
                                        <span className="text-gray-800 font-bold text-[13px]">
                                            R$ {parseFloat(produto.preco).toFixed(2)}
                                        </span>
                                        <button
                                            className="flex items-center gap-1 border border-orange-400 text-orange-500 hover:bg-orange-500 hover:text-white text-[11px] font-semibold px-2 py-1 transition-colors duration-150"
                                            onClick={(e) => { e.stopPropagation(); openAddItemModal(produto); }}
                                            tabIndex={-1}
                                            aria-label={`Adicionar ${produto.nome}`}
                                        >
                                            <Plus className="w-3 h-3" />
                                            Add
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Panel - Comanda (Cart) */}
            <div className="w-[400px] bg-white shadow-xl flex flex-col m-4 rounded-xl border border-gray-100 overflow-hidden z-10">
                <div className="bg-gray-800 text-white p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShoppingCart className="w-5 h-5" />
                        <h2 className="font-bold text-lg">
                            {activePedido?.comanda_nome || `Comanda ${activePedido?.comanda_numero || 1}`}
                        </h2>
                    </div>
                    <span className="bg-gray-700 px-3 py-1 rounded-lg text-sm font-medium">
                        {itensSemCancelamento.length} {itensSemCancelamento.length === 1 ? 'item' : 'itens'}
                    </span>
                </div>

                {/* Seletor de Comandas — aparece quando há múltiplas */}
                {todasComandas?.length > 1 && (
                    <div className="flex overflow-x-auto border-b border-gray-100 bg-gray-50">
                        {todasComandas.map(c => (
                            <button
                                key={c.id}
                                onClick={() => setActivePedidoId(c.id)}
                                className={`flex-shrink-0 px-3 py-2 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                                    c.id === activePedidoId
                                        ? 'border-violet-500 text-violet-700 bg-violet-50'
                                        : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                            >
                                {c.comanda_nome || `Comanda ${c.comanda_numero}`}
                                <span className="ml-1 text-gray-400">
                                    R$ {parseFloat(c.total || 0).toFixed(2)}
                                </span>
                            </button>
                        ))}
                    </div>
                )}

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {itensSemCancelamento.length === 0 && pedidoItens.filter(i => i.cancelado_em).length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                            <ShoppingCart className="w-12 h-12 mb-3 opacity-20" />
                            <p>Comanda vazia</p>
                        </div>
                    ) : (
                        pedidoItens.map(item => (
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
                            <span>R$ {subtotalAtivo.toFixed(2)}</span>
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

                    <div className="grid grid-cols-12 gap-2">
                        <button 
                            onClick={handleImprimirConferencia}
                            disabled={itensSemCancelamento.length === 0 || imprimindoConferencia}
                            className={`col-span-4 w-full py-2.5 rounded-lg flex items-center justify-center gap-1.5 font-medium text-sm transition-all shadow-sm border-2 border-gray-200 ${itensSemCancelamento.length === 0 || imprimindoConferencia ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50 active:scale-95'}`}
                        >
                            <Printer className="w-4 h-4" />
                            {imprimindoConferencia ? '...' : 'Conferência'}
                        </button>

                        <button 
                            onClick={handleFaturar}
                            disabled={itensSemCancelamento.length === 0}
                            className={`col-span-8 w-full py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-white font-medium text-sm transition-all shadow-sm ${itensSemCancelamento.length === 0 ? 'bg-gray-300 cursor-not-allowed' : 'bg-emerald-500 hover:bg-emerald-600 hover:shadow-md active:scale-95'}`}
                        >
                            <Receipt className="w-4 h-4" />
                            Fechar Conta [F2]
                        </button>
                    </div>

                    {itensSemCancelamento.length > 0 && (
                        <div className="grid grid-cols-2 gap-2 mt-3">
                            <button 
                                onClick={handleImprimirComandaSetor}
                                disabled={imprimindoComanda}
                                className="w-full py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-white font-medium text-sm transition-all shadow-sm bg-gray-700 hover:bg-gray-800 disabled:opacity-50"
                            >
                                <Printer className="w-4 h-4" />
                                {imprimindoComanda ? 'Imprimindo...' : 'Impr. Setor'}
                            </button>
                            <button 
                                onClick={openMoveModal}
                                className="w-full py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-white font-medium text-sm transition-all shadow-sm bg-blue-500 hover:bg-blue-600"
                            >
                                <ArrowRightLeft className="w-4 h-4" />
                                Mover Itens
                            </button>
                            {pedidoItens.length > 0 && (
                                <button 
                                    onClick={() => setCancelModalOpen(true)}
                                    className="w-full col-span-2 py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-white font-medium text-sm transition-all shadow-sm bg-red-500 hover:bg-red-600"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Cancelar Pedido
                                </button>
                            )}
                        </div>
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
                                {pedidoItens.map(item => (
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
                pedido={{
                    ...activePedido,
                    itens: pedidoItens,
                }}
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
                                {pedidoItens.length} itens serão removidos e a mesa será liberada.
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
                pedido={activePedido}
                mesa={mesa}
            />
        </div>
    );
}
