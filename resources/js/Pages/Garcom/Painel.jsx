import { Head, router, usePage } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { 
    Users, Clock, ChefHat, Wine, CheckCircle, Bell, 
    RefreshCw, UtensilsCrossed, AlertCircle, Eye, Volume2
} from 'lucide-react';
import { subscribeItemPronto, unsubscribeItemPronto } from '@/utils/realtime';

export default function Painel({ mesas, pedidosProntos, stats }) {
    const { props } = usePage();
    const empresaId = props.empresa?.id;
    const [currentTime, setCurrentTime] = useState(new Date());
    const [mesaSelecionada, setMesaSelecionada] = useState(null);
    const [totalProntos, setTotalProntos] = useState(0);
    const [novoPedido, setNovoPedido] = useState(null);
    const [badgeCount, setBadgeCount] = useState(0);
    const badgeRef = useRef(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Escuta itens prontos no canal dedicado do garçom
    useEffect(() => {
        subscribeItemPronto(empresaId, (data) => {
            playNotificationSound();
            setNovoPedido(data);
            badgeRef.current += 1;
            setBadgeCount(badgeRef.current);
            setTimeout(() => setNovoPedido(null), 3000);
            router.reload({ only: ['mesas', 'pedidosProntos'] });
        });

        return () => {
            unsubscribeItemPronto(empresaId);
        };
    }, [empresaId]);

    useEffect(() => {
        const interval = setInterval(() => {
            router.reload({ only: ['mesas', 'pedidosProntos'] });
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    const playNotificationSound = () => {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 660;
            oscillator.type = 'sine';
            gainNode.gain.value = 0.3;
            
            oscillator.start();
            setTimeout(() => { oscillator.frequency.value = 880; }, 150);
            setTimeout(() => { oscillator.frequency.value = 1046; }, 300);
            setTimeout(() => {
                oscillator.stop();
                audioContext.close();
            }, 450);
        } catch (e) {
            console.log('Audio not supported');
        }
    };

    const formatTime = (date) => {
        return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    };

    const getMesaComItensProntos = () => {
        const mesasComProntos = [];
        
        mesas?.forEach(mesa => {
            mesa.pedidos?.forEach(pedido => {
                const itensProntos = pedido.itens?.filter(i => i.status_kds === 'pronto') || [];
                if (itensProntos.length > 0) {
                    mesasComProntos.push({
                        ...mesa,
                        pedidoAtual: pedido,
                        itensProntos,
                        totalItens: pedido.itens?.length || 0
                    });
                }
            });
        });
        
        return mesasComProntos;
    };

    const handleServirItem = (itemId) => {
        router.post(route('garcom.servir', itemId), {}, { preserveScroll: true });
    };

    const mesasComProntos = getMesaComItensProntos();
    const totalPronto = mesasComProntos.reduce((acc, m) => acc + m.itensProntos.length, 0);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
            <Head title="Painel Garçom" />

            {novoPedido && (
                <div className="fixed inset-0 z-[200] bg-green-600/20 pointer-events-none">
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-green-600 px-8 py-4 rounded-xl shadow-2xl flex items-center gap-4 animate-bounce">
                        <Volume2 className="w-8 h-8 text-white" />
                        <div>
                            <div className="font-bold text-xl">ITEM PRONTO!</div>
                            <div className="text-sm opacity-90">
                                Mesa {novoPedido.pedido?.mesa_numero} - {novoPedido.item?.quantidade}x {novoPedido.item?.nome}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="bg-gray-800/80 backdrop-blur-sm border-b border-gray-700 px-6 py-4 sticky top-0 z-50">
                <div className="flex items-center justify-between max-w-7xl mx-auto">
                    <div className="flex items-center gap-4">
                        <div className="bg-cobalt-600 p-3 rounded-xl">
                            <UtensilsCrossed className="w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">Painel do Garçom</h1>
                            <p className="text-gray-400 text-sm">Acompanhe pedidos e sirva com eficiência</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        {/* Stats */}
                        <div className="flex gap-4">
                            <div className="bg-gray-700/50 px-4 py-2 rounded-lg text-center">
                                <div className="text-2xl font-bold text-cobalt-400">{stats?.mesas_ocupadas || 0}</div>
                                <div className="text-xs text-gray-400">Mesas Ocupadas</div>
                            </div>
                            <div className={`px-4 py-2 rounded-lg text-center relative ${totalPronto > 0 ? 'bg-green-600 animate-pulse' : 'bg-gray-600'}`}>
                                <div className="text-2xl font-bold text-green-400 flex items-center gap-2">
                                    <Bell className={`w-5 h-5 ${badgeCount > 0 ? 'animate-bounce' : ''}`} />
                                    {totalPronto}
                                </div>
                                <div className="text-xs text-green-200">Prontos para Servir</div>
                                {badgeCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center animate-bounce shadow-lg">
                                        {badgeCount > 9 ? '9+' : badgeCount}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Time */}
                        <div className="text-right border-l border-gray-600 pl-6">
                            <div className="text-3xl font-bold">{formatTime(currentTime)}</div>
                            <div className="text-gray-400 text-sm">{currentTime.toLocaleDateString('pt-BR')}</div>
                        </div>

                        <button
                            onClick={() => {
                                setBadgeCount(0);
                                badgeRef.current = 0;
                                router.reload({ only: ['mesas', 'pedidosProntos'] });
                            }}
                            className="p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                        >
                            <RefreshCw className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="p-6 max-w-7xl mx-auto">
                {/* Alerta de Itens Prontos */}
                {totalPronto > 0 && (
                    <div className="mb-6 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                            <div className="bg-green-500 p-3 rounded-full animate-pulse">
                                <Bell className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-lg">Itens Prontos para Servir!</h3>
                                <p className="text-green-200">
                                    {mesasComProntos.map(m => `Mesa ${m.numero_mesa}`).join(', ')} - {totalPronto} item(s)
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Grid de Mesas */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Mesas com Pedidos Prontos */}
                    <div>
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <AlertCircle className="w-6 h-6 text-amber-400" />
                            Prontos para Servir
                        </h2>

                        {mesasComProntos.length > 0 ? (
                            <div className="space-y-4">
                                {mesasComProntos.map((mesa) => (
                                    <div
                                        key={mesa.id}
                                        className="bg-gradient-to-r from-green-900/30 to-emerald-900/30 border border-green-500/30 rounded-xl overflow-hidden"
                                    >
                                        <div className="bg-green-500/20 px-4 py-3 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl font-bold">Mesa {mesa.numero_mesa}</span>
                                                <span className="bg-green-500 text-white px-2 py-0.5 rounded text-sm font-bold">
                                                    {mesa.itensProntos.length} pronto(s)
                                                </span>
                                            </div>
                                            <button
                                                onClick={() => setMesaSelecionada(mesa)}
                                                className="flex items-center gap-2 px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
                                            >
                                                <Eye className="w-4 h-4" />
                                                Ver Comanda
                                            </button>
                                        </div>

                                        <div className="p-4 space-y-2">
                                            {mesa.itensProntos.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="flex items-center justify-between bg-gray-800/50 rounded-lg p-3"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-xl font-bold text-green-400">{item.quantidade}x</span>
                                                        <span className="font-medium">{item.item?.nome || 'Item'}</span>
                                                    </div>
                                                    <button
                                                        onClick={() => handleServirItem(item.id)}
                                                        className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg font-medium transition-colors"
                                                    >
                                                        <CheckCircle className="w-5 h-5" />
                                                        Marcar Servido
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-gray-800/50 rounded-xl p-8 text-center border border-gray-700">
                                <CheckCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-400">Nenhum item pronto para servir</h3>
                                <p className="text-gray-500 mt-1">Aguardando cozinha/bar finalizarem os pedidos</p>
                            </div>
                        )}
                    </div>

                    {/* Todas as Mesas */}
                    <div>
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <Users className="w-6 h-6 text-cobalt-400" />
                            Status das Mesas
                        </h2>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {mesas?.map((mesa) => {
                                const pedido = mesa.pedidos?.[0];
                                const temProntos = pedido?.itens?.some(i => i.status_kds === 'pronto');
                                const emPreparo = pedido?.itens?.some(i => i.status_kds === 'em_preparo');
                                const pendentes = pedido?.itens?.filter(i => i.status_kds === 'pendente').length || 0;

                                return (
                                    <button
                                        key={mesa.id}
                                        onClick={() => {
                                            if (mesa.status === 'ocupada') {
                                                const mesaComPedido = { ...mesa, pedidoAtual: pedido };
                                                setMesaSelecionada(mesaComPedido);
                                            }
                                        }}
                                        className={`p-4 rounded-xl border-2 transition-all text-left ${
                                            mesa.status === 'ocupada' 
                                                ? temProntos
                                                    ? 'bg-green-900/30 border-green-500 animate-pulse'
                                                    : 'bg-gray-800/50 border-gray-700'
                                                : mesa.status === 'reservada'
                                                    ? 'bg-yellow-900/30 border-yellow-500'
                                                    : 'bg-gray-700/30 border-gray-600'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-lg font-bold">Mesa {mesa.numero_mesa}</span>
                                            <span className={`w-3 h-3 rounded-full ${
                                                mesa.status === 'ocupada' 
                                                    ? temProntos ? 'bg-green-400' : 'bg-red-400'
                                                    : mesa.status === 'reservada' ? 'bg-yellow-400' : 'bg-green-400'
                                            }`} />
                                        </div>
                                        <div className="text-xs text-gray-400 flex items-center gap-1">
                                            <Users className="w-3 h-3" />
                                            {mesa.capacidade} lugares
                                        </div>
                                        {pedido && (
                                            <div className="mt-2 flex gap-2 flex-wrap">
                                                {temProntos && (
                                                    <span className="text-[10px] bg-green-500 text-white px-2 py-0.5 rounded font-bold">
                                                        {pedido.itens.filter(i => i.status_kds === 'pronto').length} PRONTO
                                                    </span>
                                                )}
                                                {emPreparo && (
                                                    <span className="text-[10px] bg-blue-500 text-white px-2 py-0.5 rounded font-bold">
                                                        {pedido.itens.filter(i => i.status_kds === 'em_preparo').length} PREP
                                                    </span>
                                                )}
                                                {pendentes > 0 && (
                                                    <span className="text-[10px] bg-gray-600 text-white px-2 py-0.5 rounded">
                                                        {pendentes} pend
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Comanda */}
            {mesaSelecionada && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
                    <div className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
                        <div className="bg-gray-900 px-6 py-4 flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold">Comanda - Mesa {mesaSelecionada.numero_mesa}</h3>
                                <p className="text-gray-400 text-sm">Pedido #{mesaSelecionada.pedidoAtual?.id?.slice(-4).toUpperCase()}</p>
                            </div>
                            <button
                                onClick={() => setMesaSelecionada(null)}
                                className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-2xl"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto max-h-[60vh]">
                            {mesaSelecionada.pedidoAtual?.itens?.length > 0 ? (
                                <div className="space-y-3">
                                    {mesaSelecionada.pedidoAtual.itens.map((item) => (
                                        <div
                                            key={item.id}
                                            className={`p-4 rounded-xl border ${
                                                item.status_kds === 'pronto'
                                                    ? 'bg-green-900/30 border-green-500'
                                                    : item.status_kds === 'em_preparo'
                                                        ? 'bg-blue-900/30 border-blue-500'
                                                        : item.status_kds === 'servido'
                                                            ? 'bg-gray-900/30 border-gray-500 opacity-60'
                                                            : 'bg-gray-700/50 border-gray-600'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-2xl font-bold">{item.quantidade}x</span>
                                                    <div>
                                                        <h4 className="font-semibold">{item.item?.nome || 'Item'}</h4>
                                                        <p className="text-sm text-gray-400">
                                                            {item.item?.setor === 'bar' ? '🍸 Bar' : '🍳 Cozinha'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                        item.status_kds === 'pronto'
                                                            ? 'bg-green-500 text-white'
                                                            : item.status_kds === 'em_preparo'
                                                                ? 'bg-blue-500 text-white'
                                                                : item.status_kds === 'servido'
                                                                    ? 'bg-gray-500 text-white'
                                                                    : 'bg-gray-500 text-white'
                                                    }`}>
                                                        {item.status_kds === 'pronto' ? 'PRONTO'
                                                            : item.status_kds === 'em_preparo' ? 'EM PREPARO'
                                                            : item.status_kds === 'servido' ? 'SERVIDO'
                                                            : 'PENDENTE'}
                                                    </span>

                                                    {item.status_kds === 'pronto' && (
                                                        <button
                                                            onClick={() => handleServirItem(item.id)}
                                                            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg text-sm font-medium transition-colors"
                                                        >
                                                            <CheckCircle className="w-4 h-4" />
                                                            Servir
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-gray-400">
                                    Nenhum item neste pedido
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
