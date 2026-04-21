import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Filter, Printer } from 'lucide-react';

export default function Produtos({ itens, filtros }) {
    const [dataInicio, setDataInicio] = useState(filtros.data_inicio);
    const [dataFim, setDataFim] = useState(filtros.data_fim);

    const aplicarFiltro = () => {
        router.get(route('relatorios.produtos'), {
            data_inicio: dataInicio,
            data_fim: dataFim,
        }, { preserveState: true });
    };

    const formatarValor = (valor) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(valor);
    };

    return (
        <DashboardLayout title="Relatório de Produtos">
            <Head title="Relatório de Produtos" />
            
            <div className="p-6">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Relatório de Produtos</h1>
                    <p className="text-gray-500">produtos mais vendidos no período</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
                    <div className="flex flex-wrap gap-4 items-end">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Data Início</label>
                            <input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Data Fim</label>
                            <input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
                        </div>
                        <button onClick={aplicarFiltro} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
                            <Filter className="w-4 h-4 inline mr-2" />Filtrar
                        </button>
                        <button onClick={() => window.open(`/relatorios/produtos/pdf?data_inicio=${dataInicio}&data_fim=${dataFim}`, '_blank')} className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700">
                            <Printer className="w-4 h-4 inline mr-2" />Imprimir
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produto</th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Quantidade</th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Valor Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {itens.data.map((item) => (
                                <tr key={item.item_id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 text-sm text-gray-900">{item.item?.nome || '-'}</td>
                                    <td className="px-4 py-3 text-sm text-right font-medium">{item.quantidade_total}</td>
                                    <td className="px-4 py-3 text-sm text-right text-gray-900">{formatarValor(item.valor_total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="px-4 py-3 border-t bg-gray-50 flex items-center justify-between">
                        <div className="text-sm text-gray-600">Mostrando {itens.from} - {itens.to} de {itens.total}</div>
                        <div className="flex gap-2">
                            {itens.prev_page_url && (
                                <button onClick={() => router.get(itens.prev_page_url)} className="p-2 rounded hover:bg-gray-200">
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                            )}
                            {itens.next_page_url && (
                                <button onClick={() => router.get(itens.next_page_url)} className="p-2 rounded hover:bg-gray-200">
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