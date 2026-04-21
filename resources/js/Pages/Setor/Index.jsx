import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';
import { UtensilsCrossed, Bell, Printer } from 'lucide-react';

export default function SetorIndex({ auth, setor, itens }) {
    // Determine the theme colors based on the sector for visual distinction
    const isCozinha = setor === 'Cozinha';
    const themeColor = isCozinha ? 'orange' : 'cobalt';

    const handleConcluir = () => {
        const container = document.getElementById('toast-container');
        if (container) {
            const toast = document.createElement('div');
            toast.className = 'bg-zinc-800 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-bottom-8';
            toast.innerHTML = `
                <div class="bg-${themeColor}-500/20 p-1 rounded-full"><svg class="w-5 h-5 text-${themeColor}-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg></div>
                <div>
                    <p class="font-medium text-sm">Item preparado e notificado!</p>
                    <p class="text-xs text-zinc-400">Garçom avisado.</p>
                </div>
            `;
            container.appendChild(toast);
            setTimeout(() => toast.remove(), 4000);
        }
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isCozinha ? 'bg-orange-100 text-orange-600' : 'bg-cobalt-100 text-cobalt-600'}`}>
                        <UtensilsCrossed className="w-5 h-5" />
                    </div>
                    <h2 className="font-semibold text-2xl text-gray-900 leading-tight">Painel da {setor}</h2>
                </div>
            }
        >
            <Head title={`Painel da ${setor}`} />

            {itens && itens.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {itens.map((pi, index) => (
                        <div key={index} className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden flex flex-col ${isCozinha ? 'border-orange-100 hover:border-orange-200' : 'border-cobalt-100 hover:border-cobalt-200'}`}>
                            <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                                <span className="font-bold text-gray-900 text-lg">Mesa {pi.pedido?.mesa?.numero_mesa || '?'}</span>
                                <span className="text-xs font-bold uppercase tracking-wider text-gray-400 bg-white px-2 py-1 rounded shadow-sm">
                                    Pedido #{pi.pedido?.id?.substring(0, 4)}
                                </span>
                            </div>
                            <div className="p-5 flex-1 flex flex-col justify-center items-center text-center">
                                <h3 className="text-2xl font-black text-gray-900 leading-tight mb-2">
                                    <span className="text-gray-400 font-medium mr-1">{pi.quantidade}x</span>
                                    {pi.item?.nome}
                                </h3>
                                {pi.observacoes && (
                                    <p className="mt-3 text-sm font-medium text-red-600 bg-red-50 p-2 rounded-lg w-full">
                                        Obs: {pi.observacoes}
                                    </p>
                                )}
                            </div>
                            <div className="p-4 grid grid-cols-2 gap-2 border-t border-gray-100">
                                <button className="py-3 px-2 flex items-center justify-center gap-2 rounded-lg font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">
                                    <Printer className="w-4 h-4" /> Imprimir
                                </button>
                                <button onClick={handleConcluir} className={`py-3 px-2 flex items-center justify-center gap-2 rounded-lg font-semibold text-white shadow-sm transition-colors ${isCozinha ? 'bg-orange-500 hover:bg-orange-600' : 'bg-cobalt-500 hover:bg-cobalt-600'
                                    }`}>
                                    <Bell className="w-4 h-4" /> Pronto
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-16 text-center flex flex-col items-center justify-center min-h-[500px]">
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 animate-pulse ${isCozinha ? 'bg-orange-50' : 'bg-cobalt-50'}`}>
                        <UtensilsCrossed className={`w-10 h-10 ${isCozinha ? 'text-orange-300' : 'text-cobalt-300'}`} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Nenhum pedido na fila</h3>
                    <p className="text-gray-500 max-w-sm text-lg">
                        A {setor.toLowerCase()} está livre. Novos pedidos aparecerão aqui automaticamente.
                    </p>
                </div>
            )}
        </DashboardLayout>
    );
}
