import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { 
    Users, ShoppingCart, X,
    CheckCircle, Clock, UtensilsCrossed, Armchair, LogOut, User, RefreshCw, Plus, AlertCircle
} from 'lucide-react';
import { subscribeGarcomAlertas, unsubscribeGarcomAlertas } from '@/utils/realtime';

export default function Index({ auth, mesas, garcomLogado }) {
    const { flash } = usePage().props;
    const empresaId = garcomLogado?.empresa_id;
    const [refreshing, setRefreshing] = useState(false);
    // Modal para abrir mesa livre com nome da comanda
    const [abrirModal, setAbrirModal] = useState(null); // mesa selecionada
    const [nomeComanda, setNomeComanda] = useState('');
    const [loading, setLoading] = useState(false);
    const [alertasConta, setAlertasConta] = useState([]);
    const [toastMsg, setToastMsg] = useState(null);

    // Exibir flash messages do servidor
    useEffect(() => {
        if (flash?.error) {
            setToastMsg({ type: 'error', text: flash.error });
            setTimeout(() => setToastMsg(null), 5000);
        } else if (flash?.success) {
            setToastMsg({ type: 'success', text: flash.success });
            setTimeout(() => setToastMsg(null), 3000);
        }
    }, [flash]);

    useEffect(() => {
        const interval = setInterval(() => {
            setRefreshing(true);
            router.reload({ only: ['mesas'] });
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (refreshing) setRefreshing(false);
    }, [mesas]);

    useEffect(() => {
        const channel = subscribeGarcomAlertas(empresaId);
        if (!channel) return;

        channel.listen('.conta.solicitada', (data) => {
            // Tocar som de notificação
            try {
                const audio = new Audio('/sounds/bell.mp3'); // Fallback para beep se não houver arquivo
                audio.play().catch(() => {
                    // Synthesize beep
                    const ctx = new (window.AudioContext || window.webkitAudioContext)();
                    const osc = ctx.createOscillator();
                    osc.connect(ctx.destination);
                    osc.start();
                    setTimeout(() => osc.stop(), 200);
                });
            } catch (e) {}

            setAlertasConta(prev => {
                // Evitar duplicação do mesmo alerta num curto período
                if (prev.find(a => a.pedido_id === data.pedido_id)) return prev;
                return [...prev, data];
            });
        });

        return () => {
            unsubscribeGarcomAlertas(empresaId);
        };
    }, [empresaId]);

    const removerAlerta = (id) => {
        setAlertasConta(prev => prev.filter(a => a.pedido_id !== id));
    };

    const getItemCount = (mesa) => {
        let total = 0;
        if (mesa.pedidos) {
            mesa.pedidos.forEach(pedido => {
                if (pedido.itens) {
                    pedido.itens.forEach(item => {
                        if (!item.cancelado_em) total += item.quantidade || 1;
                    });
                }
            });
        }
        return total;
    };

    const getItensProntos = (mesa) => {
        let prontos = 0;
        if (mesa.pedidos) {
            mesa.pedidos.forEach(pedido => {
                if (pedido.itens) {
                    pedido.itens.forEach(item => {
                        if (item.status_kds === 'pronto' && !item.cancelado_em) prontos++;
                    });
                }
            });
        }
        return prontos;
    };

    const abrirMesaLivre = (mesa) => {
        setNomeComanda('');
        setAbrirModal(mesa);
    };

    const confirmarAbertura = () => {
        setLoading(true);
        
        let url;
        try {
            url = route('garcom.app.abrir-mesa', abrirModal.id);
        } catch (e) {
            console.error('route() falhou:', e);
            // Fallback manual
            url = `/app/garcom/mesa/${abrirModal.id}/abrir`;
        }

        router.post(url, {
            comanda_nome: nomeComanda.trim() || null,
        }, {
            onFinish: () => {
                setLoading(false);
                setAbrirModal(null);
            },
            onError: (errors) => {
                setLoading(false);
                const msg = typeof errors === 'object' ? Object.values(errors).flat().join(', ') : 'Erro ao abrir mesa';
                setToastMsg({ type: 'error', text: msg });
                setTimeout(() => setToastMsg(null), 5000);
            },
        });
    };

    const [filtro, setFiltro] = useState('minhas');
    const [busca, setBusca] = useState('');

    const matchBusca = (mesa) => {
        if (!busca) return true;
        return mesa.numero_mesa.toString().includes(busca);
    };

    const isMinhaMesa = (mesa) => {
        return mesa.atendente?.id === garcomLogado?.id;
    };

    const mesasLivres = mesas?.filter(m => m.status === 'livre' && matchBusca(m) && ['todas', 'livres'].includes(filtro)) || [];
    const mesasReservadas = mesas?.filter(m => m.status === 'reservada' && matchBusca(m) && ['todas'].includes(filtro)) || [];
    const mesasOcupadas = mesas?.filter(m => {
        if (m.status !== 'ocupada') return false;
        if (!matchBusca(m)) return false;
        
        if (filtro === 'minhas') return isMinhaMesa(m);
        if (filtro === 'ocupadas' || filtro === 'todas') return true;
        return false;
    }) || [];
    
    const totalItens = mesas?.reduce((acc, m) => acc + getItemCount(m), 0) || 0;

    const FilterButton = ({ active, label, onClick }) => (
        <button
            onClick={onClick}
            className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
                active 
                ? 'bg-violet-600 text-white shadow-md' 
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
            <Head title="App Garçom" />

            {/* Toast de erro/sucesso */}
            {toastMsg && (
                <div className={`fixed top-20 left-4 right-4 z-[100] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-in-right ${
                    toastMsg.type === 'error' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                }`}>
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <span className="text-sm font-medium flex-1">{toastMsg.text}</span>
                    <button onClick={() => setToastMsg(null)} className="p-1 hover:bg-white/20 rounded-lg">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Header */}
            <header className="bg-gradient-to-r from-violet-600 to-purple-600 text-white px-4 py-4 sticky top-0 z-50 shadow-lg">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-3 rounded-2xl shadow-lg">
                            <UtensilsCrossed className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg">App Garçom</h1>
                            <div className="flex items-center gap-2 text-xs text-violet-200">
                                <User className="w-3 h-3" />
                                {garcomLogado?.nome || 'Garçom'}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => router.reload({ only: ['mesas'] })}
                            className={`p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors ${refreshing ? 'animate-spin' : ''}`}
                        >
                            <RefreshCw className="w-5 h-5" />
                        </button>
                        <div className="bg-white/20 rounded-2xl px-3 py-2 text-center">
                            <div className="text-lg font-bold">{totalItens}</div>
                            <div className="text-[10px] text-violet-200">itens</div>
                        </div>
                        <form action={route('garcom.logout')} method="POST">
                            <input type="hidden" name="_token" value={document.querySelector('meta[name="csrf-token"]')?.content} />
                            <button type="submit" className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors">
                                <LogOut className="w-5 h-5" />
                            </button>
                        </form>
                    </div>
                </div>
            </header>

            {/* Toasts de Alertas da Conta */}
            {alertasConta.length > 0 && (
                <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 w-72">
                    {alertasConta.map(alerta => (
                        <div key={alerta.pedido_id} className="bg-yellow-400 text-yellow-900 px-4 py-3 rounded-xl shadow-xl flex items-start gap-3 animate-slide-in-right">
                            <div className="flex-1">
                                <h4 className="font-bold">Conta Solicitada!</h4>
                                <p className="text-sm font-medium">Mesa {alerta.mesa_nome || alerta.mesa_numero}</p>
                                <p className="text-xs opacity-90">{alerta.comanda_nome || `Comanda ${alerta.comanda_numero}`}</p>
                            </div>
                            <button onClick={() => removerAlerta(alerta.pedido_id)} className="p-1 hover:bg-yellow-500 rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Filtros e Busca */}
            <div className="px-4 pt-4 sticky top-[72px] z-40 bg-gradient-to-br from-slate-100 to-slate-200 pb-2 shadow-sm">
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    <FilterButton active={filtro === 'minhas'} label="Minhas Mesas" onClick={() => setFiltro('minhas')} />
                    <FilterButton active={filtro === 'todas'} label="Todas" onClick={() => setFiltro('todas')} />
                    <FilterButton active={filtro === 'livres'} label="Livres" onClick={() => setFiltro('livres')} />
                    <FilterButton active={filtro === 'ocupadas'} label="Ocupadas" onClick={() => setFiltro('ocupadas')} />
                </div>
                <div className="mt-2 relative">
                    <input 
                        type="number"
                        placeholder="Buscar número da mesa..."
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 shadow-sm focus:ring-2 focus:ring-violet-500 outline-none"
                    />
                    <div className="absolute left-3 top-3.5 opacity-50">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    </div>
                </div>
            </div>

            <main className="p-4 pb-24 space-y-6">
                {/* Mesas Ocupadas */}
                {mesasOcupadas.length > 0 && (
                    <section>
                        <h2 className="text-sm font-bold text-slate-600 uppercase mb-3 flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            Em Atendimento
                        </h2>
                        <div className="grid grid-cols-2 gap-3">
                            {mesasOcupadas.map(mesa => {
                                const count = getItemCount(mesa);
                                const prontos = getItensProntos(mesa);
                                const souEu = mesa.atendente?.id === garcomLogado?.id;
                                const comandasCount = mesa.pedidos?.length || 0;

                                return (
                                    <Link
                                        key={mesa.id}
                                        href={route('garcom.app.mesa', mesa.id)}
                                        className={`relative bg-white rounded-3xl p-4 shadow-md border-2 transition-all active:scale-95 ${
                                            prontos > 0 ? 'border-green-400' : 'border-orange-200'
                                        } ${souEu ? 'ring-2 ring-violet-500' : ''}`}
                                    >
                                        {prontos > 0 && (
                                            <div className="absolute -top-2 -right-2 bg-green-500 text-white text-[10px] px-2 py-1 rounded-full font-bold shadow-lg animate-pulse">
                                                {prontos}
                                            </div>
                                        )}
                                        {comandasCount > 1 && (
                                            <div className="absolute -bottom-2 -right-2 bg-violet-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow-lg">
                                                {comandasCount} cmd
                                            </div>
                                        )}
                                        {mesa.atendente && (
                                            <div className={`absolute -top-2 -left-2 text-[10px] px-2 py-1 rounded-full font-bold shadow-lg ${
                                                souEu ? 'bg-violet-500 text-white' : 'bg-gray-500 text-white'
                                            }`}>
                                                {souEu ? 'Você' : mesa.atendente.name.split(' ')[0]}
                                            </div>
                                        )}

                                        <div className="flex justify-center mb-3 mt-2">
                                            <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
                                                prontos > 0
                                                    ? 'bg-green-100 text-green-600'
                                                    : 'bg-orange-100 text-orange-500'
                                            }`}>
                                                <Armchair className="w-7 h-7" />
                                            </div>
                                        </div>

                                        <div className="text-center mb-2">
                                            <span className="text-2xl font-black text-slate-800">{mesa.numero_mesa}</span>
                                        </div>

                                        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                                            <span className="flex items-center gap-1">
                                                <Users className="w-3 h-3" />
                                                {mesa.capacidade}
                                            </span>
                                            <span className="bg-slate-100 px-2 py-0.5 rounded-full font-medium">
                                                {count} itens
                                            </span>
                                        </div>

                                        <div className={`rounded-xl py-2 px-3 flex items-center justify-center gap-2 text-sm font-medium ${
                                            souEu
                                                ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white'
                                                : 'bg-slate-100 text-slate-600'
                                        }`}>
                                            <ShoppingCart className="w-4 h-4" />
                                            {souEu ? 'Atender' : 'Ver Pedido'}
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Mesas Reservadas */}
                {mesasReservadas.length > 0 && (
                    <section>
                        <h2 className="text-sm font-bold text-yellow-600 uppercase mb-3 flex items-center gap-2">
                            Reservadas
                        </h2>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                            {mesasReservadas.map(mesa => (
                                <button
                                    key={mesa.id}
                                    onClick={() => abrirMesaLivre(mesa)}
                                    className="bg-yellow-50 rounded-2xl p-3 shadow-sm border-2 border-yellow-200 text-center hover:border-yellow-400 hover:shadow-md transition-all active:scale-95"
                                >
                                    <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-yellow-100 flex items-center justify-center">
                                        <Armchair className="w-5 h-5 text-yellow-600" />
                                    </div>
                                    <span className="text-lg font-bold text-yellow-700">Mesa {mesa.numero_mesa}</span>
                                    <div className="text-[10px] text-yellow-600 mt-1">Reservada</div>
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {/* Mesas Livres */}
                <section>
                    <h2 className="text-sm font-bold text-slate-600 uppercase mb-3 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        Disponíveis
                    </h2>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {mesasLivres.map(mesa => (
                            <button
                                key={mesa.id}
                                onClick={() => abrirMesaLivre(mesa)}
                                className="bg-white rounded-2xl p-3 shadow-sm border-2 border-dashed border-slate-200 text-center hover:border-green-400 hover:shadow-md transition-all active:scale-95"
                            >
                                <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-green-50 flex items-center justify-center">
                                    <Armchair className="w-5 h-5 text-green-400" />
                                </div>
                                <span className="text-lg font-bold text-slate-700">{mesa.numero_mesa}</span>
                                <div className="text-[10px] text-slate-400 mt-1">{mesa.capacidade} lug.</div>
                            </button>
                        ))}
                    </div>
                </section>

                {/* Estatísticas */}
                <section className="bg-white rounded-2xl p-4 shadow-sm">
                    <h3 className="text-sm font-semibold text-slate-600 mb-3">Resumo do dia</h3>
                    <div className="grid grid-cols-3 gap-3">
                        <div className="bg-slate-50 rounded-xl p-3 text-center">
                            <div className="text-2xl font-black text-slate-700">{mesas?.length || 0}</div>
                            <div className="text-[10px] text-slate-500">Total Mesas</div>
                        </div>
                        <div className="bg-orange-50 rounded-xl p-3 text-center">
                            <div className="text-2xl font-black text-orange-600">{mesasOcupadas.length}</div>
                            <div className="text-[10px] text-orange-500">Ocupadas</div>
                        </div>
                        <div className="bg-green-50 rounded-xl p-3 text-center">
                            <div className="text-2xl font-black text-green-600">{mesasLivres.length}</div>
                            <div className="text-[10px] text-green-500">Livres</div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Bottom Nav */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2 flex justify-center shadow-lg">
                <a href={route('garcom.index')} target="_blank" className="flex flex-col items-center gap-1 text-violet-600 py-2">
                    <Clock className="w-6 h-6" />
                    <span className="text-[10px] font-medium">Ver Pedidos Prontos</span>
                </a>
            </nav>

            {/* Modal Abrir Mesa / Nova Comanda */}
            {abrirModal && (
                <div className="fixed inset-0 z-50 flex items-end justify-center">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setAbrirModal(null)} />
                    <div className="relative bg-white w-full max-w-lg rounded-t-3xl p-6 shadow-2xl">
                        <div className="flex items-center justify-between mb-1">
                            <h2 className="text-xl font-bold text-slate-800">
                                Abrir Mesa {abrirModal.numero_mesa}
                            </h2>
                            <button onClick={() => setAbrirModal(null)} className="p-2 hover:bg-slate-100 rounded-xl">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>
                        <p className="text-sm text-slate-500 mb-5">
                            Digite o nome do cliente ou grupo (opcional). Se deixar em branco, será registrado como "Comanda 1".
                        </p>

                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Nome da Comanda
                            </label>
                            <input
                                type="text"
                                value={nomeComanda}
                                onChange={(e) => setNomeComanda(e.target.value.toUpperCase())}
                                placeholder="ex: JOÃO E MARIA, MESA ANIVERSÁRIO..."
                                className="w-full px-4 py-3 bg-slate-100 rounded-xl text-base focus:ring-2 focus:ring-violet-500 focus:outline-none uppercase"
                                autoFocus
                                maxLength={100}
                                onKeyDown={(e) => e.key === 'Enter' && confirmarAbertura()}
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setAbrirModal(null)}
                                className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={confirmarAbertura}
                                disabled={loading}
                                className="flex-1 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-bold shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
                            >
                                <Plus className="w-5 h-5" />
                                {loading ? 'Abrindo...' : 'Abrir Mesa'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
