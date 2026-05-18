import { useState } from 'react';
import { router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';
import { Filter, Users, DollarSign, ShoppingBag, Printer, X, Eye } from 'lucide-react';

export default function Garcons({ garcons, filtros, totais, comissao_percentual }) {
    const [dataInicio, setDataInicio] = useState(filtros.data_inicio);
    const [dataFim, setDataFim] = useState(filtros.data_fim);
    const [garcomSelecionado, setGarcomSelecionado] = useState(null);
    const comissaoPct = comissao_percentual ?? 10;

    const aplicarFiltro = () => {
        router.get(route('relatorios.garcons'), {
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

    const verVendas = (garcom) => {
        setGarcomSelecionado(garcom);
    };

    const fecharModal = () => {
        setGarcomSelecionado(null);
    };

    return (
        <DashboardLayout title="Relatório de Garçons">
            <Head title="Relatório de Garçons" />
            
            <div className="p-6">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Relatório de Garçons</h1>
                    <p className="text-gray-500">Desempenho dos garçons por período</p>
                </div>

                {/* Filtros */}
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
                        <button onClick={() => window.open(`/relatorios/garcons/pdf?data_inicio=${dataInicio}&data_fim=${dataFim}`, '_blank')} className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700">
                            <Printer className="w-4 h-4 inline mr-2" />Imprimir
                        </button>
                    </div>
                </div>

                {/* Totais */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-xl shadow-sm border p-4">
                        <div className="flex items-center gap-3">
                            <div className="bg-green-100 p-2 rounded-lg">
                                <DollarSign className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Faturamento Total</p>
                                <p className="text-xl font-bold text-gray-800">{formatarValor(totais.faturamento)}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border p-4">
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-100 p-2 rounded-lg">
                                <ShoppingBag className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Pedidos Total</p>
                                <p className="text-xl font-bold text-gray-800">{totais.pedidos}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border p-4">
                        <div className="flex items-center gap-3">
                            <div className="bg-purple-100 p-2 rounded-lg">
                                <Users className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Comissão Total ({comissaoPct}%)</p>
                                <p className="text-xl font-bold text-gray-800">{formatarValor(totais.comissao)}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabela */}
                <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Garçom</th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Pedidos</th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Faturamento</th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Comissão ({comissaoPct}%)</th>
                                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {garcons.map((garcom) => (
                                <tr key={garcom.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600">
                                                {garcom.nome.charAt(0)}
                                            </div>
                                            {garcom.nome}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-right">{garcom.pedidos}</td>
                                    <td className="px-4 py-3 text-sm text-right text-gray-900">{formatarValor(garcom.faturamento)}</td>
                                    <td className="px-4 py-3 text-sm text-right text-purple-600 font-medium">{formatarValor(garcom.comissao)}</td>
                                    <td className="px-4 py-3 text-center">
                                        <button 
                                            onClick={() => verVendas(garcom)}
                                            className="text-indigo-600 hover:text-indigo-900 p-1 rounded hover:bg-indigo-50"
                                            title="Ver vendas"
                                        >
                                            <Eye className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-gray-50 font-medium">
                            <tr>
                                <td className="px-4 py-3 text-right">TOTAL</td>
                                <td className="px-4 py-3 text-right">{totais.pedidos}</td>
                                <td className="px-4 py-3 text-right">{formatarValor(totais.faturamento)}</td>
                                <td className="px-4 py-3 text-right text-purple-600">{formatarValor(totais.comissao)}</td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {/* Modal de vendas do garçom */}
            {garcomSelecionado && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="bg-indigo-600 text-white px-6 py-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold">Vendas de {garcomSelecionado.nome}</h2>
                                <p className="text-sm text-indigo-200">
                                    {garcomSelecionado.pedidos} pedidos • 
                                    Faturamento: {formatarValor(garcomSelecionado.faturamento)} • 
                                    Comissão: {formatarValor(garcomSelecionado.comissao)}
                                </p>
                            </div>
                            <button onClick={fecharModal} className="p-2 hover:bg-white/10 rounded-lg">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-auto p-6">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Mesa</th>
                                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Taxa</th>
                                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Desconto</th>
                                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Subtotal</th>
                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {garcomSelecionado.vendas.map((venda) => (
                                        <tr key={venda.id} className="hover:bg-gray-50">
                                            <td className="px-3 py-2 text-sm">{venda.mesa}</td>
                                            <td className="px-3 py-2 text-sm text-right">{formatarValor(venda.total)}</td>
                                            <td className="px-3 py-2 text-sm text-right text-red-500">{venda.taxa_servico > 0 ? '-' + formatarValor(venda.taxa_servico) : '-'}</td>
                                            <td className="px-3 py-2 text-sm text-right text-green-500">{venda.desconto > 0 ? '-' + formatarValor(venda.desconto) : '-'}</td>
                                            <td className="px-3 py-2 text-sm text-right font-medium">{formatarValor(venda.subtotal)}</td>
                                            <td className="px-3 py-2 text-sm text-gray-500">{venda.created_at}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}