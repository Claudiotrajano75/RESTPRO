import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { 
    History, Search, Calendar, User, DollarSign, 
    ArrowRight, Lock, Unlock, FileText
} from 'lucide-react';

export default function CaixaHistorico({ auth, caixas, filtros }) {
    const [status, setStatus] = useState(filtros?.status || '');
    const [dataInicio, setDataInicio] = useState(filtros?.data_inicio || '');
    const [dataFim, setDataFim] = useState(filtros?.data_fim || '');

    const formatMoney = (val) => {
        const v = parseFloat(val) || 0;
        return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    };

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('pt-BR');
    };

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('caixa.historico'), {
            status,
            data_inicio: dataInicio,
            data_fim: dataFim
        }, { preserveState: true });
    };

    const handleClear = () => {
        setStatus('');
        setDataInicio('');
        setDataFim('');
        router.get(route('caixa.historico'));
    };

    return (
        <DashboardLayout user={auth?.user}>
            <Head title="Histórico de Caixas" />

            <div className="mb-8">
                <h2 className="text-3xl font-black text-gray-900 tracking-tight">Histórico de Caixas</h2>
                <p className="text-gray-500 font-medium">Consulte e imprima relatórios de caixas anteriores.</p>
            </div>

            {/* Filtros */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
                <form onSubmit={handleFilter} className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1 w-full">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Status</label>
                        <select 
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full rounded-xl border-gray-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 font-medium text-gray-700"
                        >
                            <option value="">Todos</option>
                            <option value="aberto">Aberto</option>
                            <option value="fechado">Fechado</option>
                        </select>
                    </div>
                    <div className="flex-1 w-full">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Data Início</label>
                        <input 
                            type="date" 
                            value={dataInicio}
                            onChange={(e) => setDataInicio(e.target.value)}
                            className="w-full rounded-xl border-gray-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 font-medium text-gray-700"
                        />
                    </div>
                    <div className="flex-1 w-full">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Data Fim</label>
                        <input 
                            type="date" 
                            value={dataFim}
                            onChange={(e) => setDataFim(e.target.value)}
                            className="w-full rounded-xl border-gray-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 font-medium text-gray-700"
                        />
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                        <button 
                            type="button"
                            onClick={handleClear}
                            className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-colors"
                        >
                            Limpar
                        </button>
                        <button 
                            type="submit"
                            className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2"
                        >
                            <Search className="w-4 h-4" />
                            Filtrar
                        </button>
                    </div>
                </form>
            </div>

            {/* Tabela de Resultados */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50/50 text-gray-400 text-[10px] uppercase font-black">
                            <tr>
                                <th className="px-6 py-4 text-left">ID / Data</th>
                                <th className="px-6 py-4 text-left">Status</th>
                                <th className="px-6 py-4 text-left">Operadores (Abertura / Fechamento)</th>
                                <th className="px-6 py-4 text-right">Saldo Inicial</th>
                                <th className="px-6 py-4 text-right">Saldo Final</th>
                                <th className="px-6 py-4 text-right">Ação</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {caixas.data.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center">
                                        <History className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                                        <p className="text-gray-500 font-medium">Nenhum caixa encontrado para os filtros informados.</p>
                                    </td>
                                </tr>
                            ) : (
                                caixas.data.map((caixa) => (
                                    <tr key={caixa.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900">#{caixa.id}</div>
                                            <div className="text-gray-500 flex items-center gap-1 mt-1">
                                                <Calendar className="w-3 h-3" />
                                                {formatDate(caixa.data)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 w-max ${
                                                caixa.status === 'aberto' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-600'
                                            }`}>
                                                {caixa.status === 'aberto' ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                                                {caixa.status === 'aberto' ? 'Aberto' : 'Fechado'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-1 text-gray-600" title="Aberto por">
                                                    <Unlock className="w-3 h-3 text-gray-400" />
                                                    {caixa.usuario?.name || 'Sistema'}
                                                </div>
                                                {caixa.status === 'fechado' && (
                                                    <div className="flex items-center gap-1 text-gray-600" title="Fechado por">
                                                        <Lock className="w-3 h-3 text-gray-400" />
                                                        {caixa.fechamento?.usuario?.name || caixa.usuario?.name}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right font-medium text-gray-600">
                                            {formatMoney(caixa.saldo_inicial)}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className={`font-bold ${caixa.status === 'aberto' ? 'text-gray-400' : 'text-gray-900'}`}>
                                                {caixa.status === 'aberto' ? '-' : formatMoney(caixa.saldo_final)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link 
                                                href={route('caixa.detalhes', caixa.id)}
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-indigo-600 font-bold hover:bg-indigo-50 hover:border-indigo-200 transition-colors shadow-sm"
                                            >
                                                <FileText className="w-4 h-4" />
                                                Ver Detalhes
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Paginação */}
                {caixas.links && caixas.links.length > 3 && (
                    <div className="px-6 py-4 border-t border-gray-50 flex items-center justify-center flex-wrap gap-1">
                        {caixas.links.map((link, k) => (
                            <Link
                                key={k}
                                href={link.url || '#'}
                                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                                    link.active 
                                        ? 'bg-indigo-600 text-white shadow-md' 
                                        : !link.url 
                                            ? 'text-gray-300 cursor-not-allowed' 
                                            : 'text-gray-600 hover:bg-gray-100'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
