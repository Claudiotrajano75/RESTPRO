import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Filter, Printer, X, Search, Calendar } from 'lucide-react';

export default function Cancelados({ pedidos, itens_cancelados, filtros, totais }) {
    const { props } = usePage();
    const [dataInicio, setDataInicio] = useState(filtros.data_inicio);
    const [dataFim, setDataFim] = useState(filtros.data_fim);
    const [activeTab, setActiveTab] = useState('pedidos'); // 'pedidos' ou 'itens'

    const formatarData = (data) => {
        return new Date(data).toLocaleDateString('pt-BR');
    };

    const formatarHora = (data) => {
        return new Date(data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    };

    const formatarValor = (valor) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0);
    };

    const aplicarFiltro = () => {
        router.get(route('relatorios.cancelados'), {
            data_inicio: dataInicio,
            data_fim: dataFim,
        }, { replace: true, preserveState: true });
    };

    return (
        <DashboardLayout user={props.auth?.user}>
            <Head title="Cancelamentos - RestPro" />
            
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Relatório de Cancelamentos</h1>
                            <p className="text-gray-600">Histórico de pedidos inteiros e itens avulsos estornados</p>
                        </div>
                        <button 
                            onClick={() => window.open(`/relatorios/cancelados/pdf?data_inicio=${dataInicio}&data_fim=${dataFim}&tipo=${activeTab}`, '_blank')}
                            className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 flex items-center gap-2"
                            title="Nota: o PDF de itens precisa ser implementado futuramente, atualmente exibe pedidos"
                        >
                            <Printer className="w-4 h-4" />
                            Imprimir
                        </button>
                    </div>

                    {/* Filtros */}
                    <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
                        <div className="flex flex-col md:flex-row items-end gap-4 justify-between">
                            <div className="flex items-end gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Data Início</label>
                                    <input
                                        type="date"
                                        value={dataInicio}
                                        onChange={(e) => setDataInicio(e.target.value)}
                                        className="px-3 py-2 border rounded-lg text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Data Fim</label>
                                    <input
                                        type="date"
                                        value={dataFim}
                                        onChange={(e) => setDataFim(e.target.value)}
                                        className="px-3 py-2 border rounded-lg text-sm"
                                    />
                                </div>
                                <button 
                                    onClick={aplicarFiltro}
                                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
                                >
                                    <Filter className="w-4 h-4 inline mr-2" />
                                    Filtrar
                                </button>
                            </div>
                            
                            {/* Abas */}
                            <div className="flex p-1 bg-gray-100 rounded-lg">
                                <button 
                                    onClick={() => setActiveTab('pedidos')}
                                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'pedidos' ? 'bg-white shadow text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Pedidos ({totais.pedidos_qtd})
                                </button>
                                <button 
                                    onClick={() => setActiveTab('itens')}
                                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'itens' ? 'bg-white shadow text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Itens Avulsos ({totais.itens_qtd})
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Totais dinâmicos conforme aba */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-white rounded-xl shadow-sm border p-4">
                            <p className="text-sm text-gray-500">Valor Total Cancelado ({activeTab === 'pedidos' ? 'Pedidos' : 'Itens'})</p>
                            <p className="text-2xl font-bold text-red-600">
                                {formatarValor(activeTab === 'pedidos' ? totais.pedidos_valor : totais.itens_valor)}
                            </p>
                        </div>
                        <div className="bg-white rounded-xl shadow-sm border p-4">
                            <p className="text-sm text-gray-500">Quantidade Cancelada</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {activeTab === 'pedidos' ? totais.pedidos_qtd : totais.itens_qtd}
                            </p>
                        </div>
                    </div>

                    {/* Tabela */}
                    <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                        {activeTab === 'pedidos' ? (
                            <>
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data/Hora</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mesa</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Garçom</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Itens</th>
                                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Valor</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {pedidos.data.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                                                    Nenhum pedido inteiro foi cancelado no período
                                                </td>
                                            </tr>
                                        ) : (
                                            pedidos.data.map((pedido) => (
                                                <tr key={pedido.id} className="hover:bg-gray-50">
                                                    <td className="px-4 py-3 text-sm">
                                                        <div className="text-gray-900">{formatarData(pedido.created_at)}</div>
                                                        <div className="text-gray-500 text-xs">{formatarHora(pedido.created_at)}</div>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-900">
                                                        Mesa {pedido.mesa?.numero_mesa || '-'}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-600">
                                                        {pedido.garcom?.name || '-'}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-600">
                                                        {pedido.itens?.length || 0} itens
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-right font-medium text-red-600">
                                                        {formatarValor(pedido.total)}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>

                                {/* Paginação Pedidos */}
                                {pedidos.last_page > 1 && (
                                    <div className="px-4 py-3 border-t flex items-center justify-between">
                                        <button
                                            onClick={() => router.get(pedidos.prev_page_url, {}, { preserveState: true })}
                                            disabled={!pedidos.prev_page_url}
                                            className="px-3 py-1 border rounded text-sm disabled:opacity-50"
                                        >
                                            Anterior
                                        </button>
                                        <span className="text-sm text-gray-500">
                                            Página {pedidos.current_page} de {pedidos.last_page}
                                        </span>
                                        <button
                                            onClick={() => router.get(pedidos.next_page_url, {}, { preserveState: true })}
                                            disabled={!pedidos.next_page_url}
                                            className="px-3 py-1 border rounded text-sm disabled:opacity-50"
                                        >
                                            Próxima
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <>
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cancelado Em</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item / Qtd</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mesa</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Operador</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Motivo</th>
                                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Estorno</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {itens_cancelados.data.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                                                    Nenhum item avulso foi estornado no período
                                                </td>
                                            </tr>
                                        ) : (
                                            itens_cancelados.data.map((item) => (
                                                <tr key={item.id} className="hover:bg-gray-50">
                                                    <td className="px-4 py-3 text-sm">
                                                        <div className="text-gray-900">{formatarData(item.cancelado_em)}</div>
                                                        <div className="text-gray-500 text-xs">{formatarHora(item.cancelado_em)}</div>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-900">
                                                        <span className="font-semibold">{item.item?.nome || 'Item Removido'}</span>
                                                        <div className="text-gray-500 text-xs">{item.quantidade}x</div>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-600">
                                                        Mesa {item.pedido?.mesa?.numero_mesa || '-'}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-600">
                                                        {item.cancelador?.name || '-'}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-600">
                                                        <span className="bg-red-50 text-red-700 px-2 py-0.5 rounded text-xs">{item.motivo_cancelamento || 'Sem motivo'}</span>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-right font-medium text-red-600">
                                                        -{formatarValor(item.valor_total)}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>

                                {/* Paginação Itens */}
                                {itens_cancelados.last_page > 1 && (
                                    <div className="px-4 py-3 border-t flex items-center justify-between">
                                        <button
                                            onClick={() => router.get(itens_cancelados.prev_page_url, {}, { preserveState: true })}
                                            disabled={!itens_cancelados.prev_page_url}
                                            className="px-3 py-1 border rounded text-sm disabled:opacity-50"
                                        >
                                            Anterior
                                        </button>
                                        <span className="text-sm text-gray-500">
                                            Página {itens_cancelados.current_page} de {itens_cancelados.last_page}
                                        </span>
                                        <button
                                            onClick={() => router.get(itens_cancelados.next_page_url, {}, { preserveState: true })}
                                            disabled={!itens_cancelados.next_page_url}
                                            className="px-3 py-1 border rounded text-sm disabled:opacity-50"
                                        >
                                            Próxima
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}