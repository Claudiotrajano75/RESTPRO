import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { 
    ArrowUpCircle, ArrowDownCircle, Filter, Calendar, 
    TrendingUp, TrendingDown, Package, User
} from 'lucide-react';

export default function Movimentacoes({ auth, movimentacoes }) {
    const [filterType, setFilterType] = useState('todos');
    const [filterDate, setFilterDate] = useState('');

    const filteredMovimentacoes = movimentacoes?.filter(m => {
        if (filterType !== 'todos' && m.tipo !== filterType) return false;
        if (filterDate && !m.created_at.startsWith(filterDate)) return false;
        return true;
    }) || [];

    const totalEntradas = filteredMovimentacoes
        .filter(m => m.tipo === 'entrada')
        .reduce((acc, m) => acc + Number(m.quantidade), 0);

    const totalSaidas = filteredMovimentacoes
        .filter(m => m.tipo === 'saida')
        .reduce((acc, m) => acc + Number(m.quantidade), 0);

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                        Movimentações de Estoque
                    </h2>
                    <button
                        onClick={() => router.visit(route('estoque.index'))}
                        className="text-sm text-cobalt-600 hover:text-cobalt-700 font-medium"
                    >
                        ← Voltar ao Estoque
                    </button>
                </div>
            }
        >
            <Head title="Movimentações" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="bg-green-100 p-3 rounded-xl">
                            <ArrowUpCircle className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Total de Entradas</p>
                            <p className="text-2xl font-bold text-green-600">{totalEntradas.toFixed(3)}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="bg-orange-100 p-3 rounded-xl">
                            <ArrowDownCircle className="w-6 h-6 text-orange-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Total de Saídas</p>
                            <p className="text-2xl font-bold text-orange-600">{totalSaidas.toFixed(3)}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="bg-cobalt-100 p-3 rounded-xl">
                            <Package className="w-6 h-6 text-cobalt-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Saldo Líquido</p>
                            <p className={`text-2xl font-bold ${(totalEntradas - totalSaidas) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {(totalEntradas - totalSaidas).toFixed(3)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex flex-wrap gap-4">
                    <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-gray-400" />
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="border-gray-200 rounded-lg text-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                        >
                            <option value="todos">Todos os tipos</option>
                            <option value="entrada">Apenas Entradas</option>
                            <option value="saida">Apenas Saídas</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <input
                            type="date"
                            value={filterDate}
                            onChange={(e) => setFilterDate(e.target.value)}
                            className="border-gray-200 rounded-lg text-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                        />
                        {filterDate && (
                            <button
                                onClick={() => setFilterDate('')}
                                className="text-xs text-cobalt-600 hover:text-cobalt-700"
                            >
                                Limpar
                            </button>
                        )}
                    </div>
                </div>

                {filteredMovimentacoes.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 uppercase text-gray-500 text-xs font-semibold">
                                <tr>
                                    <th className="px-6 py-4">Data/Hora</th>
                                    <th className="px-6 py-4">Item</th>
                                    <th className="px-6 py-4 text-center">Tipo</th>
                                    <th className="px-6 py-4 text-right">Quantidade</th>
                                    <th className="px-6 py-4">Motivo</th>
                                    <th className="px-6 py-4">Usuário</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredMovimentacoes.map((m) => (
                                    <tr key={m.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-gray-500">
                                            {formatDate(m.created_at)}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900">
                                            {m.item?.nome || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {m.tipo === 'entrada' ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                                    <ArrowUpCircle className="w-3.5 h-3.5" />
                                                    Entrada
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                                                    <ArrowDownCircle className="w-3.5 h-3.5" />
                                                    Saída
                                                </span>
                                            )}
                                        </td>
                                        <td className={`px-6 py-4 text-right font-bold ${
                                            m.tipo === 'entrada' ? 'text-green-600' : 'text-orange-600'
                                        }`}>
                                            {m.tipo === 'entrada' ? '+' : '-'}{Number(m.quantidade).toFixed(3)} {m.item?.unidade_medida}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">
                                            {m.motivo || '-'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">
                                            <div className="flex items-center gap-2">
                                                <User className="w-4 h-4" />
                                                {m.usuario?.name || 'Sistema'}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                            <Package className="w-8 h-8 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">
                            Nenhuma movimentação encontrada
                        </h3>
                        <p className="text-gray-500 max-w-sm text-sm">
                            Não há movimentações que correspondam aos filtros selecionados.
                        </p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
