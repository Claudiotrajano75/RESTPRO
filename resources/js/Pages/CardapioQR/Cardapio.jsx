import { Head } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Plus, Minus, ChefHat, Clock, Bell, ArrowLeft, Trash2, Receipt, Users, Search, Volume2, CheckCircle } from 'lucide-react';
import axios from 'axios';
import OrderTimeline from '@/Components/OrderTimeline';
import { subscribeMesaQR, unsubscribeMesaQR } from '@/utils/realtime';

export default function CardapioQR({ mesa, empresa, categorias, pedidoAberto, comandas = [], codigo }) {
    const [carrinho, setCarrinho] = useState(() => {
        if (typeof window !== 'undefined') {
            const salvo = localStorage.getItem(`carrinho_${codigo}`);
            if (salvo) return JSON.parse(salvo);
        }
        return [];
    });
    const [mostrarCarrinho, setMostrarCarrinho] = useState(false);
    const [pedidoAtual, setPedidoAtual] = useState(pedidoAberto);
    const [mensagem, setMensagem] = useState('');
    const [categoriaAtiva, setCategoriaAtiva] = useState('todos');
    const [busca, setBusca] = useState('');
    const [produtoModal, setProdutoModal] = useState(null);
    const [quantidadeModal, setQuantidadeModal] = useState(1);
    const [observacoesModal, setObservacoesModal] = useState('');
    const [enviando, setEnviando] = useState(false);
    // PWA install prompt
    const [installPrompt, setInstallPrompt] = useState(null);
    const [showInstallBanner, setShowInstallBanner] = useState(false);
    // Se há mais de uma comanda, exige seleção antes de navegar no cardápio
    const [comandaSelecionada, setComandaSelecionada] = useState(
        comandas.length === 1 ? comandas[0] : null
    );

    // ─── Tempo real: Echo + notificações sonoras ─────────────────────────
    const [ultimoEvento, setUltimoEvento] = useState(null);
    const eventoTimerRef = useRef(null);

    /**
     * Toca um som suave de notificação quando o status do pedido muda.
     * Usa Web Audio API — não precisa de arquivo de áudio externo.
     */
    const playNotificationSound = () => {
        try {
            // Cria um novo AudioContext a cada chamada para evitar o estado
            // "suspended" que navegadores modernos impõem em contextos reutilizados.
            // Web Audio API sem gesto do usuário pode não tocar, mas é o
            // comportamento esperado — o som é um extra, não essencial.
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);

            oscillator.frequency.value = 660;
            oscillator.type = 'sine';
            gainNode.gain.value = 0.2;

            oscillator.start();
            setTimeout(() => { oscillator.frequency.value = 880; }, 150);
            setTimeout(() => { oscillator.frequency.value = 1046; }, 300);
            setTimeout(() => {
                oscillator.stop();
                ctx.close();
            }, 450);
        } catch (e) {
            // Audio não disponível — ignora silenciosamente
        }
    };

    /**
     * Inscreve no canal Echo da mesa para receber atualizações em tempo
     * real do status dos itens do pedido (criado → em_preparo → pronto → servido).
     */
    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (!window.Echo) return;
        if (!codigo) return;

        const channel = subscribeMesaQR(codigo);
        if (!channel) return;

        channel.listen('.item.status.changed', (data) => {
            if (!data || !data.item) return;

            // Mostra flash notification
            const acao = data.acao;
            const itemNome = data.item?.nome || 'Item';
            const qtd = data.item?.quantidade || 1;

            const statusLabel = {
                'criado': 'Recebido',
                'pendente': 'Pendente',
                'em_preparo': 'Preparando',
                'pronto': 'Pronto',
                'servido': 'Entregue',
            };

            setUltimoEvento({
                acao,
                label: statusLabel[acao] || acao,
                itemNome,
                quantidade: qtd,
            });

            // Toca som se o item ficou pronto
            if (acao === 'pronto') {
                playNotificationSound();
            }

            // Atualiza o pedido atual — faz merge do item recebido
            setPedidoAtual(prev => {
                if (!prev) return prev;

                const novosItens = (prev.itens || []).map(item => {
                    if (item.id === data.item.id) {
                        return {
                            ...item,
                            status_kds: data.item.status_kds,
                        };
                    }
                    return item;
                });

                return {
                    ...prev,
                    itens: novosItens,
                    total: data.pedido?.total ?? prev.total,
                };
            });

            // Auto-limpa flash após 4s
            if (eventoTimerRef.current) clearTimeout(eventoTimerRef.current);
            eventoTimerRef.current = setTimeout(() => {
                setUltimoEvento(null);
                eventoTimerRef.current = null;
            }, 4000);
        });

        return () => {
            channel.stopListening('.item.status.changed');
            unsubscribeMesaQR(codigo);
            if (eventoTimerRef.current) {
                clearTimeout(eventoTimerRef.current);
            }
        };
    }, [codigo]);

    // Captura o evento de "instalar app" do navegador. Mostra um banner
    // discreto sugerindo "Adicionar à Tela Inicial" para o cliente abrir
    // o cardapio em modo standalone (sem barra do navegador) na proxima vez.
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const jaDispensou = localStorage.getItem(`cardapio_install_dismissed_${codigo}`);
        const jaStandalone = window.matchMedia('(display-mode: standalone)').matches
            || window.navigator.standalone === true;
        if (jaStandalone || jaDispensou) return;

        const handler = (e) => {
            e.preventDefault();
            setInstallPrompt(e);
            setShowInstallBanner(true);
        };
        window.addEventListener('beforeinstallprompt', handler);
        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, [codigo]);

    const handleInstall = async () => {
        if (!installPrompt) return;
        installPrompt.prompt();
        const result = await installPrompt.userChoice;
        if (result.outcome === 'accepted' || result.outcome === 'dismissed') {
            setShowInstallBanner(false);
            setInstallPrompt(null);
        }
    };

    const handleDismissInstall = () => {
        setShowInstallBanner(false);
        if (typeof window !== 'undefined') {
            localStorage.setItem(`cardapio_install_dismissed_${codigo}`, '1');
        }
    };
    
    useEffect(() => {
        if (mensagem) {
            const timer = setTimeout(() => {
                setMensagem('');
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [mensagem]);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem(`carrinho_${codigo}`, JSON.stringify(carrinho));
        }
    }, [carrinho, codigo]);

    const adicionarAoCarrinho = (produto, quantidade, observacoes = '') => {
        setCarrinho(prev => {
            const existente = prev.find(item => item.produto_id === produto.id);
            if (existente) {
                return prev.map(item =>
                    item.produto_id === produto.id
                        ? { ...item, quantidade: item.quantidade + quantidade, observacoes }
                        : item
                );
            }
            return [...prev, {
                produto_id: produto.id,
                nome: produto.nome,
                preco: produto.preco,
                imagem: produto.imagem,
                quantidade,
                observacoes,
            }];
        });
        setMensagem('Item adicionado!');
    };

    const removerDoCarrinho = (produtoId) => {
        setCarrinho(prev => prev.filter(item => item.produto_id !== produtoId));
    };

    const atualizarQuantidadeCarrinho = (produtoId, delta) => {
        setCarrinho(prev => prev.map(item => {
            if (item.produto_id === produtoId) {
                const novaQtd = item.quantidade + delta;
                return novaQtd > 0 ? { ...item, quantidade: novaQtd } : item;
            }
            return item;
        }).filter(item => item.quantidade > 0));
    };

    const totalCarrinho = carrinho.reduce((total, item) => total + (item.preco * item.quantidade), 0);
    const totalItens = carrinho.reduce((total, item) => total + item.quantidade, 0);

    const enviarPedido = async () => {
        if (carrinho.length === 0) return;
        setEnviando(true);

        try {
            for (const item of carrinho) {
                await axios.post(`/cardapio/${codigo}/adicionar`, {
                    produto_id: item.produto_id,
                    quantidade: item.quantidade,
                    observacoes: item.observacoes,
                    // Envia o ID da comanda selecionada para o backend rotear corretamente
                    pedido_id: comandaSelecionada?.id || null,
                });
            }

            setMensagem('Pedido enviado com sucesso!');
            setCarrinho([]);
            setMostrarCarrinho(false);
            if (typeof window !== 'undefined') {
                localStorage.removeItem(`carrinho_${codigo}`);
            }

            // Atualizar status do pedido
            const response = await axios.get(`/cardapio/${codigo}/status`);
            setPedidoAtual(response.data.pedido);
        } catch (error) {
            setMensagem('Erro ao enviar pedido. Tente novamente.');
        } finally {
            setEnviando(false);
        }
    };

    const solicitarConta = async () => {
        try {
            await axios.post(`/cardapio/${codigo}/conta`, {
                pedido_id: comandaSelecionada?.id || null,
            });
            setMensagem('Garçom chamado! Aguarde um momento.');
        } catch (error) {
            setMensagem('Erro ao solicitar conta.');
        }
    };

    const abrirModal = (produto) => {
        setProdutoModal(produto);
        setQuantidadeModal(1);
        setObservacoesModal('');
    };

    const fecharModal = () => {
        setProdutoModal(null);
    };

    const confirmarAdicao = () => {
        if (produtoModal) {
            adicionarAoCarrinho(produtoModal, quantidadeModal, observacoesModal);
            fecharModal();
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Head title={`Cardápio - ${empresa.nome}`} />

            {/* Banner de "Adicionar à Tela Inicial" — convida o cliente a
                instalar o cardapio para abrir standalone (sem barra do
                navegador) nas proximas vezes. */}
            {showInstallBanner && (
                <div className="fixed top-0 left-0 right-0 z-[80] bg-gradient-to-r from-violet-600 to-purple-600 text-white px-4 py-3 shadow-lg flex items-center gap-3">
                    <div className="flex-1 text-sm">
                        <strong className="font-semibold">Cardápio em tela cheia</strong>
                        <p className="text-xs text-violet-100 mt-0.5">
                            Adicione à tela inicial para abrir como aplicativo.
                        </p>
                    </div>
                    <button
                        onClick={handleInstall}
                        className="bg-white text-violet-700 font-bold px-3 py-1.5 rounded-lg text-sm shadow"
                    >
                        Adicionar
                    </button>
                    <button
                        onClick={handleDismissInstall}
                        className="text-white/70 hover:text-white text-2xl leading-none px-1"
                        aria-label="Dispensar"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* ── Tela de seleção de comanda (aparece quando há múltiplas) ── */}
            {comandas.length > 1 && !comandaSelecionada && (
                <div className="min-h-screen bg-gradient-to-br from-cobalt-600 to-indigo-700 flex flex-col items-center justify-center px-6">
                    <div className="mb-6 w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                        <Users className="w-9 h-9 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-1">{empresa.nome}</h2>
                    <p className="text-white/80 mb-2">Mesa {mesa.nome || mesa.numero_mesa}</p>
                    <p className="text-white/90 font-semibold text-lg mb-6">Qual é a sua comanda?</p>

                    <div className="w-full max-w-sm space-y-3">
                        {comandas.map(c => (
                            <button
                                key={c.id}
                                onClick={() => setComandaSelecionada(c)}
                                className="w-full bg-white rounded-2xl px-5 py-4 flex items-center justify-between shadow-lg hover:shadow-xl active:scale-95 transition-all"
                            >
                                <div className="text-left">
                                    <p className="font-bold text-gray-800 text-lg">{c.label}</p>
                                    <p className="text-xs text-gray-400">
                                        {c.itens?.length || 0} {(c.itens?.length || 0) === 1 ? 'item' : 'itens'} · R$ {parseFloat(c.total || 0).toFixed(2)}
                                    </p>
                                </div>
                                <div className="w-10 h-10 bg-cobalt-50 rounded-full flex items-center justify-center">
                                    <ArrowLeft className="w-5 h-5 text-cobalt-600 rotate-180" />
                                </div>
                            </button>
                        ))}
                    </div>

                    <p className="mt-8 text-white/50 text-xs text-center">
                        Selecione sua comanda para adicionar itens à conta certa
                    </p>
                </div>
            )}

            {/* ── Cardápio principal (exibido após seleção ou mesa com 1 comanda) ── */}
            {(comandas.length <= 1 || comandaSelecionada) && (<>

            {/* Header */}
            <header className="bg-white shadow-sm sticky top-0 z-40">
                <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {empresa.logo ? (
                            <img src={empresa.logo} alt="Logo" className="w-10 h-10 object-contain rounded-lg" />
                        ) : (
                            <div className="w-10 h-10 bg-cobalt-600 rounded-lg flex items-center justify-center">
                                <ChefHat className="w-6 h-6 text-white" />
                            </div>
                        )}
                        <div>
                            <h1 className="font-bold text-gray-800">{empresa.nome}</h1>
                            <p className="text-xs text-gray-500">Mesa {mesa.nome || mesa.numero_mesa}</p>
                            {/* Badge da comanda selecionada */}
                            {comandaSelecionada && comandas.length > 1 && (
                                <button
                                    onClick={() => setComandaSelecionada(null)}
                                    className="text-[10px] bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-semibold mt-0.5 hover:bg-violet-200 transition-colors"
                                >
                                    {comandaSelecionada.label} · trocar
                                </button>
                            )}
                        </div>
                    </div>
                    <button
                        onClick={() => setMostrarCarrinho(true)}
                        className="relative p-2 bg-cobalt-50 rounded-lg"
                    >
                        <ShoppingCart className="w-6 h-6 text-cobalt-600" />
                        {totalItens > 0 && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                                {totalItens}
                            </span>
                        )}
                    </button>
                </div>

                {/* Busca e Categorias Scroll */}
                <div className="max-w-lg mx-auto px-4 pb-2">
                    {/* Barra de Busca */}
                    <div className="relative mb-4">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Buscar no cardápio..."
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-2xl leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:bg-white focus:border-cobalt-600 focus:ring-1 focus:ring-cobalt-600 sm:text-sm transition-all"
                        />
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                        <button
                            onClick={() => setCategoriaAtiva('todos')}
                            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                                categoriaAtiva === 'todos'
                                    ? 'bg-cobalt-600 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            Todos
                        </button>
                        {categorias.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => setCategoriaAtiva(cat.id)}
                                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                                    categoriaAtiva === cat.id
                                        ? 'bg-cobalt-600 text-white'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {cat.nome}
                            </button>
                        ))}
                    </div>
                </div>
            </header>

            {/* Mensagem Toast */}                {mensagem && (
                <div className="fixed top-20 left-4 right-4 z-50 max-w-lg mx-auto">
                    <div className="bg-green-500 text-white px-4 py-3 rounded-xl shadow-lg text-center font-medium animate-fade-in">
                        {mensagem}
                    </div>
                </div>
            )}

            {/* Flash de evento em tempo real */}
            {ultimoEvento && (
                <div className="fixed top-24 left-4 right-4 z-50 max-w-lg mx-auto">
                    <div className={`px-4 py-3 rounded-xl shadow-lg text-center font-medium animate-slide-down ${
                        ultimoEvento.acao === 'pronto' ? 'bg-green-500 text-white' :
                        ultimoEvento.acao === 'em_preparo' ? 'bg-blue-500 text-white' :
                        ultimoEvento.acao === 'servido' ? 'bg-gray-600 text-white' :
                        'bg-cobalt-500 text-white'
                    }`}>
                        <div className="flex items-center justify-center gap-2">
                            {ultimoEvento.acao === 'pronto' && <Volume2 className="w-5 h-5" />}
                            {ultimoEvento.acao === 'servido' && <CheckCircle className="w-5 h-5" />}
                            <span className="font-bold">
                                {ultimoEvento.quantidade}x {ultimoEvento.itemNome}
                            </span>
                            <span className="opacity-90">— {ultimoEvento.label}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Conteúdo Principal */}
            <main className="max-w-lg mx-auto px-4 py-4 pb-24">
                {(() => {
                    const termoBusca = busca.toLowerCase();
                    
                    // Se estiver em "Todos", processa todas as categorias
                    if (categoriaAtiva === 'todos') {
                        // Coleta todos os itens únicos de todas as categorias
                        const todosItens = [];
                        const itensIds = new Set();
                        
                        categorias.forEach(cat => {
                            cat.itens?.forEach(item => {
                                if (!itensIds.has(item.id)) {
                                    // Filtra pelo termo de busca
                                    if (!termoBusca || item.nome.toLowerCase().includes(termoBusca) || (item.descricao && item.descricao.toLowerCase().includes(termoBusca))) {
                                        todosItens.push(item);
                                        itensIds.add(item.id);
                                    }
                                }
                            });
                        });

                        return (
                            <div>
                                <h2 className="font-bold text-lg text-gray-800 mb-3">
                                    {busca ? `Resultados para "${busca}"` : 'Todos os Produtos'}
                                </h2>
                                <div className="space-y-3">
                                    {todosItens.length > 0 ? (
                                        todosItens.map((produto) => (
                                            <div key={produto.id} className="bg-white rounded-xl shadow-sm p-3 flex gap-3">
                                                {produto.imagem ? (
                                                    <img
                                                        src={produto.imagem.startsWith('http') || produto.imagem.startsWith('/') ? produto.imagem : '/' + produto.imagem}
                                                        alt={produto.nome}
                                                        className="w-20 h-20 object-cover rounded-lg"
                                                    />
                                                ) : (
                                                    <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                                                        <ChefHat className="w-8 h-8 text-gray-300" />
                                                    </div>
                                                )}
                                                <div className="flex-1">
                                                    <h3 className="font-semibold text-gray-800">{produto.nome}</h3>
                                                    <p className="text-sm text-gray-500 line-clamp-2">{produto.descricao}</p>
                                                    <div className="flex items-center justify-between mt-2">
                                                        <span className="font-bold text-cobalt-600">
                                                            R$ {Number(produto.preco).toFixed(2)}
                                                        </span>
                                                        <button
                                                            onClick={() => abrirModal(produto)}
                                                            className="w-8 h-8 bg-cobalt-600 text-white rounded-full flex items-center justify-center hover:bg-cobalt-700"
                                                        >
                                                            <Plus className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-center text-gray-400 py-8">Nenhum produto encontrado</p>
                                    )}
                                </div>
                            </div>
                        );
                    }

                    // Se estiver em uma categoria específica
                    const categoria = categorias.find(c => c.id === categoriaAtiva);
                    if (!categoria) return null;

                    const itensFiltrados = categoria.itens?.filter(item => 
                        !termoBusca || 
                        item.nome.toLowerCase().includes(termoBusca) || 
                        (item.descricao && item.descricao.toLowerCase().includes(termoBusca))
                    ) || [];

                    return (
                        <div key={categoria.id}>
                            <h2 className="font-bold text-lg text-gray-800 mb-3">{categoria.nome}</h2>
                            <div className="space-y-3">
                                {itensFiltrados.length > 0 ? (
                                    itensFiltrados.map((produto) => (
                                        <div key={produto.id} className="bg-white rounded-xl shadow-sm p-3 flex gap-3">
                                            {produto.imagem ? (
                                                <img
                                                    src={produto.imagem.startsWith('http') || produto.imagem.startsWith('/') ? produto.imagem : '/' + produto.imagem}
                                                    alt={produto.nome}
                                                    className="w-20 h-20 object-cover rounded-lg"
                                                />
                                            ) : (
                                                <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                                                    <ChefHat className="w-8 h-8 text-gray-300" />
                                                </div>
                                            )}
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-gray-800">{produto.nome}</h3>
                                                <p className="text-sm text-gray-500 line-clamp-2">{produto.descricao}</p>
                                                <div className="flex items-center justify-between mt-2">
                                                    <span className="font-bold text-cobalt-600">
                                                        R$ {Number(produto.preco).toFixed(2)}
                                                    </span>
                                                    <button
                                                        onClick={() => abrirModal(produto)}
                                                        className="w-8 h-8 bg-cobalt-600 text-white rounded-full flex items-center justify-center hover:bg-cobalt-700"
                                                    >
                                                        <Plus className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-center text-gray-400 py-8">Nenhum produto encontrado nesta categoria</p>
                                )}
                            </div>
                        </div>
                    );
                })()}

                {/* Timeline — Acompanhamento em Tempo Real */}
                {pedidoAtual && (
                    <div className="mt-6 space-y-4">
                        <OrderTimeline
                            itens={pedidoAtual.itens || []}
                            onStatusChange={(novoStatus, antigoStatus) => {
                                // Toca som quando o pedido todo atinge 'pronto'
                                if (novoStatus === 'pronto' && antigoStatus !== 'pronto') {
                                    playNotificationSound();
                                }
                            }}
                        />

                        <div className="bg-white rounded-xl shadow-sm p-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Receipt className="w-5 h-5 text-cobalt-600" />
                                    <span className="font-semibold text-gray-800">Total</span>
                                </div>
                                <span className="font-bold text-lg text-cobalt-600">
                                    R$ {Number(pedidoAtual.total).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Botão Solicitar Conta */}
                {pedidoAtual && (
                    <button
                        onClick={solicitarConta}
                        className="mt-4 w-full bg-gray-800 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-gray-900"
                    >
                        <Bell className="w-5 h-5" />
                        Solicitar Conta
                    </button>
                )}
            </main>

            {/* Modal de Produto */}
            {produtoModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
                    <div className="bg-white w-full max-w-lg rounded-t-2xl p-4 animate-slide-up">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-lg">{produtoModal.nome}</h3>
                            <button onClick={fecharModal} className="p-2">
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                        </div>

                        {produtoModal.imagem && (
                            <img
                                src={produtoModal.imagem.startsWith('http') || produtoModal.imagem.startsWith('/') ? produtoModal.imagem : '/' + produtoModal.imagem}
                                alt={produtoModal.nome}
                                className="w-full h-48 object-cover rounded-xl mb-4"
                            />
                        )}

                        <p className="text-gray-500 mb-4">{produtoModal.descricao}</p>

                        {/* Quantidade */}
                        <div className="flex items-center justify-center gap-4 mb-4">
                            <button
                                onClick={() => setQuantidadeModal(Math.max(1, quantidadeModal - 1))}
                                className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center"
                            >
                                <Minus className="w-5 h-5" />
                            </button>
                            <span className="text-2xl font-bold w-12 text-center">{quantidadeModal}</span>
                            <button
                                onClick={() => setQuantidadeModal(Math.min(20, quantidadeModal + 1))}
                                className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center"
                            >
                                <Plus className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Observações */}
                        <textarea
                            value={observacoesModal}
                            onChange={(e) => setObservacoesModal(e.target.value)}
                            placeholder="Alguma observação? (ex: sem cebola)"
                            className="w-full p-3 border rounded-xl mb-4 text-sm"
                            rows={2}
                        />

                        {/* Botão Adicionar */}
                        <button
                            onClick={confirmarAdicao}
                            className="w-full bg-cobalt-600 text-white py-3 rounded-xl font-bold flex items-center justify-between px-4"
                        >
                            <span>Adicionar</span>
                            <span>R$ {Number(produtoModal.preco * quantidadeModal).toFixed(2)}</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Drawer do Carrinho */}
            {mostrarCarrinho && (
                <div className="fixed inset-0 bg-black/50 z-50">
                    <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl animate-slide-in-right">
                        <div className="p-4 border-b flex items-center justify-between">
                            <h2 className="font-bold text-lg flex items-center gap-2">
                                <ShoppingCart className="w-5 h-5" />
                                Seu Pedido
                            </h2>
                            <button onClick={() => setMostrarCarrinho(false)}>
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-4 overflow-y-auto h-[calc(100%-180px)]">
                            {carrinho.length === 0 ? (
                                <div className="text-center py-12">
                                    <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                    <p className="text-gray-500">Seu carrinho está vazio</p>
                                    <button
                                        onClick={() => setMostrarCarrinho(false)}
                                        className="mt-4 text-cobalt-600 font-medium"
                                    >
                                        Ver cardápio
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {carrinho.map((item) => (
                                        <div key={item.produto_id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl">
                                            <div className="flex-1">
                                                <h4 className="font-medium text-gray-800">{item.nome}</h4>
                                                {item.observacoes && (
                                                    <p className="text-xs text-gray-500">{item.observacoes}</p>
                                                )}
                                                <p className="text-cobalt-600 font-bold">
                                                    R$ {Number(item.preco * item.quantidade).toFixed(2)}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => atualizarQuantidadeCarrinho(item.produto_id, -1)}
                                                    className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow"
                                                >
                                                    <Minus className="w-4 h-4" />
                                                </button>
                                                <span className="w-8 text-center font-medium">{item.quantidade}</span>
                                                <button
                                                    onClick={() => atualizarQuantidadeCarrinho(item.produto_id, 1)}
                                                    className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => removerDoCarrinho(item.produto_id)}
                                                    className="ml-2 text-red-500"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {carrinho.length > 0 && (
                            <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-gray-600">Total</span>
                                    <span className="text-2xl font-bold text-cobalt-600">
                                        R$ {totalCarrinho.toFixed(2)}
                                    </span>
                                </div>
                                <button
                                    onClick={enviarPedido}
                                    disabled={enviando}
                                    className="w-full bg-cobalt-600 text-white py-3 rounded-xl font-bold disabled:opacity-50"
                                >
                                    {enviando ? 'Enviando...' : 'Enviar Pedido'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            </>)}
        </div>
    );
}
