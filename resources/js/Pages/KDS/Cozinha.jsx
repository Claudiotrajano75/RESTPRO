import { Head, router, usePage } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { ChefHat, Clock, CheckCircle, PlayCircle, Flame, RefreshCw, Volume2 } from 'lucide-react';
import { subscribeKds, unsubscribeKds } from '@/utils/realtime';

export default function Cozinha({ pedidos, stats }) {
    const { props } = usePage();
    const empresaId = props.empresa?.id;
    const [currentTime, setCurrentTime] = useState(new Date());
    const [pedidosList, setPedidosList] = useState(pedidos || []);
    const [statsData, setStatsData] = useState(stats || { pendentes: 0, em_preparo: 0, prontos: 0 });
    const [novoPedido, setNovoPedido] = useState(null);
    const [badgeCount, setBadgeCount] = useState(0);
    const audioRef = useRef(null);
    const previousPedidosRef = useRef(pedidos || []);

    useEffect(() => {
        setPedidosList(pedidos || []);
        previousPedidosRef.current = pedidos || [];
    }, [pedidos]);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const channel = subscribeKds(empresaId, 'cozinha');
        if (!channel) return;

        channel.listen('.pedido.atualizado', (data) => {
            if (data.item?.setor === 'cozinha') {
                // Só notifica como NOVO pedido se a ação for 'criado'
                // (evita loop ao iniciar/marcar pronto no próprio KDS)
                if (data.acao === 'criado') {
                    playNotificationSound();
                    setNovoPedido(data);
                    setBadgeCount(prev => prev + 1);
                    setTimeout(() => setNovoPedido(null), 3000);
                }

                router.reload({ only: ['pedidos'] });
            }
        });

        return () => {
            channel.stopListening('.pedido.atualizado');
            unsubscribeKds(empresaId, 'cozinha');
        };
    }, [empresaId]);

    useEffect(() => {
        const interval = setInterval(() => {
            router.reload({ only: ['pedidos'] });
        }, 30000);
        return () => clearInterval(interval);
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
        } catch (e) {
            console.log('Audio not supported');
        }
    };

    const formatTime = (date) => {
        if (typeof date === 'string') {
            date = new Date(date);
        }
        return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    };

    const getTempoDecorrido = (inicio) => {
        if (!inicio) return null;
        const inicioTime = new Date(inicio);
        const diff = Math.floor((currentTime - inicioTime) / 1000 / 60);
        return diff;
    };

    const handleIniciar = (itemId) => {
        router.post(route('kds.iniciar', itemId), {}, { preserveScroll: true });
    };

    const handlePronto = (itemId) => {
        router.post(route('kds.pronto', itemId), {}, { preserveScroll: true });
    };

    const getCardColor = (minutos) => {
        if (minutos === null) return 'border-l-blue-500';
        if (minutos >= 15) return 'border-l-red-500';
        if (minutos >= 10) return 'border-l-yellow-500';
        return 'border-l-green-500';
    };

    const totalPendentes = pedidosList?.reduce((acc, pedido) => {
        return acc + (pedido.itens?.filter(i => i.status_kds === 'pendente').length || 0);
    }, 0) || 0;

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <Head title="KDS - Cozinha" />

            {novoPedido && (
                <div className="fixed inset-0 z-[200] bg-cobalt-600/20 pointer-events-none animate-pulse">
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-cobalt-600 px-8 py-4 rounded-xl shadow-2xl flex items-center gap-4 animate-bounce">
                        <Volume2 className="w-8 h-8 text-white" />
                        <div>
                            <div className="font-bold text-xl">NOVO PEDIDO!</div>
                            <div className="text-sm opacity-90">
                                Mesa {novoPedido.mesa_numero} - {novoPedido.item?.quantidade}x {novoPedido.item?.nome}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-gray-800 border-b border-gray-700 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="bg-orange-500 p-3 rounded-xl">
                            <Flame className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">Cozinha</h1>
                            <p className="text-gray-400 text-sm">Kitchen Display System</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex gap-4">
                            <div className={`px-4 py-2 rounded-lg text-center ${totalPendentes > 0 ? 'bg-blue-600 animate-pulse' : 'bg-gray-600'}`}>
                                <div className="text-2xl font-bold">{totalPendentes}</div>
                                <div className="text-xs text-blue-200">Pendentes</div>
                            </div>
                            <div className="bg-yellow-600 px-4 py-2 rounded-lg text-center">
                                <div className="text-2xl font-bold">{statsData.em_preparo || 0}</div>
                                <div className="text-xs text-yellow-200">Em Preparo</div>
                            </div>
                            <div className="bg-green-600 px-4 py-2 rounded-lg text-center">
                                <div className="text-2xl font-bold">{statsData.prontos || 0}</div>
                                <div className="text-xs text-green-200">Prontos</div>
                            </div>
                        </div>

                        <div className="text-right">
                            <div className="text-3xl font-bold">{formatTime(currentTime)}</div>
                            <div className="text-gray-400 text-sm">{currentTime.toLocaleDateString('pt-BR')}</div>
                        </div>

                        {badgeCount > 0 && (
                            <button
                                onClick={() => {
                                    setBadgeCount(0);
                                    router.reload({ only: ['pedidos'] });
                                }}
                                className="relative p-3 bg-orange-600/80 hover:bg-orange-500 rounded-lg transition-colors animate-pulse"
                                title="Novos pedidos"
                            >
                                <Bell className="w-5 h-5" />
                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                                    {badgeCount > 9 ? '9+' : badgeCount}
                                </span>
                            </button>
                        )}
                        <button
                            onClick={() => {
                                setBadgeCount(0);
                                router.reload({ only: ['pedidos'] });
                            }}
                            className="p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                        >
                            <RefreshCw className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="p-6">
                {pedidosList && pedidosList.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {pedidosList.map((pedido) => {
                            const minutos = getTempoDecorrido(pedido.created_at);
                            
                            return (
                                <div
                                    key={pedido.id}
                                    className={`bg-gray-800 rounded-xl border-l-4 overflow-hidden ${getCardColor(minutos)}`}
                                >
                                    <div className="bg-gray-700 px-4 py-3 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div>
                                                <span className="text-xl font-bold">Mesa {pedido.mesa?.numero_mesa || '-'}</span>
                                                {(pedido.comanda_nome || pedido.comanda_numero > 1) && (
                                                    <div className="text-xs text-violet-300 font-medium mt-0.5">
                                                        {pedido.comanda_nome || `Comanda ${pedido.comanda_numero}`}
                                                    </div>
                                                )}
                                            </div>
                                            <span className="px-2 py-0.5 bg-gray-600 rounded text-xs">
                                                #{pedido.id?.slice(-4).toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1 text-gray-400">
                                            <Clock className="w-4 h-4" />
                                            <span className="font-mono">{formatTime(pedido.created_at)}</span>
                                        </div>
                                    </div>

                                    <div className="p-4 space-y-3">
                                        {pedido.itens?.map((item) => {
                                            const itemMinutos = item.status_kds === 'pendente' 
                                                ? minutos 
                                                : getTempoDecorrido(item.iniciado_em);

                                            return (
                                                <div
                                                    key={item.id}
                                                    className={`p-3 rounded-lg ${
                                                        item.status_kds === 'pendente' 
                                                            ? 'bg-gray-700' 
                                                            : 'bg-green-900/30'
                                                    }`}
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-2xl font-bold">{item.quantidade}x</span>
                                                                <span className="font-semibold text-lg">{item.item?.nome || 'Item'}</span>
                                                            </div>
                                                            {item.observacoes && (
                                                                <div className="mt-2 bg-yellow-500/20 border border-yellow-500/50 rounded-lg px-3 py-2">
                                                                    <p className="text-yellow-300 text-sm font-semibold flex items-center gap-1">
                                                                        <span className="text-yellow-400">⚠️</span> {item.observacoes}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="flex flex-col items-end gap-2">
                                                            {item.status_kds === 'pendente' ? (
                                                                <button
                                                                    onClick={() => handleIniciar(item.id)}
                                                                    className="p-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
                                                                    title="Iniciar Preparo"
                                                                >
                                                                    <PlayCircle className="w-6 h-6" />
                                                                </button>
                                                            ) : (
                                                                <div className="flex items-center gap-2 text-green-400">
                                                                    <CheckCircle className="w-5 h-5" />
                                                                    <span className="text-sm">Preparando</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="mt-2 flex items-center justify-between">
                                                        {itemMinutos !== null && (
                                                            <span className={`text-sm font-mono ${
                                                                itemMinutos >= 10 ? 'text-red-400' : 
                                                                itemMinutos >= 5 ? 'text-yellow-400' : 
                                                                'text-gray-400'
                                                            }`}>
                                                                {itemMinutos} min
                                                            </span>
                                                        )}

                                                        {item.status_kds === 'em_preparo' && (
                                                            <button
                                                                onClick={() => handlePronto(item.id)}
                                                                className="px-3 py-1 bg-green-600 hover:bg-green-500 rounded text-sm font-medium transition-colors"
                                                            >
                                                                Marcar Pronto
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center min-h-[60vh]">
                        <div className="bg-gray-800 rounded-full p-8 mb-6">
                            <ChefHat className="w-24 h-24 text-gray-600" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-400 mb-2">Nenhum pedido pendente</h2>
                        <p className="text-gray-500">Aguardando novos pedidos...</p>
                    </div>
                )}
            </div>
        </div>
    );
}
