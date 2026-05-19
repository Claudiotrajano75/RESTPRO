import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { FileText, Armchair, AlertTriangle, Package, ChefHat, ArrowUpDown, Smartphone, Users, Flame, Wine, RefreshCw, TrendingUp, DollarSign, Clock, ShoppingBag } from 'lucide-react';

export default function Dashboard({ auth, stats, alertasEstoque }) {
    const { props } = usePage();
    const { empresa } = props;
    const [loading, setLoading] = useState(false);

    const atualizarDados = () => {
        setLoading(true);
        router.reload({ onFinish: () => setLoading(false) });
    };

    /**
     * Abre um painel (KDS, App Garçom, etc.) em uma janela popup separada
     * — sem barra de endereço, sem barra de abas — mantendo o `name` para
     * que cliques repetidos foquem na janela existente em vez de abrir
     * uma nova. Mantém o `target="_blank"` como fallback para casos em
     * que o popup é bloqueado.
     */
    const abrirEmJanela = (event, url, nome, opcoes = {}) => {
        const largura = opcoes.largura ?? Math.min(window.screen.availWidth, 1280);
        const altura = opcoes.altura ?? Math.min(window.screen.availHeight, 900);
        const left = Math.max(0, Math.round((window.screen.availWidth - largura) / 2));
        const top = Math.max(0, Math.round((window.screen.availHeight - altura) / 2));

        const features = [
            `width=${largura}`,
            `height=${altura}`,
            `left=${left}`,
            `top=${top}`,
            'menubar=no',
            'toolbar=no',
            'location=no',
            'status=no',
            'resizable=yes',
            'scrollbars=yes',
        ].join(',');

        const janela = window.open(url, nome, features);
        if (janela) {
            janela.focus();
            event.preventDefault();
        }
        // Se o navegador bloqueou o popup, deixa o navegador seguir com
        // o target="_blank" do <a> e abrir uma aba normal.
    };
    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-3">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">Visão Geral</h2>
                    <button
                        onClick={atualizarDados}
                        disabled={loading}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Atualizar dados"
                    >
                        <RefreshCw className={`w-4 h-4 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            }
        >
            <Head title="Dashboard" />

            {/* Alertas de Estoque Baixo */}
            {alertasEstoque && alertasEstoque.length > 0 && (
                <div className="mb-6 bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-red-100 p-2 rounded-lg">
                            <AlertTriangle className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-red-800">Alerta de Estoque Baixo</h3>
                            <p className="text-sm text-red-600">{alertasEstoque.length} ingrediente(s) precisam de reposição</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                        {alertasEstoque.map(item => (
                            <Link
                                key={item.id}
                                href={route('estoque.index')}
                                className="flex items-center justify-between bg-white rounded-lg p-3 border border-red-100 hover:border-red-300 hover:bg-red-50 transition-colors"
                            >
                                <div className="flex items-center gap-2">
                                    <Package className="w-4 h-4 text-red-400" />
                                    <span className="text-sm font-medium text-gray-800">{item.nome}</span>
                                </div>
                                <div className="text-right">
                                    <span className="text-sm font-bold text-red-600">
                                        {parseFloat(item.quantidade_atual).toFixed(2)} {item.unidade_medida}
                                    </span>
                                    <span className="text-xs text-gray-400 block">
                                        Mín: {parseFloat(item.quantidade_minima).toFixed(2)}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl p-4">
                    <DollarSign className="w-5 h-5 mb-1" />
                    <p className="text-xs text-green-100">Faturamento Dia</p>
                    <p className="text-xl font-bold">R$ {stats?.faturamentoDia || '0,00'}</p>
                </div>

                <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl p-4">
                    <FileText className="w-5 h-5 mb-1" />
                    <p className="text-xs text-blue-100">Pedidos</p>
                    <p className="text-xl font-bold">{stats?.pedidosDia || 0}</p>
                </div>

                <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl p-4">
                    <TrendingUp className="w-5 h-5 mb-1" />
                    <p className="text-xs text-purple-100">Ticket Médio</p>
                    <p className="text-xl font-bold">R$ {stats?.ticketMedio || '0,00'}</p>
                </div>

                <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl p-4">
                    <Clock className="w-5 h-5 mb-1" />
                    <p className="text-xs text-amber-100">Última Atualização</p>
                    <p className="text-xs font-medium">{new Date().toLocaleTimeString('pt-BR')}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white shadow-sm rounded-xl p-6 hover:shadow-md transition-shadow flex items-start gap-4">
                    <div className="p-3 bg-cobalt-50 text-cobalt-500 rounded-lg">
                        <FileText className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Pedidos do Dia</p>
                        <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats?.pedidosDia || 0}</h3>
                    </div>
                </div>

                <div className="bg-white shadow-sm rounded-xl p-6 hover:shadow-md transition-shadow flex items-start gap-4">
                    <div className="p-3 bg-green-50 text-green-500 rounded-lg">
                        <Armchair className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Mesas Ocupadas</p>
                        <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats?.mesasOcupadas || 0}</h3>
                    </div>
                </div>

                <div className="bg-white shadow-sm rounded-xl p-6 hover:shadow-md transition-shadow flex items-start gap-4">
                    <div className="p-3 bg-red-50 text-red-500 rounded-lg">
                        <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Estoque Baixo</p>
                        <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats?.estoqueBaixo || 0}</h3>
                    </div>
                </div>
            </div>

            <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Operações</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <a
                        href={route('garcom.login')}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => abrirEmJanela(e, route('garcom.login'), 'app-garcom', { largura: 480, altura: 900 })}
                        className="bg-gradient-to-r from-violet-500 to-violet-600 text-white rounded-xl p-4 hover:from-violet-600 hover:to-violet-700 transition-all shadow-sm hover:shadow-md group cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg">
                                <Smartphone className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm">App Garçom</h4>
                                <p className="text-violet-100 text-[10px]">Vendas celular</p>
                            </div>
                        </div>
                    </a>

                    <a
                        href={route('garcom.index')}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => abrirEmJanela(e, route('garcom.index'), 'painel-garcom')}
                        className="bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl p-4 hover:from-amber-600 hover:to-amber-700 transition-all shadow-sm hover:shadow-md group cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg">
                                <Users className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm">Painel Garçom</h4>
                                <p className="text-amber-100 text-[10px]">Itens prontos</p>
                            </div>
                        </div>
                    </a>

                    <a
                        href={route('cozinha.index')}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => abrirEmJanela(e, route('cozinha.index'), 'kds-cozinha')}
                        className="bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl p-4 hover:from-red-600 hover:to-red-700 transition-all shadow-sm hover:shadow-md group cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg">
                                <Flame className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm">KDS Cozinha</h4>
                                <p className="text-red-100 text-[10px]">Pedidos</p>
                            </div>
                        </div>
                    </a>

                    <a
                        href={route('bar.index')}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => abrirEmJanela(e, route('bar.index'), 'kds-bar')}
                        className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-xl p-4 hover:from-cyan-600 hover:to-cyan-700 transition-all shadow-sm hover:shadow-md group cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg">
                                <Wine className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm">KDS Bar</h4>
                                <p className="text-cyan-100 text-[10px]">Pedidos</p>
                            </div>
                        </div>
                    </a>
                </div>
            </div>

            <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Estoque</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <Link
                        href={route('estoque.index')}
                        className="bg-gradient-to-r from-cobalt-500 to-cobalt-600 text-white rounded-xl p-4 hover:from-cobalt-600 hover:to-cobalt-700 transition-all shadow-sm hover:shadow-md group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg">
                                <Package className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm">Ingredientes</h4>
                                <p className="text-cobalt-100 text-[10px]">Gerenciar</p>
                            </div>
                        </div>
                    </Link>

                    <Link
                        href={route('ficha.tecnica.index')}
                        className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl p-4 hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-sm hover:shadow-md group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg">
                                <ChefHat className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm">Ficha Técnica</h4>
                                <p className="text-emerald-100 text-[10px]">CMV</p>
                            </div>
                        </div>
                    </Link>

                    <Link
                        href={route('movimentacoes.index')}
                        className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl p-4 hover:from-orange-600 hover:to-orange-700 transition-all shadow-sm hover:shadow-md group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg">
                                <ArrowUpDown className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm">Movimentações</h4>
                                <p className="text-orange-100 text-[10px]">Entradas/Saídas</p>
                            </div>
                        </div>
                    </Link>
                </div>
            </div>

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                <div className="p-6 text-gray-900">
                    <h3 className="text-lg font-medium mb-4">Bem-vindo(a) ao {empresa?.nome || 'RestPro'}, {auth.user?.name}!</h3>
                    <p className="text-gray-500">Use a barra lateral para navegar pelos menus do sistema e gerenciar seu restaurante de forma profissional.</p>
                </div>
            </div>
        </DashboardLayout>
    );
}
