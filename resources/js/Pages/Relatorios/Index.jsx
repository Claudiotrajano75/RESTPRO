import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import DashboardLayout from '@/Layouts/DashboardLayout';

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function Relatorios({ relatorio }) {
    const [periodo, setPeriodo] = useState('mes');

    return (
        <DashboardLayout title="Relatórios Financeiros">
            <div className="p-6">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Relatórios Financeiros</h1>
                        <p className="text-gray-500 mt-1">Visão geral do desempenho do restaurante</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setPeriodo('dia')}
                            className={`px-4 py-2 rounded-lg font-medium transition ${
                                periodo === 'dia' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            Hoje
                        </button>
                        <button
                            onClick={() => setPeriodo('semana')}
                            className={`px-4 py-2 rounded-lg font-medium transition ${
                                periodo === 'semana' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            Semana
                        </button>
                        <button
                            onClick={() => setPeriodo('mes')}
                            className={`px-4 py-2 rounded-lg font-medium transition ${
                                periodo === 'mes' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            Mês
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-indigo-100 text-sm font-medium">Faturamento Total</p>
                                <p className="text-3xl font-bold mt-2">R$ {relatorio.faturamento_total.toFixed(2).replace('.', ',')}</p>
                            </div>
                            <div className="bg-white/20 rounded-xl p-3">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-emerald-100 text-sm font-medium">Taxa de Serviço</p>
                                <p className="text-3xl font-bold mt-2">R$ {relatorio.taxa_servico.toFixed(2).replace('.', ',')}</p>
                            </div>
                            <div className="bg-white/20 rounded-xl p-3">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl p-6 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-amber-100 text-sm font-medium">Pedidos</p>
                                <p className="text-3xl font-bold mt-2">{relatorio.quantidade_pedidos}</p>
                            </div>
                            <div className="bg-white/20 rounded-xl p-3">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-purple-100 text-sm font-medium">Ticket Médio</p>
                                <p className="text-3xl font-bold mt-2">R$ {relatorio.ticket_medio.toFixed(2).replace('.', ',')}</p>
                            </div>
                            <div className="bg-white/20 rounded-xl p-3">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Vendas por Dia</h2>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={relatorio.vendas_por_dia}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                    <XAxis dataKey="dia" stroke="#6B7280" />
                                    <YAxis stroke="#6B7280" tickFormatter={(value) => `R$ ${value}`} />
                                    <Tooltip 
                                        formatter={(value) => [`R$ ${value.toFixed(2).replace('.', ',')}`, 'Vendas']}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    />
                                    <Bar dataKey="valor" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Formas de Pagamento</h2>
                        <div className="h-80 flex items-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={relatorio.pagamentos_por_forma}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="valor"
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    >
                                        {relatorio.pagamentos_por_forma.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value) => `R$ ${value.toFixed(2).replace('.', ',')}`} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Produtos Mais Vendidos</h2>
                        <div className="space-y-4">
                            {relatorio.produtos_mais_vendidos.map((produto, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold ${
                                            index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-600' : 'bg-gray-200'
                                        }`}>
                                            {index + 1}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-800">{produto.nome}</p>
                                            <p className="text-sm text-gray-500">{produto.quantidade} unidades</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-gray-800">R$ {produto.total.toFixed(2).replace('.', ',')}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Comissão dos Garçons</h2>
                        <div className="space-y-4">
                            {relatorio.comissao_garcons.map((garcom, index) => (
                                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                                            <span className="text-indigo-600 font-bold text-lg">
                                                {garcom.nome.charAt(0)}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-800">{garcom.nome}</p>
                                            <p className="text-sm text-gray-500">{garcom.pedidos} pedidos</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-emerald-600">R$ {garcom.comissao.toFixed(2).replace('.', ',')}</p>
                                        <p className="text-sm text-gray-500">{relatorio.comissao_percentual ?? 10}% comissão</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-8 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-xl font-bold">Lucro Estimado</h3>
                            <p className="text-indigo-100 mt-1">Baseado nas comissões e taxa de serviço</p>
                        </div>
                        <div className="text-right">
                            <p className="text-4xl font-bold">R$ {relatorio.lucro_estimado.toFixed(2).replace('.', ',')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
