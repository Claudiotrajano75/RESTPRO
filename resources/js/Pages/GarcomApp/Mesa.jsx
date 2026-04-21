import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { 
    ArrowLeft, ShoppingCart, Plus, Minus, Trash2, 
    Send, Check, X, AlertCircle, Volume2, ChefHat, Wine
} from 'lucide-react';

export default function Mesa(props) {
    const { mesa, pedido, categorias, garcomLogado, atendenteAtual, atendente } = props;
    
    const [categoriaAtiva, setCategoriaAtiva] = useState('Todos');
    const [busca, setBusca] = useState('');
    const [mostrarCarrinho, setMostrarCarrinho] = useState(false);
    const [quantidades, setQuantidades] = useState({});
    const [novoItem, setNovoItem] = useState(null);
    const [itemAdicionado, setItemAdicionado] = useState(null);
    const [loading, setLoading] = useState(false);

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

    const carrinho = pedido?.itens || [];

    useEffect(() => {
        if (window.Echo) {
            const channel = window.Echo.channel('kds.cozinha');
            channel.listen('.pedido.atualizado', (data) => {
                if (data.item?.setor === 'cozinha' || data.item?.setor === 'bar') {
                    playNotificationSound();
                    setNovoItem(data);
                    setTimeout(() => setNovoItem(null), 3000);
                    router.reload({ only: ['pedido'] });
                }
            });

            const channelBar = window.Echo.channel('kds.bar');
            channelBar.listen('.pedido.atualizado', (data) => {
                playNotificationSound();
                setNovoItem(data);
                setTimeout(() => setNovoItem(null), 3000);
                router.reload({ only: ['pedido'] });
            });

            return () => {
                channel.stopListening('.pedido.atualizado');
                channelBar.stopListening('.pedido.atualizado');
            };
        }
    }, []);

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
            produtos = produtos.filter(p => p.nome.toLowerCase().includes(buscaLower));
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
        const qtd = quantidades[produto.id] || 1;
        
        setItemAdicionado({ nome: produto.nome, quantidade: qtd });
        
        router.post(route('garcom.app.adicionar', pedido.id), {
            item_id: produto.id,
            quantidade: qtd
        }, {
            preserveScroll: true,
            onSuccess: () => {
                window.location.reload();
            },
            onError: () => {
                alert('Erro ao adicionar item');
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
                    <a href={route('garcom.app.index')} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                        <ArrowLeft className="w-6 h-6" />
                    </a>
                    <div className="flex-1">
                        <h1 className="font-bold text-xl">Mesa {mesa.numero_mesa}</h1>
                        <p className="text-xs text-violet-200">
                            {mesa.capacidade} lugares • {getTotalItens()} itens no pedido
                        </p>
                    </div>
                    <button 
                        onClick={() => setMostrarCarrinho(true)}
                        className="relative p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors"
                    >
                        <ShoppingCart className="w-6 h-6" />
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold shadow-lg">
                            {getTotalItens()}
                        </span>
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
                                    <h3 className="font-bold text-sm text-gray-800 truncate">{produto.nome}</h3>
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
                                    <p className="text-xs text-gray-500">{totalItens} itens</p>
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
        </div>
    );
}
