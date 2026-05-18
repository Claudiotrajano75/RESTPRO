import { useState } from 'react';
import { router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { 
    TrendingUp, TrendingDown, DollarSign, Users, 
    ShoppingCart, Percent, Calculator, ChevronDown
} from 'lucide-react';

export default function DreIndex({ auth, dre, vendasPorDia, vendasPorMes, custosPorMes, lucroPorMes, anoSelecionado, mesSelecionado, anosDisponiveis, mesesDisponiveis }) {
    const [filtroAno, setFiltroAno] = useState(anoSelecionado);
    const [filtroMes, setFiltroMes] = useState(mesSelecionado);

    const aplicarFiltros = () => {
        const params = { ano: filtroAno };
        if (filtroMes) params.mes = filtroMes;
        router.get(route('dre.index'), params, { preserveScroll: true });
    };

    const handleAnoChange = (e) => {
        setFiltroAno(parseInt(e.target.value));
    };

    const handleMesChange = (e) => {
        const valor = e.target.value;
        setFiltroMes(valor ? parseInt(valor) : null);
    };

    const formatarMoeda = (valor) => {
        return `R$ ${valor.toFixed(2).replace('.', ',')}`;
    };

    const lucroPositivo = dre.lucro_bruto >= 0;

    return (
        <DashboardLayout user={auth.user}>
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-emerald-100 rounded-xl">
                            <Calculator className="w-8 h-8 text-emerald-600" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">DRE</h1>
                            <p className="text-gray-500 mt-1">Demonstrativo do Resultado do Exercício</p>
                        </div>
                    </div>
                </div>

                <div className="mb-6 bg-white rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-4 flex-wrap">
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-medium text-gray-600">Ano:</label>
                            <select
                                value={filtroAno}
                                onChange={handleAnoChange}
                                className="px-3 py-2 border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                            >
                                {anosDisponiveis.map(ano => (
                                    <option key={ano} value={ano}>{ano}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-medium text-gray-600">Mês:</label>
                            <select
                                value={filtroMes || ''}
                                onChange={handleMesChange}
                                className="px-3 py-2 border border-gray-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                            >
                                <option value="">Todos os meses</option>
                                {Object.entries(mesesDisponiveis).map(([num, nome]) => (
                                    <option key={num} value={num}>{nome}</option>
                                ))}
                            </select>
                        </div>
                        <button
                            onClick={aplicarFiltros}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                            Filtrar
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl p-5 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-emerald-100 text-sm font-medium">Faturamento Bruto</p>
                                <p className="text-2xl font-bold mt-1">{formatarMoeda(dre.faturamento_bruto)}</p>
                            </div>
                            <div className="bg-white/20 rounded-xl p-3">
                                <DollarSign className="w-6 h-6" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-rose-500 to-rose-600 rounded-xl p-5 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-rose-100 text-sm font-medium">Custo dos Produtos</p>
                                <p className="text-2xl font-bold mt-1">{formatarMoeda(dre.custo_produtos)}</p>
                            </div>
                            <div className="bg-white/20 rounded-xl p-3">
                                <ShoppingCart className="w-6 h-6" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-violet-500 to-violet-600 rounded-xl p-5 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-violet-100 text-sm font-medium">Comissão Garçons ({(dre.comissao_percentual ?? 10)}%)</p>
                                <p className="text-2xl font-bold mt-1">{formatarMoeda(dre.comissao_garcons)}</p>
                            </div>
                            <div className="bg-white/20 rounded-xl p-3">
                                <Users className="w-6 h-6" />
                            </div>
                        </div>
                    </div>

                    <div className={`bg-gradient-to-r ${lucroPositivo ? 'from-green-500 to-green-600' : 'from-red-500 to-red-600'} rounded-xl p-5 text-white shadow-lg`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className={`${lucroPositivo ? 'text-green-100' : 'text-red-100'} text-sm font-medium`}>Lucro {lucroPositivo ? 'Bruto' : '(Prejuízo)'}</p>
                                <p className="text-2xl font-bold mt-1">{formatarMoeda(Math.abs(dre.lucro_bruto))}</p>
                            </div>
                            <div className="bg-white/20 rounded-xl p-3">
                                {lucroPositivo ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-xl p-5 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-500 text-sm">Pedidos</span>
                            <ShoppingCart className="w-5 h-5 text-gray-400" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{dre.quantidade_pedidos}</p>
                    </div>
                    <div className="bg-white rounded-xl p-5 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-500 text-sm">Ticket Médio</span>
                            <DollarSign className="w-5 h-5 text-gray-400" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{formatarMoeda(dre.ticket_medio)}</p>
                    </div>
                    <div className="bg-white rounded-xl p-5 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-500 text-sm">Margem de Lucro</span>
                            <Percent className="w-5 h-5 text-gray-400" />
                        </div>
                        <p className={`text-2xl font-bold ${dre.margem_lucro >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {dre.margem_lucro.toFixed(1)}%
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <div className="bg-white rounded-xl p-5 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">Receitas vs Custos Mensais</h3>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={vendasPorMes}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                    <XAxis dataKey="nome" stroke="#6B7280" fontSize={12} />
                                    <YAxis stroke="#6B7280" tickFormatter={(v) => `R$ ${v}`} />
                                    <Tooltip 
                                        formatter={(value) => formatarMoeda(value)}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    />
                                    <Legend />
                                    <Bar dataKey="valor" name="Receitas" fill="#10B981" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="valor" name="Custos" fill="#EF4444" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-5 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">Lucro Mensal</h3>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={lucroPorMes}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                    <XAxis dataKey="nome" stroke="#6B7280" fontSize={12} />
                                    <YAxis stroke="#6B7280" tickFormatter={(v) => `R$ ${v}`} />
                                    <Tooltip 
                                        formatter={(value) => formatarMoeda(value)}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="valor" 
                                        name="Lucro" 
                                        stroke="#8B5CF6" 
                                        strokeWidth={3}
                                        dot={{ fill: '#8B5CF6', strokeWidth: 2 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-5 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Resumo DRE</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <span className="text-gray-600">Receita Bruta (Vendas)</span>
                            <span className="font-semibold text-gray-800">{formatarMoeda(dre.faturamento_bruto)}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <span className="text-gray-600 pl-4">(-) Custo das Mercadorias Vendidas</span>
                            <span className="font-semibold text-red-600">({formatarMoeda(dre.custo_produtos)})</span>
                        </div>
                        <div className="flex justify-between items-center py-3 border-b-2 border-gray-300 bg-gray-50 px-3 rounded-lg">
                            <span className="font-bold text-gray-800">= LUCRO BRUTO</span>
                            <span className={`font-bold text-lg ${lucroPositivo ? 'text-green-600' : 'text-red-600'}`}>
                                {formatarMoeda(dre.lucro_bruto)}
                            </span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <span className="text-gray-600 pl-4">(-) Despesas Operacionais (Comissões)</span>
                            <span className="font-semibold text-red-600">({formatarMoeda(dre.comissao_garcons)})</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <span className="text-gray-600 pl-4">(+) Taxa de Serviço</span>
                            <span className="font-semibold text-green-600">{formatarMoeda(dre.taxa_servico)}</span>
                        </div>
                        <div className="flex justify-between items-center py-3 bg-emerald-50 px-3 rounded-lg">
                            <span className="font-bold text-gray-800">= LUCRO LÍQUIDO ESTIMADO</span>
                            <span className={`font-bold text-xl ${lucroPositivo ? 'text-emerald-600' : 'text-red-600'}`}>
                                {formatarMoeda(dre.lucro_liquido)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
