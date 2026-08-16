import { Head, Link, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import {
    BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
    TrendingUp, TrendingDown, DollarSign, AlertCircle,
    Calendar, ArrowRight, CircleDollarSign, Activity, Clock
} from 'lucide-react';

function formatMoney(v) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v ?? 0);
}
function formatMoneyShort(v) {
    if (Math.abs(v) >= 1000) return `R$${(v / 1000).toFixed(1)}k`;
    return `R$${Number(v).toFixed(0)}`;
}

const CATEGORIA_COLORS = {
    fixo:       '#6366f1',
    variavel:   '#8b5cf6',
    pessoal:    '#a78bfa',
    impostos:   '#f59e0b',
    fornecedor: '#14b8a6',
    manutencao: '#f97316',
    marketing:  '#ec4899',
    outros:     '#9ca3af',
};

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-zinc-200 rounded-xl shadow-lg p-3 text-sm">
            <p className="font-semibold text-zinc-700 mb-1">{label}</p>
            {payload.map(p => (
                <div key={p.dataKey} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                    <span className="text-zinc-500">{p.name}:</span>
                    <span className="font-semibold">{formatMoney(p.value)}</span>
                </div>
            ))}
        </div>
    );
};

const PieTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-zinc-200 rounded-xl shadow-lg p-3 text-sm">
            <p className="font-semibold text-zinc-700">{payload[0].name}</p>
            <p className="text-zinc-600 mt-0.5">{formatMoney(payload[0].value)}</p>
        </div>
    );
};

export default function FinanceiroDashboard({
    empresa, resumo, aVencer7dias, despesasPorCategoria,
    evolucao, mesSelecionado, anoSelecionado, mesesDisponiveis
}) {

    const filtrar = (campo, valor) => {
        router.get(route('financeiro.index'), {
            mes: mesSelecionado,
            ano: anoSelecionado,
            [campo]: valor,
        }, { preserveState: true, replace: true });
    };

    const lucroPositivo = resumo.lucro >= 0;
    const margemLucro = resumo.entradas > 0
        ? ((resumo.lucro / resumo.entradas) * 100).toFixed(1)
        : 0;

    return (
        <DashboardLayout user={empresa?.user} header={
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-800">Dashboard Financeiro</h1>
                    <p className="text-sm text-zinc-500 mt-0.5">Visão geral das finanças do seu negócio</p>
                </div>
                <div className="flex gap-2">
                    <select
                        value={mesSelecionado}
                        onChange={e => filtrar('mes', e.target.value)}
                        className="border border-zinc-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                    >
                        {Object.entries(mesesDisponiveis).map(([num, nome]) => (
                            <option key={num} value={num}>{nome}</option>
                        ))}
                    </select>
                </div>
            </div>
        }>
            <Head title="Financeiro" />

            {/* Alerta de contas vencidas */}
            {resumo.contas_vencidas > 0 && (
                <div className="mb-5 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                        <div>
                            <p className="font-semibold text-red-700">
                                {resumo.contas_vencidas} conta{resumo.contas_vencidas > 1 ? 's' : ''} vencida{resumo.contas_vencidas > 1 ? 's' : ''}!
                            </p>
                            <p className="text-sm text-red-600">Regularize para evitar multas e juros.</p>
                        </div>
                    </div>
                    <Link href={route('financeiro.contas', { status: 'vencido' })}
                        className="text-sm font-medium text-red-600 hover:text-red-700 flex items-center gap-1">
                        Ver <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            )}

            {/* Cards principais */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-5 shadow-sm text-white">
                    <div className="flex items-center gap-2 mb-2 opacity-80">
                        <TrendingUp className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wide">Entradas</span>
                    </div>
                    <p className="text-2xl font-bold">{formatMoney(resumo.entradas)}</p>
                    <p className="text-xs opacity-70 mt-1">Vendas do mês</p>
                </div>

                <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-5 shadow-sm text-white">
                    <div className="flex items-center gap-2 mb-2 opacity-80">
                        <TrendingDown className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wide">Saídas</span>
                    </div>
                    <p className="text-2xl font-bold">{formatMoney(resumo.saidas)}</p>
                    <p className="text-xs opacity-70 mt-1">Despesas pagas</p>
                </div>

                <div className={`bg-gradient-to-br ${lucroPositivo ? 'from-cobalt-500 to-cobalt-600' : 'from-orange-500 to-orange-600'} rounded-2xl p-5 shadow-sm text-white`}>
                    <div className="flex items-center gap-2 mb-2 opacity-80">
                        <DollarSign className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wide">Resultado</span>
                    </div>
                    <p className="text-2xl font-bold">{formatMoney(resumo.lucro)}</p>
                    <p className="text-xs opacity-70 mt-1">Margem: {margemLucro}%</p>
                </div>

                <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-5 shadow-sm text-white">
                    <div className="flex items-center gap-2 mb-2 opacity-80">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-xs font-medium uppercase tracking-wide">Vencidas</span>
                    </div>
                    <p className="text-2xl font-bold">{resumo.contas_vencidas}</p>
                    <p className="text-xs opacity-70 mt-1">Contas em atraso</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                {/* Gráfico de evolução — 6 meses */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-zinc-100 p-6">
                    <h2 className="text-base font-semibold text-zinc-800 mb-4 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-cobalt-500" />
                        Evolução — Últimos 6 Meses
                    </h2>
                    <ResponsiveContainer width="100%" height={240}>
                        <BarChart data={evolucao} barGap={2}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#9ca3af' }} />
                            <YAxis tickFormatter={formatMoneyShort} tick={{ fontSize: 11, fill: '#9ca3af' }} width={60} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{ fontSize: 12 }} />
                            <Bar dataKey="entrada" name="Entradas" fill="#10b981" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="saida"   name="Saídas"   fill="#ef4444" radius={[4, 4, 0, 0]} />
                            <Line type="monotone" dataKey="lucro" name="Resultado" stroke="#6366f1" strokeWidth={2} dot={false} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Pizza de despesas por categoria */}
                <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-6">
                    <h2 className="text-base font-semibold text-zinc-800 mb-4 flex items-center gap-2">
                        <CircleDollarSign className="w-4 h-4 text-cobalt-500" />
                        Despesas por Categoria
                    </h2>
                    {despesasPorCategoria.length > 0 ? (
                        <>
                            <ResponsiveContainer width="100%" height={160}>
                                <PieChart>
                                    <Pie
                                        data={despesasPorCategoria}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={45}
                                        outerRadius={72}
                                        dataKey="total"
                                        nameKey="nome"
                                    >
                                        {despesasPorCategoria.map((entry, i) => (
                                            <Cell key={i} fill={CATEGORIA_COLORS[entry.categoria] || '#9ca3af'} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<PieTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="space-y-2 mt-2">
                                {despesasPorCategoria.map((item, i) => (
                                    <div key={i} className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2.5 h-2.5 rounded-full"
                                                style={{ backgroundColor: CATEGORIA_COLORS[item.categoria] || '#9ca3af' }} />
                                            <span className="text-zinc-600">{item.nome}</span>
                                        </div>
                                        <span className="font-semibold text-zinc-700">{formatMoney(item.total)}</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-40 text-center">
                            <CircleDollarSign className="w-10 h-10 text-zinc-200 mb-2" />
                            <p className="text-sm text-zinc-400">Nenhuma despesa no mês</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Contas a vencer em 7 dias */}
            <div className="bg-white rounded-2xl shadow-sm border border-zinc-100">
                <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100">
                    <h2 className="text-base font-semibold text-zinc-800 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-500" />
                        A Vencer nos Próximos 7 Dias
                    </h2>
                    <Link href={route('financeiro.contas')}
                        className="text-sm text-cobalt-600 hover:text-cobalt-700 flex items-center gap-1 font-medium">
                        Ver todas <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                {aVencer7dias.length === 0 ? (
                    <div className="text-center py-10">
                        <Calendar className="w-10 h-10 text-zinc-200 mx-auto mb-2" />
                        <p className="text-sm text-zinc-400">Nenhuma conta a vencer nos próximos 7 dias 🎉</p>
                    </div>
                ) : (
                    <div className="divide-y divide-zinc-50">
                        {aVencer7dias.map((conta) => (
                            <div key={conta.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-zinc-50 transition-colors">
                                <div>
                                    <p className="text-sm font-medium text-zinc-800">{conta.descricao}</p>
                                    <p className="text-xs text-zinc-400 mt-0.5">{conta.categoria} · Vence {conta.vencimento}</p>
                                </div>
                                <span className="font-bold text-amber-600">{formatMoney(conta.valor)}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
