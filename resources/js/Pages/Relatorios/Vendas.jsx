import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';
import { 
    ChevronLeft, ChevronRight, Download, 
    Calendar, Search, Filter, Printer
} from 'lucide-react';

export default function Vendas({ pedidos, filtros, totais }) {
    const { url } = usePage();
    
    const [dataInicio, setDataInicio] = useState(filtros.data_inicio);
    const [dataFim, setDataFim] = useState(filtros.data_fim);
    const [perPage, setPerPage] = useState(filtros.per_page);

    const aplicarFiltro = () => {
        router.get(route('relatorios.vendas'), {
            data_inicio: dataInicio,
            data_fim: dataFim,
            per_page: perPage,
        }, { preserveState: true });
    };

    const exportarPDF = () => {
        const params = new URLSearchParams({
            data_inicio: dataInicio,
            data_fim: dataFim,
        }).toString();
        window.open(`/relatorios/vendas/pdf?${params}`, '_blank');
    };

    const formatarData = (data) => {
        return new Date(data).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const formatarValor = (valor) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(valor);
    };

    return (
        <DashboardLayout title="Relatório de Vendas">
            <Head title="Relatório de Vendas" />
            
            <div className="p-6">
                {/* Cabeçalho */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Relatório de Vendas</h1>
                    <p className="text-gray-500">Consulta detalhada de vendas por período</p>
                </div>

                {/* Filtros */}
                <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
                    <div className="flex flex-wrap gap-4 items-end">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Data Início
                            </label>
                            <input
                                type="date"
                                value={dataInicio}
                                onChange={(e) => setDataInicio(e.target.value)}
                                className="border rounded-lg px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Data Fim
                            </label>
                            <input
                                type="date"
                                value={dataFim}
                                onChange={(e) => setDataFim(e.target.value)}
                                className="border rounded-lg px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Linhas por página
                            </label>
                            <select
                                value={perPage}
                                onChange={(e) => setPerPage(e.target.value)}
                                className="border rounded-lg px-3 py-2 text-sm"
                            >
                                <option value="15">15</option>
                                <option value="25">25</option>
                                <option value="50">50</option>
                            </select>
                        </div>
                        <button
                            onClick={aplicarFiltro}
                            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
                        >
                            <Filter className="w-4 h-4 inline mr-2" />
                            Filtrar
                        </button>
                        <button
                            onClick={exportarPDF}
                            className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition"
                        >
                            <Printer className="w-4 h-4 inline mr-2" />
                            Imprimir
                        </button>
                    </div>
                </div>

                {/* Totais */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                    <div className="bg-white rounded-xl shadow-sm border p-4">
                        <p className="text-sm text-gray-500">Subtotal</p>
                        <p className="text-xl font-bold text-gray-800">{formatarValor(totais.subtotal)}</p>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border p-4">
                        <p className="text-sm text-gray-500">Descontos</p>
                        <p className="text-xl font-bold text-red-500">{formatarValor(totais.descontos || 0)}</p>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border p-4">
                        <p className="text-sm text-gray-500">Taxa Serviço</p>
                        <p className="text-xl font-bold text-indigo-600">{formatarValor(totais.taxa)}</p>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border p-4">
                        <p className="text-sm text-gray-500">Faturamento</p>
                        <p className="text-xl font-bold text-green-600">{formatarValor(totais.faturamento)}</p>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border p-4">
                        <p className="text-sm text-gray-500">Pedidos</p>
                        <p className="text-xl font-bold text-gray-800">{totais.pedidos}</p>
                    </div>
                </div>

                {/* Tabela */}
                <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hora</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mesa</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Garçom</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Subtotal</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Taxa</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
{pedidos.data.map((pedido) => (
                                    <tr key={pedido.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm text-gray-900">
                                            {formatarData(pedido.created_at)}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">
                                            {new Date(pedido.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-900">
                                            {pedido.mesa?.numero_mesa || '-'}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">
                                            {pedido.garcom?.name || '-'}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">
                                            {pedido.status}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right text-gray-900">
                                            {formatarValor(parseFloat(pedido.total || 0) - parseFloat(pedido.taxa_servico || 0) + parseFloat(pedido.desconto || 0))}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right text-gray-600">
                                            {formatarValor(pedido.taxa_servico || 0)}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">
                                            {formatarValor(pedido.total)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Paginação */}
                    <div className="px-4 py-3 border-t bg-gray-50 flex items-center justify-between">
                        <div className="text-sm text-gray-600">
                            Mostrando {pedidos.from} - {pedidos.to} de {pedidos.total} resultados
                        </div>
                        <div className="flex gap-2">
                            {pedidos.prev_page_url && (
                                <button
                                    onClick={() => router.get(pedidos.prev_page_url)}
                                    className="p-2 rounded hover:bg-gray-200"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                            )}
                            {pedidos.next_page_url && (
                                <button
                                    onClick={() => router.get(pedidos.next_page_url)}
                                    className="p-2 rounded hover:bg-gray-200"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}