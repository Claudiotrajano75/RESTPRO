import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router } from '@inertiajs/react';
import { useState, useEffect, useCallback } from 'react';
import { Search, Clock, ChefHat, DollarSign, ChevronDown, ChevronUp, Calendar } from 'lucide-react';

export default function PedidosIndex({ auth, pedidos, filtros = {} }) {
    const [filter, setFilter] = useState(filtros.status || 'Todos');
    const [busca, setBusca] = useState(filtros.busca || '');
    const [dataInicio, setDataInicio] = useState(filtros.data_inicio || '');
    const [dataFim, setDataFim] = useState(filtros.data_fim || '');
    const [pagina, setPagina] = useState(1);
    const [pedidoExpandido, setPedidoExpandido] = useState(null);
    const itensPorPagina = 10;

    const aplicarFiltros = useCallback((params) => {
        router.get(route('pedidos.index'), {
            ...params,
            _query: Date.now(),
        }, {
            replace: true,
            preserveState: true,
        });
    }, []);

    const [buscaTimeout, setBuscaTimeout] = useState(null);

    const handleBuscaChange = (valor) => {
        setBusca(valor);
        if (buscaTimeout) clearTimeout(buscaTimeout);
        setBuscaTimeout(setTimeout(() => {
            setPagina(1);
            aplicarFiltros({
                busca: valor,
                data_inicio: dataInicio,
                data_fim: dataFim,
                status: filter,
            });
        }, 500));
    };

    const handleFilterChange = (novoFilter) => {
        setFilter(novoFilter);
        setPagina(1);
        aplicarFiltros({
            busca,
            data_inicio: dataInicio,
            data_fim: dataFim,
            status: novoFilter,
        });
    };

    const handleDataChange = () => {
        setPagina(1);
        aplicarFiltros({
            busca,
            data_inicio: dataInicio,
            data_fim: dataFim,
            status: filter,
        });
    };

    const formatarData = (data) => {
        if (!data) return '-';
        return new Date(data).toLocaleString('pt-BR', { 
            day: '2-digit', 
            month: '2-digit', 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    };

    const statusBadge = (status) => {
        const cores = {
            'pendente': 'bg-yellow-100 text-yellow-700 border-yellow-200',
            'em_preparo': 'bg-blue-100 text-blue-700 border-blue-200',
            'servido': 'bg-green-100 text-green-700 border-green-200',
            'pago': 'bg-gray-100 text-gray-700 border-gray-200',
        };
        const labels = {
            'pendente': 'Pendente',
            'em_preparo': 'Em Preparo',
            'servido': 'Servido',
            'pago': 'Pago',
        };
        return (
            <span className={`px-2 py-0.5 rounded text-xs font-medium border ${cores[status] || cores.pendente}`}>
                {labels[status] || status}
            </span>
        );
    };

    const stats = {
        total: pedidos?.length || 0,
        pendentes: pedidos?.filter(p => p.status === 'pendente').length || 0,
        preparo: pedidos?.filter(p => p.status === 'em_preparo').length || 0,
        faturamento: pedidos?.reduce((sum, p) => sum + parseFloat(p.total || 0), 0) || 0,
    };

    const totalPaginas = Math.ceil(pedidos?.length || 0 / itensPorPagina) || 1;
    const pedidosPaginados = pedidos?.slice((pagina - 1) * itensPorPagina, pagina * itensPorPagina) || [];

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between w-full">
                    <h2 className="font-semibold text-xl text-gray-800">Pedidos</h2>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">{pedidos?.length || 0} pedidos</span>
                    </div>
                </div>
            }
        >
            <Head title="Pedidos" />

            {/* Cards de Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div className="bg-white rounded-lg border p-3">
                    <div className="flex items-center gap-2 text-gray-500 mb-1">
                        <Search className="w-4 h-4" />
                        <span className="text-xs">Total</span>
                    </div>
                    <p className="text-xl font-bold text-gray-800">{stats.total}</p>
                </div>
                <div className="bg-yellow-50 rounded-lg border border-yellow-200 p-3">
                    <div className="flex items-center gap-2 text-yellow-600 mb-1">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs">Pendentes</span>
                    </div>
                    <p className="text-xl font-bold text-yellow-700">{stats.pendentes}</p>
                </div>
                <div className="bg-blue-50 rounded-lg border border-blue-200 p-3">
                    <div className="flex items-center gap-2 text-blue-600 mb-1">
                        <ChefHat className="w-4 h-4" />
                        <span className="text-xs">Em Preparo</span>
                    </div>
                    <p className="text-xl font-bold text-blue-700">{stats.preparo}</p>
                </div>
                <div className="bg-green-50 rounded-lg border border-green-200 p-3">
                    <div className="flex items-center gap-2 text-green-600 mb-1">
                        <DollarSign className="w-4 h-4" />
                        <span className="text-xs">Faturamento</span>
                    </div>
                    <p className="text-xl font-bold text-green-700">R$ {stats.faturamento.toFixed(2)}</p>
                </div>
            </div>

            {/* Filtros */}
            <div className="bg-white rounded-lg border p-3 mb-4">
                <div className="flex flex-wrap items-center gap-3">
                    {/* Data Início */}
                    <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <input
                            type="date"
                            value={dataInicio}
                            onChange={(e) => { setDataInicio(e.target.value); }}
                            onBlur={handleDataChange}
                            className="px-2 py-1.5 border rounded-lg text-sm"
                        />
                    </div>
                    
                    <span className="text-gray-400">até</span>
                    
                    {/* Data Fim */}
                    <div className="flex items-center gap-1">
                        <input
                            type="date"
                            value={dataFim}
                            onChange={(e) => { setDataFim(e.target.value); }}
                            onBlur={handleDataChange}
                            className="px-2 py-1.5 border rounded-lg text-sm"
                        />
                    </div>

                    {/* Busca */}
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar pedido..."
                            value={busca}
                            onChange={(e) => handleBuscaChange(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm"
                        />
                    </div>
                    
                    {/* Status */}
                    <div className="flex gap-1">
                        {['Todos', 'Pendente', 'Em Preparo', 'Servido', 'Pago'].map(f => (
                            <button
                                key={f}
                                onClick={() => handleFilterChange(f)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                                    filter === f 
                                        ? 'bg-gray-800 text-white' 
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Tabela */}
            <div className="bg-white rounded-lg border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="text-left px-4 py-2 font-medium text-gray-500">#ID</th>
                                <th className="text-left px-4 py-2 font-medium text-gray-500">Mesa</th>
                                <th className="text-left px-4 py-2 font-medium text-gray-500">Tipo</th>
                                <th className="text-left px-4 py-2 font-medium text-gray-500">Itens</th>
                                <th className="text-left px-4 py-2 font-medium text-gray-500">Total</th>
                                <th className="text-left px-4 py-2 font-medium text-gray-500">Status</th>
                                <th className="text-left px-4 py-2 font-medium text-gray-500">Data</th>
                                <th className="text-center px-4 py-2 font-medium text-gray-500">Ação</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {pedidosPaginados.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="px-4 py-8 text-center text-gray-400">
                                        Nenhum pedido encontrado
                                    </td>
                                </tr>
                            ) : (
                                pedidosPaginados.map(pedido => (
                                    <>
                                        <tr key={pedido.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-2 font-mono text-xs">{pedido.id?.slice(-6)}</td>
                                            <td className="px-4 py-2">{pedido.mesa?.numero_mesa || '-'}</td>
                                            <td className="px-4 py-2 capitalize">{pedido.tipo || 'mesa'}</td>
                                            <td className="px-4 py-2">{pedido.itens?.length || 0} itens</td>
                                            <td className="px-4 py-2 font-medium">R$ {parseFloat(pedido.total || 0).toFixed(2)}</td>
                                            <td className="px-4 py-2">{statusBadge(pedido.status)}</td>
                                            <td className="px-4 py-2 text-gray-500 text-xs">{formatarData(pedido.created_at)}</td>
                                            <td className="px-4 py-2 text-center">
                                                <button
                                                    onClick={() => setPedidoExpandido(pedidoExpandido === pedido.id ? null : pedido.id)}
                                                    className="p-1 hover:bg-gray-100 rounded"
                                                >
                                                    {pedidoExpandido === pedido.id ? (
                                                        <ChevronUp className="w-4 h-4 text-gray-600" />
                                                    ) : (
                                                        <ChevronDown className="w-4 h-4 text-gray-600" />
                                                    )}
                                                </button>
                                            </td>
                                        </tr>
                                        {pedidoExpandido === pedido.id && (
                                            <tr key={`${pedido.id}-detalhe`}>
                                                <td colSpan="8" className="bg-gray-50 p-4">
                                                    <div className="max-h-48 overflow-y-auto">
                                                        <table className="w-full text-sm">
                                                            <thead className="bg-white border-b">
                                                                <tr>
                                                                    <th className="text-left px-3 py-1.5 font-medium text-gray-500">Item</th>
                                                                    <th className="text-center px-3 py-1.5 font-medium text-gray-500">Qtd</th>
                                                                    <th className="text-right px-3 py-1.5 font-medium text-gray-500">Valor</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y">
                                                                {pedido.itens?.map(item => (
                                                                    <tr key={item.id}>
                                                                        <td className="px-3 py-1.5">
                                                                            <span className="font-medium">{item.item?.nome}</span>
                                                                            {item.observacoes && (
                                                                                <span className="ml-2 text-xs text-orange-600">({item.observacoes})</span>
                                                                            )}
                                                                        </td>
                                                                        <td className="px-3 py-1.5 text-center">{item.quantidade}</td>
                                                                        <td className="px-3 py-1.5 text-right">R$ {parseFloat(item.valor_total || 0).toFixed(2)}</td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                            <tfoot className="bg-white border-t">
                                                                <tr>
                                                                    <td colSpan="2" className="px-3 py-2 font-medium text-right">Total:</td>
                                                                    <td className="px-3 py-2 font-bold text-right">R$ {parseFloat(pedido.total || 0).toFixed(2)}</td>
                                                                </tr>
                                                            </tfoot>
                                                        </table>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Paginação */}
                {totalPaginas > 1 && (
                    <div className="px-4 py-3 border-t flex items-center justify-between">
                        <div className="text-xs text-gray-500">
                            Mostrando {((pagina - 1) * itensPorPagina) + 1} - {Math.min(pagina * itensPorPagina, pedidos?.length || 0)} de {pedidos?.length || 0}
                        </div>
                        <div className="flex gap-1">
                            <button
                                onClick={() => setPagina(Math.max(1, pagina - 1))}
                                disabled={pagina === 1}
                                className="px-3 py-1 rounded text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                            >
                                Anterior
                            </button>
                            <span className="px-3 py-1 text-sm text-gray-600">
                                {pagina} / {totalPaginas}
                            </span>
                            <button
                                onClick={() => setPagina(Math.min(totalPaginas, pagina + 1))}
                                disabled={pagina === totalPaginas}
                                className="px-3 py-1 rounded text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                            >
                                Próxima
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}