import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { 
    Users, ChevronRight, ShoppingCart, 
    CheckCircle, Clock, UtensilsCrossed, Armchair, LogOut, User, RefreshCw
} from 'lucide-react';

export default function Index({ auth, mesas, garcomLogado }) {
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            setRefreshing(true);
            router.reload({ only: ['mesas'] });
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (refreshing) {
            setRefreshing(false);
        }
    }, [mesas]);
    const getItemCount = (mesa) => {
        let total = 0;
        if (mesa.pedidos) {
            mesa.pedidos.forEach(pedido => {
                if (pedido.itens) {
                    pedido.itens.forEach(item => {
                        total += item.quantidade || 1;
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
                        if (item.status_kds === 'pronto') {
                            prontos++;
                        }
                    });
                }
            });
        }
        return prontos;
    };

    const mesasLivres = mesas?.filter(m => m.status === 'livre') || [];
    const mesasReservadas = mesas?.filter(m => m.status === 'reservada') || [];
    const mesasOcupadas = mesas?.filter(m => m.status === 'ocupada') || [];
    const totalItens = mesas?.reduce((acc, m) => acc + getItemCount(m), 0) || 0;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
            <Head title="App Garçom" />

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
                            <button
                                type="submit"
                                className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </form>
                    </div>
                </div>
            </header>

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

                                        {mesa.atendente && (
                                            <div className={`absolute -top-2 -left-2 text-[10px] px-2 py-1 rounded-full font-bold shadow-lg ${
                                                souEu ? 'bg-violet-500 text-white' : 'bg-gray-500 text-white'
                                            }`}>
                                                {souEu ? 'Voce' : mesa.atendente.name.split(' ')[0]}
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

                {mesasReservadas.length > 0 && (
                    <section>
                        <h2 className="text-sm font-bold text-yellow-600 uppercase mb-3 flex items-center gap-2">
                            Reservadas
                        </h2>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                            {mesasReservadas.map(mesa => (
                                <Link
                                    key={mesa.id}
                                    href={route('garcom.app.mesa', mesa.id)}
                                    className="bg-yellow-50 rounded-2xl p-3 shadow-sm border-2 border-yellow-200 text-center hover:border-yellow-400 hover:shadow-md transition-all active:scale-95"
                                >
                                    <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-yellow-100 flex items-center justify-center">
                                        <Armchair className="w-5 h-5 text-yellow-600" />
                                    </div>
                                    <span className="text-lg font-bold text-yellow-700">Mesa {mesa.numero_mesa}</span>
                                    <div className="text-[10px] text-yellow-600 mt-1">
                                        Reservada
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                <section>
                    <h2 className="text-sm font-bold text-slate-600 uppercase mb-3 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        Disponiveis
                    </h2>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {mesasLivres.map(mesa => (
                            <Link
                                key={mesa.id}
                                href={route('garcom.app.mesa', mesa.id)}
                                className="bg-white rounded-2xl p-3 shadow-sm border-2 border-dashed border-slate-200 text-center hover:border-green-400 hover:shadow-md transition-all active:scale-95"
                            >
                                <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-green-50 flex items-center justify-center">
                                    <Armchair className="w-5 h-5 text-green-400" />
                                </div>
                                <span className="text-lg font-bold text-slate-700">{mesa.numero_mesa}</span>
                                <div className="text-[10px] text-slate-400 mt-1">
                                    {mesa.capacidade} lug.
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Estatísticas rápidas */}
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

            {/* Bottom Nav - Só App Garçom */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2 flex justify-center shadow-lg">
                <a href={route('garcom.index')} target="_blank" className="flex flex-col items-center gap-1 text-violet-600 py-2">
                    <Clock className="w-6 h-6" />
                    <span className="text-[10px] font-medium">Ver Pedidos Prontos</span>
                </a>
            </nav>
        </div>
    );
}
