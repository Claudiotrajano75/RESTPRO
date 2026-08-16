import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import {
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Activity } from 'lucide-react';

function formatMoney(v) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v ?? 0);
}

function formatMoneyShort(v) {
    if (Math.abs(v) >= 1000) return `R$${(v / 1000).toFixed(1)}k`;
    return `R$${Number(v).toFixed(0)}`;
}

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-zinc-200 rounded-xl shadow-lg p-3 text-sm">
            <p className="font-semibold text-zinc-700 mb-2">{label}</p>
            {payload.map(p => (
                <div key={p.dataKey} className="flex items-center gap-2 mb-1">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                    <span className="text-zinc-500">{p.name}:</span>
                    <span className="font-semibold text-zinc-800">{formatMoney(p.value)}</span>
                </div>
            ))}
        </div>
    );
};

export default function FluxoCaixa({ empresa, dias, totais, mesSelecionado, anoSelecionado, mesesDisponiveis, anos }) {

    const filtrar = (campo, valor) => {
        router.get(route('financeiro.fluxo'), {
            mes: mesSelecionado,
            ano: anoSelecionado,
            [campo]: valor,
        }, { preserveState: true, replace: true });
    };

    // Prepara dados para gráficos (mostra só dias com movimento ou a cada 5 dias)
    const dadosGrafico = dias.filter((d, i) =>
        d.entrada > 0 || d.saida > 0 || i % 5 === 0 || i === 0 || i === dias.length - 1
    );

    const saldoPositivo = totais.saldo >= 0;

    return (
        <DashboardLayout user={empresa?.user} header={
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-800">Fluxo de Caixa</h1>
                    <p className="text-sm text-zinc-500 mt-0.5">Entradas x Saídas do período</p>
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
                    <select
                        value={anoSelecionado}
                        onChange={e => filtrar('ano', e.target.value)}
                        className="border border-zinc-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                    >
                        {anos.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                </div>
            </div>
        }>
            <Head title="Fluxo de Caixa" />

            {/* Cards de resumo */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-emerald-100">
                    <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="w-4 h-4 text-emerald-500" />
                        <span className="text-xs text-zinc-500 font-medium uppercase tracking-wide">Total Entradas</span>
                    </div>
                    <p className="text-3xl font-bold text-emerald-600">{formatMoney(totais.entradas)}</p>
                    <p className="text-xs text-zinc-400 mt-1">Vendas no período</p>
                </div>

                <div className="bg-white rounded-2xl p-5 shadow-sm border border-red-100">
                    <div className="flex items-center gap-2 mb-1">
                        <TrendingDown className="w-4 h-4 text-red-500" />
                        <span className="text-xs text-zinc-500 font-medium uppercase tracking-wide">Total Saídas</span>
                    </div>
                    <p className="text-3xl font-bold text-red-600">{formatMoney(totais.saidas)}</p>
                    <p className="text-xs text-zinc-400 mt-1">Despesas pagas no período</p>
                </div>

                <div className={`bg-white rounded-2xl p-5 shadow-sm border ${saldoPositivo ? 'border-cobalt-100' : 'border-orange-100'}`}>
                    <div className="flex items-center gap-2 mb-1">
                        <DollarSign className={`w-4 h-4 ${saldoPositivo ? 'text-cobalt-500' : 'text-orange-500'}`} />
                        <span className="text-xs text-zinc-500 font-medium uppercase tracking-wide">Saldo do Período</span>
                    </div>
                    <p className={`text-3xl font-bold ${saldoPositivo ? 'text-cobalt-600' : 'text-orange-600'}`}>
                        {formatMoney(totais.saldo)}
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                        {saldoPositivo ? '✅ Saldo positivo' : '⚠️ Saldo negativo'}
                    </p>
                </div>
            </div>

            {/* Gráfico de barras — Entradas x Saídas */}
            <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-6 mb-4">
                <h2 className="text-base font-semibold text-zinc-800 mb-4 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-cobalt-500" />
                    Entradas vs Saídas por Dia
                </h2>
                <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={dadosGrafico} barGap={2}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="data" tick={{ fontSize: 11, fill: '#9ca3af' }} />
                        <YAxis tickFormatter={formatMoneyShort} tick={{ fontSize: 11, fill: '#9ca3af' }} width={60} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Bar dataKey="entrada" name="Entradas" fill="#10b981" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="saida"   name="Saídas"   fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Gráfico de linha — Saldo acumulado */}
            <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-6 mb-4">
                <h2 className="text-base font-semibold text-zinc-800 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-cobalt-500" />
                    Saldo Acumulado
                </h2>
                <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={dadosGrafico}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="data" tick={{ fontSize: 11, fill: '#9ca3af' }} />
                        <YAxis tickFormatter={formatMoneyShort} tick={{ fontSize: 11, fill: '#9ca3af' }} width={60} />
                        <Tooltip content={<CustomTooltip />} />
                        <ReferenceLine y={0} stroke="#e5e7eb" strokeDasharray="4 4" />
                        <Line
                            type="monotone"
                            dataKey="saldo_acumulado"
                            name="Saldo Acumulado"
                            stroke="#6366f1"
                            strokeWidth={2.5}
                            dot={false}
                            activeDot={{ r: 5 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Tabela detalhada — só dias com movimento */}
            {dias.some(d => d.entrada > 0 || d.saida > 0) && (
                <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 overflow-hidden">
                    <div className="px-5 py-4 border-b border-zinc-100">
                        <h2 className="text-base font-semibold text-zinc-800">Detalhamento Diário</h2>
                        <p className="text-xs text-zinc-400 mt-0.5">Apenas dias com movimentação</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-zinc-50 bg-zinc-50">
                                    <th className="text-left px-5 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Data</th>
                                    <th className="text-right px-5 py-3 text-xs font-semibold text-emerald-600 uppercase tracking-wider">Entradas</th>
                                    <th className="text-right px-5 py-3 text-xs font-semibold text-red-500 uppercase tracking-wider">Saídas</th>
                                    <th className="text-right px-5 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Saldo Dia</th>
                                    <th className="text-right px-5 py-3 text-xs font-semibold text-cobalt-500 uppercase tracking-wider">Saldo Acum.</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-50">
                                {dias.filter(d => d.entrada > 0 || d.saida > 0).map((dia) => (
                                    <tr key={dia.data_completa} className="hover:bg-zinc-50 transition-colors">
                                        <td className="px-5 py-3 text-sm font-medium text-zinc-700">{dia.data}</td>
                                        <td className="px-5 py-3 text-right text-sm text-emerald-600 font-medium">
                                            {dia.entrada > 0 ? formatMoney(dia.entrada) : '—'}
                                        </td>
                                        <td className="px-5 py-3 text-right text-sm text-red-500 font-medium">
                                            {dia.saida > 0 ? formatMoney(dia.saida) : '—'}
                                        </td>
                                        <td className={`px-5 py-3 text-right text-sm font-semibold ${dia.saldo_dia >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                                            {formatMoney(dia.saldo_dia)}
                                        </td>
                                        <td className={`px-5 py-3 text-right text-sm font-bold ${dia.saldo_acumulado >= 0 ? 'text-cobalt-600' : 'text-orange-500'}`}>
                                            {formatMoney(dia.saldo_acumulado)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="border-t-2 border-zinc-200 bg-zinc-50">
                                <tr>
                                    <td className="px-5 py-3 text-sm font-bold text-zinc-700">TOTAL</td>
                                    <td className="px-5 py-3 text-right text-sm font-bold text-emerald-600">{formatMoney(totais.entradas)}</td>
                                    <td className="px-5 py-3 text-right text-sm font-bold text-red-500">{formatMoney(totais.saidas)}</td>
                                    <td className="px-5 py-3 text-right text-sm font-bold text-zinc-700">{formatMoney(totais.saldo)}</td>
                                    <td className="px-5 py-3 text-right text-sm font-bold text-cobalt-600">{formatMoney(totais.saldo)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            )}

            {dias.every(d => d.entrada === 0 && d.saida === 0) && (
                <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-12 text-center">
                    <Activity className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                    <p className="text-zinc-500 font-medium">Sem movimentação no período</p>
                    <p className="text-zinc-400 text-sm mt-1">Registre vendas e contas pagas para ver o fluxo</p>
                </div>
            )}
        </DashboardLayout>
    );
}
