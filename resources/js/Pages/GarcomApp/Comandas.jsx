import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowLeft, Users, Plus, ShoppingCart, ChevronRight, UtensilsCrossed } from 'lucide-react';

export default function Comandas({ mesa, comandas, garcomLogado }) {
    const [novaComandaModal, setNovaComandaModal] = useState(false);
    const [nomeComanda, setNomeComanda] = useState('');
    const [loading, setLoading] = useState(false);

    const totalMesa = comandas.reduce((acc, c) => acc + parseFloat(c.total || 0), 0);

    const criarNovaComanda = () => {
        setLoading(true);
        router.post(route('garcom.app.nova-comanda', mesa.id), {
            comanda_nome: nomeComanda.trim() || null,
        }, {
            onFinish: () => setLoading(false),
            onError: () => setLoading(false),
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
            <Head title={`Mesa ${mesa.numero_mesa} — Comandas`} />

            {/* Header */}
            <header className="bg-gradient-to-r from-violet-600 to-purple-600 text-white px-4 py-4 sticky top-0 z-40 shadow-lg">
                <div className="flex items-center gap-3">
                    <a href={route('garcom.app.index')} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                        <ArrowLeft className="w-6 h-6" />
                    </a>
                    <div className="flex-1">
                        <h1 className="font-bold text-xl">Mesa {mesa.numero_mesa}</h1>
                        <p className="text-xs text-violet-200">
                            {comandas.length} comanda(s) • Total: R$ {totalMesa.toFixed(2).replace('.', ',')}
                        </p>
                    </div>
                    <div className="bg-white/20 rounded-2xl px-3 py-2 text-center">
                        <div className="text-lg font-bold">{comandas.length}</div>
                        <div className="text-[10px] text-violet-200">comandas</div>
                    </div>
                </div>
            </header>

            <main className="p-4 space-y-3 pb-32">
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
                    Selecione uma comanda para atender
                </p>

                {/* Lista de Comandas */}
                {comandas.map((comanda) => {
                    const label = comanda.comanda_nome || `Comanda ${comanda.comanda_numero}`;
                    const totalItens = comanda.itens?.length || 0;
                    const itensProntos = comanda.itens?.filter(i => i.status_kds === 'pronto').length || 0;

                    return (
                        <a
                            key={comanda.id}
                            href={route('garcom.app.pedido', comanda.id)}
                            className="block bg-white rounded-2xl shadow-md p-4 border-2 border-transparent hover:border-violet-300 active:scale-[0.98] transition-all"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-violet-100 flex items-center justify-center flex-shrink-0">
                                    <UtensilsCrossed className="w-7 h-7 text-violet-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-slate-800 text-lg truncate">{label}</h3>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-xs text-slate-500">{totalItens} item(ns)</span>
                                        {itensProntos > 0 && (
                                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium animate-pulse">
                                                {itensProntos} pronto(s) 🍽️
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="text-right flex-shrink-0">
                                    <p className="font-black text-2xl text-emerald-600">
                                        R$ {parseFloat(comanda.total || 0).toFixed(2).replace('.', ',')}
                                    </p>
                                    <ChevronRight className="w-5 h-5 text-slate-400 ml-auto mt-1" />
                                </div>
                            </div>
                        </a>
                    );
                })}

                {/* Card total da mesa */}
                <div className="bg-slate-800 text-white rounded-2xl p-4 flex items-center justify-between shadow-lg">
                    <div className="flex items-center gap-3">
                        <ShoppingCart className="w-6 h-6 text-slate-300" />
                        <span className="font-semibold text-slate-200">Total da Mesa</span>
                    </div>
                    <span className="font-black text-2xl text-emerald-400">
                        R$ {totalMesa.toFixed(2).replace('.', ',')}
                    </span>
                </div>
            </main>

            {/* Botão Flutuante — Nova Comanda */}
            <div className="fixed bottom-6 left-4 right-4">
                <button
                    onClick={() => setNovaComandaModal(true)}
                    className="w-full py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-2xl font-bold text-lg shadow-2xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
                >
                    <Plus className="w-6 h-6" />
                    Nova Comanda
                </button>
            </div>

            {/* Modal Nova Comanda */}
            {novaComandaModal && (
                <div className="fixed inset-0 z-50 flex items-end justify-center">
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setNovaComandaModal(false)}
                    />
                    <div className="relative bg-white w-full max-w-lg rounded-t-3xl p-6 shadow-2xl">
                        <h2 className="text-xl font-bold text-slate-800 mb-1">Nova Comanda</h2>
                        <p className="text-sm text-slate-500 mb-5">
                            Digite o nome do cliente ou grupo (opcional). Se deixar em branco, será "Comanda {comandas.length + 1}".
                        </p>

                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Nome da Comanda
                            </label>
                            <input
                                type="text"
                                value={nomeComanda}
                                onChange={(e) => setNomeComanda(e.target.value.toUpperCase())}
                                placeholder={`ex: JO\u00c3O E MARIA, COMANDA ${comandas.length + 1}...`}
                                className="w-full px-4 py-3 bg-slate-100 rounded-xl text-base focus:ring-2 focus:ring-violet-500 focus:outline-none uppercase"
                                autoFocus
                                maxLength={100}
                                onKeyDown={(e) => e.key === 'Enter' && criarNovaComanda()}
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setNovaComandaModal(false)}
                                className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={criarNovaComanda}
                                disabled={loading}
                                className="flex-1 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-bold shadow-lg disabled:opacity-60"
                            >
                                {loading ? 'Criando...' : 'Criar Comanda'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
