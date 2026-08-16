import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { Head } from '@inertiajs/react';
import {
    Building2,
    Users,
    CreditCard,
    AlertTriangle,
    TrendingUp,
    TrendingDown,
} from 'lucide-react';

export default function Dashboard({ auth, stats, empresasRecentes, receitaPorMes }) {
    const statCards = [
        {
            title: 'Total de Empresas',
            value: stats.totalEmpresas,
            icon: Building2,
            color: 'bg-blue-500',
            trend: `+${stats.empresasTrial} em trial`,
        },
        {
            title: 'Assinaturas Ativas',
            value: stats.assinaturasAtivas,
            icon: CreditCard,
            color: 'bg-green-500',
            trend: `${stats.assinaturasVencidas} vencidas`,
        },
        {
            title: 'Receita Mensal',
            value: `R$ ${Number(stats.receitaMensal).toFixed(2)}`,
            icon: TrendingUp,
            color: 'bg-emerald-500',
            trend: 'Mês atual',
        },
        {
            title: 'Total de Usuários',
            value: stats.totalUsuarios,
            icon: Users,
            color: 'bg-purple-500',
            trend: 'Em todos os tenants',
        },
    ];

    return (
        <SuperAdminLayout
            user={auth.user}
            header={
                <div>
                    <h2 className="font-semibold text-xl text-gray-800">Dashboard Super Admin</h2>
                    <p className="text-sm text-gray-500">Visão geral da plataforma RestPro</p>
                </div>
            }
        >
            <Head title="Dashboard Admin" />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <div key={index} className="bg-white rounded-xl shadow-sm p-6">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">{card.title}</p>
                                    <h3 className="text-2xl font-bold text-gray-900 mt-1">{card.value}</h3>
                                    <p className="text-xs text-gray-400 mt-1">{card.trend}</p>
                                </div>
                                <div className={`${card.color} p-3 rounded-lg text-white`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Empresas Recentes */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-800">Empresas Recentes</h3>
                    </div>
                    <div className="space-y-3">
                        {empresasRecentes.length === 0 ? (
                            <p className="text-gray-400 text-sm">Nenhuma empresa cadastrada ainda.</p>
                        ) : (
                            empresasRecentes.map((empresa) => (
                                <div key={empresa.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="font-medium text-gray-800">{empresa.nome}</p>
                                        <p className="text-xs text-gray-400">{empresa.slug}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                                            empresa.ativa
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-red-100 text-red-700'
                                        }`}>
                                            {empresa.ativa ? 'Ativa' : 'Inativa'}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Resumo de Receita */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-800">Receita (Últimos 6 Meses)</h3>
                    </div>
                    <div className="space-y-3">
                        {receitaPorMes.length === 0 ? (
                            <p className="text-gray-400 text-sm">Sem dados de receita ainda.</p>
                        ) : (
                            receitaPorMes.map((item, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">{item.mes}</span>
                                    <div className="flex items-center gap-3">
                                        <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-emerald-500 rounded-full"
                                                style={{
                                                    width: `${Math.min((item.valor / Math.max(...receitaPorMes.map(r => r.valor || 1))) * 100, 100)}%`,
                                                }}
                                            />
                                        </div>
                                        <span className="text-sm font-medium text-gray-800 w-20 text-right">
                                            R$ {Number(item.valor).toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </SuperAdminLayout>
    );
}
