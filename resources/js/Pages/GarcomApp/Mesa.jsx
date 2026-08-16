import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { 
    ArrowLeft, ShoppingCart, Plus, Minus, Trash2, 
    Send, Check, X, AlertCircle, Volume2, ChefHat, Wine, MessageSquare, Printer
} from 'lucide-react';
import ComandaPrintModal from '@/Components/ComandaPrintModal';
import QuantityStepper from '@/Components/QuantityStepper';
import { imprimirCupom } from '@/utils/impressao';

export default function Mesa(props) {
    const { mesa, pedido, categorias, garcomLogado, atendenteAtual, atendente, comandasCount = 1 } = props;
    const labelComanda = pedido?.comanda_nome || `Comanda ${pedido?.comanda_numero || 1}`;
    const backHref = route('garcom.app.mesa', mesa.id);
    
    const [categoriaAtiva, setCategoriaAtiva] = useState('Todos');
    const [busca, setBusca] = useState('');
    const [mostrarCarrinho, setMostrarCarrinho] = useState(false);
    const [quantidades, setQuantidades] = useState({});
    const [novoItem, setNovoItem] = useState(null);
    const [itemAdicionado, setItemAdicionado] = useState(null);
    const [loading, setLoading] = useState(false);
    const [obsModal, setObsModal] = useState(null);
    const [observacao, setObservacao] = useState('');
    const [printModalOpen, setPrintModalOpen] = useState(false);
    const [imprimindoComanda, setImprimindoComanda] = useState(false);

    useEffect(() => {
        if (categorias?.length > 0 && !categoriaAtiva) {
            setCategoriaAtiva(categorias[0].nome);
        }
    }, [categorias]);

    useEffect(() => {
        if (itemAdicionado) {
            const timer = setTimeout(() => setItemAdicionado(null), 1500);
            return () => clearTimeout(timer);
        }
    }, [itemAdicionado]);

    // Filtrar itens cancelados do carrinho
    const carrinho = pedido?.itens?.filter(i => !i.cancelado_em) || [];

    // ── Impressão ────────────────────────────────────────────────────────────

    const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.content;

    // Impressão via servidor (impressora térmica de rede)
    // Usa a rota garcom.app.imprimir — pública, sem exigir auth Laravel
    const handleImprimirComandaSetor = async () => {
        if (!pedido?.id || carrinho.length === 0) return;
        setImprimindoComanda(true);
        try {
            const resp = await fetch(route('garcom.app.imprimir', pedido.id), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken(),
                },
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

    // O app do garçom (sem auth Laravel) não escuta o KDS em tempo real
    // — o KDS é privado por empresa e exige autenticação. O fluxo do garçom
    // mobile é guiado pelos polls de Inertia em outras páginas e por ações
    // explícitas (enviar item, conferir). Isso evita vazamento entre empresas.

    const playNotificationSound = () => {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 880;
            oscillator.type = 'sine';
            gainNode.gain.value = 0.3;
            
            oscillator.start();
            setTimeout(() => {
                oscillator.frequency.value = 1100;
            }, 100);
            setTimeout(() => {
                oscillator.stop();
                audioContext.close();
            }, 200);
        } catch (e) {}
    };

    const getTodosProdutos = () => {
        return categorias?.flatMap(c => c.itens) || [];
    };

    const getProdutosDaCategoria = (categoriaNome) => {
        let produtos;
        if (categoriaNome === 'Todos') {
            produtos = getTodosProdutos();
        } else {
            const cat = categorias?.find(c => c.nome === categoriaNome);
            produtos = cat?.itens || [];
        }
        
        if (busca.trim()) {
            const buscaLower = busca.toLowerCase();
            produtos = produtos.filter(p => 
                p.nome.toLowerCase().includes(buscaLower) || 
                (p.codigo && String(p.codigo).toLowerCase().includes(buscaLower))
            );
        }
        
        return produtos;
    };

    const getTotalItens = () => {
        return carrinho.reduce((acc, item) => acc + (item.quantidade || 1), 0) || 0;
    };

    const getQuantidade = (itemId) => {
        const noCarrinho = carrinho.find(c => c.item_id === itemId);
        return noCarrinho?.quantidade || 0;
    };

    const adicionarAoCarrinho = (produto) => {
        if (!atendenteAtual) return;

        const qtd = quantidades[produto.id] || 1;
        setObsModal({ id: produto.id, nome: produto.nome, qtd, preco: parseFloat(produto.preco) || 0 });
        setObservacao('');
    };

    const confirmarAdicao = () => {
        if (loading) return;
        setLoading(true);
        router.post(route('garcom.app.adicionar', pedido.id), {
            item_id: obsModal.id,
            quantidade: obsModal.qtd,
            observacoes: observacao.trim() || null,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setItemAdicionado({ nome: obsModal.nome, quantidade: obsModal.qtd });
                setObsModal(null);
                router.reload({ only: ['pedido'] });
            },
            onError: () => {
                alert('Erro ao adicionar item');
                setObsModal(null);
            },
            onFinish: () => {
                setLoading(false);
            }
        });
    };

    const removerDoCarrinho = (itemId) => {
        const item = carrinho.find(c => c.id === itemId);
        if (item) {
            router.delete(route('garcom.app.remover', item.id), {
                preserveScroll: true,
                onSuccess: () => router.reload({ only: ['pedido'] })
            });
        }
    };

    const totalPedido = pedido?.itens?.reduce((acc, item) => acc + (item.quantidade * item.preco_unitario), 0) || 0;

    // Totais exibidos na modal de observações — excluem itens cancelados
    // (mesma lógica do backend em atualizarTotalPedido) e projetam o valor
    // do item que está sendo adicionado em tempo real.
    const totalComandaAtual = carrinho.reduce((acc, item) => acc + (item.quantidade * item.preco_unitario), 0) || 0;
    const totalComandaProjetado = obsModal
        ? totalComandaAtual + (obsModal.preco * obsModal.qtd)
        : totalComandaAtual;

    const itensProntos = pedido?.itens?.filter(i => i.status_kds === 'pronto').length || 0;

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col">
            <Head title={`Mesa ${mesa.numero_mesa}`} />

            {/* Notificação de Item Pronto */}
            {novoItem && (
                <div className="fixed inset-0 z-[200] pointer-events-none">
                    <div className="absolute top-20 left-4 right-4 bg-green-500 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce">
                        <Check className="w-6 h-6 text-white" />
                        <div className="flex-1">
                            <div className="font-bold text-white">PRONTO!</div>
                            <div className="text-sm text-green-100">
                                Mesa {novoItem.mesa_numero} - {novoItem.item?.quantidade}x {novoItem.item?.nome}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Notificação de Item Adicionado */}
            {itemAdicionado && (
                <div className="fixed inset-0 z-[200] pointer-events-none">
                    <div className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-green-500 px-4 py-2 rounded-full shadow-2xl flex items-center gap-2 animate-pulse">
                        <Check className="w-4 h-4 text-white" />
                        <span className="font-bold text-white text-sm">
                            {itemAdicionado.quantidade}x {itemAdicionado.nome}
                        </span>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className="bg-gradient-to-r from-violet-600 to-purple-600 text-white px-4 py-4 sticky top-0 z-40 shadow-lg">
                <div className="flex items-center gap-3">
                    <a href={backHref} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                        <ArrowLeft className="w-6 h-6" />
                    </a>
                    <div className="flex-1">
                        <h1 className="font-bold text-xl">Mesa {mesa.numero_mesa}</h1>
                        <p className="text-xs text-violet-200">
                            {labelComanda} • {getTotalItens()} itens
                        </p>
                    </div>
                    {/* Botão Imprimir Comanda (abre modal por setor) */}
                    {carrinho.length > 0 && (
                        <button
                            onClick={() => setPrintModalOpen(true)}
                            className="relative p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors"
                            title="Imprimir Comanda"
                        >
                            <Printer className="w-6 h-6" />
                        </button>
                    )}
                    <button 
                        onClick={() => setMostrarCarrinho(true)}
                        className="relative p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors"
                    >
                        <ShoppingCart className="w-6 h-6" />
                        {getTotalItens() > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold shadow-lg">
                                {getTotalItens()}
                            </span>
                        )}
                    </button>
                </div>

                {/* Alert se não for o atendente atual */}
                {!atendenteAtual && atendente && (
                    <div className="mt-3 bg-amber-500 rounded-xl px-4 py-2 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5" />
                        <span className="text-sm font-medium">
                            Mesa sendo atendida por: <strong>{atendente.name}</strong>
                        </span>
                    </div>
                )}

                {/* Itens Prontos */}
                {itensProntos > 0 && (
                    <div className="mt-3 bg-green-500 rounded-xl px-4 py-2 flex items-center gap-2 animate-pulse">
                        <Check className="w-5 h-5" />
                        <span className="font-bold">{itensProntos} item(ns) pronto(s) para servir!</span>
                    </div>
                )}
            </header>

            {/* Busca */}
            <div className="bg-white px-4 py-3 border-b border-gray-100">
                <input
                    type="text"
                    placeholder="Buscar produto..."
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-violet-500 focus:outline-none"
                />
            </div>

            {/* Categorias */}
            <div className="bg-white px-4 py-3 overflow-x-auto shadow-sm border-b border-gray-100">
                <div className="flex gap-2 min-w-max">
                    <button
                        key="todos"
                        onClick={() => setCategoriaAtiva('Todos')}
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap shadow-sm ${
                            categoriaAtiva === 'Todos' 
                                ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-lg' 
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        Todos
                    </button>
                    {categorias?.map((cat, index) => {
                        const catIndex = index;
                        return (
                            <button
                                key={cat.id}
                                onClick={() => setCategoriaAtiva(cat.nome)}
                                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap shadow-sm ${
                                    categoriaAtiva === cat.nome 
                                        ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-lg' 
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {cat.nome}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Produtos */}
            <main className="flex-1 p-4 pb-32">
                <div className="grid grid-cols-2 gap-3">
                    {getProdutosDaCategoria(categoriaAtiva).map(produto => {
                        const qtdNoCarrinho = getQuantidade(produto.id);
                        
                        return (
                            <div key={produto.id} className="bg-white rounded-2xl overflow-hidden shadow-md border border-gray-100 active:scale-[0.98] transition-transform">
                                <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 relative">
                                    {produto.imagem ? (
                                        <img src={`/${produto.imagem}`} alt={produto.nome} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            {produto.setor === 'bar' ? (
                                                <Wine className="w-16 h-16 text-gray-300" />
                                            ) : (
                                                <ChefHat className="w-16 h-16 text-gray-300" />
                                            )}
                                        </div>
                                    )}
                                    <span className="absolute top-2 left-2 text-xs font-bold px-2 py-1 rounded-full bg-white/90 text-gray-700 shadow">
                                        {produto.setor === 'bar' ? '🍸' : '🍳'}
                                    </span>
                                    {qtdNoCarrinho > 0 && (
                                        <span className="absolute top-2 right-2 bg-violet-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shadow-lg">
                                            {qtdNoCarrinho}
                                        </span>
                                    )}
                                </div>
                                <div className="p-3">
                                    <div className="flex items-center gap-1.5 mb-1">
                                        {produto.codigo && (
                                            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-violet-100 text-violet-700 rounded-md shrink-0">
                                                #{produto.codigo}
                                            </span>
                                        )}
                                        <h3 className="font-bold text-sm text-gray-800 truncate flex-1">{produto.nome}</h3>
                                    </div>
                                    <p className="text-xl font-black text-emerald-600 mt-1">
                                        R$ {parseFloat(produto.preco).toFixed(2).replace('.', ',')}
                                    </p>
                                    
                                    {atendenteAtual ? (
                                        <button
                                            onClick={() => adicionarAoCarrinho(produto)}
                                            className={`w-full mt-3 py-2.5 rounded-xl font-semibold transition-all active:scale-95 flex items-center justify-center gap-2 ${
                                                qtdNoCarrinho > 0 
                                                    ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-lg' 
                                                    : 'bg-gradient-to-r from-gray-800 to-gray-900 text-white'
                                            }`}
                                        >
                                            <Plus className="w-4 h-4" />
                                            {qtdNoCarrinho > 0 ? `${qtdNoCarrinho}x Adicionado` : 'Adicionar'}
                                        </button>
                                    ) : (
                                        <div className="w-full mt-3 py-2.5 rounded-xl font-semibold bg-gray-200 text-gray-500 text-center text-sm">
                                            Mesa em uso
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </main>

            {/* Modal Observações */}
            {obsModal && (
                <div className="fixed inset-0 z-[60] flex items-end justify-center">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setObsModal(null)} />
                    <div className="relative bg-white w-full max-w-lg rounded-t-3xl p-6 shadow-2xl">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">{obsModal.nome}</h2>
                                <p className="text-sm text-slate-500">R$ {obsModal.preco.toFixed(2).replace('.', ',')} cada</p>
                            </div>
                            <button onClick={() => setObsModal(null)} className="p-2 hover:bg-slate-100 rounded-xl">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>

                        {/* Quantidade */}
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Quantidade
                            </label>
                            <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-3">
                                <QuantityStepper
                                    value={obsModal.qtd}
                                    onChange={(qtd) => setObsModal({ ...obsModal, qtd })}
                                    min={1}
                                    max={99}
                                />
                                <div className="text-right">
                                    <p className="text-xs text-slate-500">Total</p>
                                    <p className="text-xl font-black text-emerald-600">
                                        R$ {(obsModal.preco * obsModal.qtd).toFixed(2).replace('.', ',')}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Observações (opcional)
                            </label>
                            <textarea
                                value={observacao}
                                onChange={(e) => setObservacao(e.target.value)}
                                placeholder="ex: sem cebola, bem passado, ponto da carne..."
                                className="w-full px-4 py-3 bg-slate-100 rounded-xl text-base focus:ring-2 focus:ring-violet-500 focus:outline-none resize-none"
                                rows={3}
                                maxLength={255}
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        confirmarAdicao();
                                    }
                                }}
                            />
                        </div>

                        <div className="mb-4">
                            <p className="text-xs font-semibold text-slate-600 mb-2">Modificações rápidas:</p>
                            <div className="flex flex-wrap gap-2">
                                {['Sem cebola', 'Sem alho', 'Bem passado', 'Mal passado', 'Sem sal', 'Extra bacon', 'Sem queijo', 'Sem gelo'].map((mod) => (
                                    <button
                                        key={mod}
                                        onClick={() => {
                                            setObservacao(prev => prev ? `${prev}, ${mod}` : mod);
                                        }}
                                        className="px-3 py-1.5 bg-slate-100 hover:bg-violet-100 text-slate-700 hover:text-violet-700 rounded-full text-xs font-medium transition-colors"
                                    >
                                        {mod}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Total da comanda em tempo real */}
                        <div className="mb-4 bg-slate-50 rounded-2xl p-4 space-y-2">
                            <div className="flex items-center justify-between text-sm text-slate-500">
                                <span>Total atual da comanda</span>
                                <span className="font-semibold text-slate-700">
                                    R$ {totalComandaAtual.toFixed(2).replace('.', ',')}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-sm text-slate-500">
                                <span>Este item ({obsModal.qtd}x)</span>
                                <span className="font-semibold text-emerald-600">
                                    + R$ {(obsModal.preco * obsModal.qtd).toFixed(2).replace('.', ',')}
                                </span>
                            </div>
                            <div className="border-t border-slate-200 pt-2 flex items-center justify-between">
                                <span className="font-bold text-slate-800">Total da comanda</span>
                                <span className="font-black text-xl text-emerald-600">
                                    R$ {totalComandaProjetado.toFixed(2).replace('.', ',')}
                                </span>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setObservacao('');
                                    confirmarAdicao();
                                }}
                                className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold"
                            >
                                Sem observações
                            </button>
                            <button
                                onClick={confirmarAdicao}
                                disabled={!obsModal || loading}
                                className={`flex-1 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                            >
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Enviando...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5" />
                                        Enviar
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Carrinho Slide-up */}
            {mostrarCarrinho && (
                <div className="fixed inset-0 z-50">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMostrarCarrinho(false)} />
                    <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
                        <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white rounded-t-3xl">
                            <div className="flex items-center gap-3">
                                <div className="bg-violet-100 p-2 rounded-xl">
                                    <ShoppingCart className="w-5 h-5 text-violet-600" />
                                </div>
                                <div>
                                    <h2 className="font-bold text-lg">Pedido da Mesa {mesa.numero_mesa}</h2>
                                    <p className="text-xs text-gray-500">{getTotalItens()} itens</p>
                                </div>
                            </div>
                            <button onClick={() => setMostrarCarrinho(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                                <X className="w-6 h-6 text-gray-500" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4">
                            {carrinho.length === 0 ? (
                                <div className="text-center py-12 text-gray-400">
                                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <ShoppingCart className="w-10 h-10 opacity-50" />
                                    </div>
                                    <p className="text-lg font-medium">Nenhum item no pedido</p>
                                    <p className="text-sm mt-1">Adicione produtos para visualizar aqui</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {carrinho.map(item => (
                                        <div key={item.id} className="flex items-center gap-3 bg-gradient-to-r from-gray-50 to-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-gray-800">{item.item?.nome || 'Item'}</h4>
                                                {item.observacoes && (
                                                    <p className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded-lg mt-1">
                                                        ⚠️ {item.observacoes}
                                                    </p>
                                                )}
                                                <p className="text-sm text-gray-500">
                                                    {item.quantidade}x • R$ {parseFloat(item.preco_unitario).toFixed(2).replace('.', ',')}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-emerald-600 text-lg">
                                                    R$ {parseFloat(item.valor_total).toFixed(2).replace('.', ',')}
                                                </p>
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                                    item.status_kds === 'pronto' ? 'bg-green-100 text-green-600' :
                                                    item.status_kds === 'em_preparo' ? 'bg-blue-100 text-blue-600' :
                                                    'bg-amber-100 text-amber-600'
                                                }`}>
                                                    {item.status_kds === 'pronto' ? 'PRONTO 🍽️' :
                                                     item.status_kds === 'em_preparo' ? 'PREPARANDO 🔥' : 'ENVIADO 📤'}
                                                </span>
                                            </div>
                                            {item.status_kds === 'pendente' && atendenteAtual && (
                                                <button
                                                    onClick={() => removerDoCarrinho(item.id)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="border-t border-gray-200 p-4 bg-white sticky bottom-0">
                            <div className="flex items-center justify-between mb-4">
                                <span className="font-bold text-lg">Total do Pedido:</span>
                                <span className="font-black text-3xl text-emerald-600">
                                    R$ {totalPedido.toFixed(2).replace('.', ',')}
                                </span>
                            </div>

                            {/* Botões de Impressão — mesmo padrão do PDV */}
                            {carrinho.length > 0 && (
                                <div className="grid grid-cols-2 gap-2 mb-3">
                                    <button
                                        onClick={() => { setMostrarCarrinho(false); setPrintModalOpen(true); }}
                                        className="py-2.5 rounded-xl flex items-center justify-center gap-1.5 text-white font-medium text-sm bg-gray-700 hover:bg-gray-800 transition-all shadow-sm"
                                    >
                                        <Printer className="w-4 h-4" />
                                        Comandas
                                    </button>
                                    <button
                                        onClick={handleImprimirComandaSetor}
                                        disabled={imprimindoComanda}
                                        className="py-2.5 rounded-xl flex items-center justify-center gap-1.5 text-white font-medium text-sm bg-violet-600 hover:bg-violet-700 disabled:opacity-50 transition-all shadow-sm"
                                    >
                                        <Printer className="w-4 h-4" />
                                        {imprimindoComanda ? 'Imprimindo...' : 'Impr. Setor'}
                                    </button>
                                </div>
                            )}

                            <div className="flex gap-3">
                                <a
                                    href={route('garcom.app.index')}
                                    className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold text-center hover:bg-gray-200 transition-colors"
                                >
                                    Voltar às Mesas
                                </a>
                                {atendenteAtual ? (
                                    <button
                                        onClick={() => setMostrarCarrinho(false)}
                                        className="flex-1 py-3 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                                    >
                                        Continuar Vendendo
                                    </button>
                                ) : (
                                    <div className="flex-1 py-3 bg-gray-200 text-gray-500 rounded-xl font-semibold text-center">
                                        Mesa em uso
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Comandas por Setor — mesmo componente do PDV e Balcão */}
            <ComandaPrintModal
                isOpen={printModalOpen}
                onClose={() => setPrintModalOpen(false)}
                pedido={pedido}
                mesa={mesa}
            />
        </div>
    );
}
