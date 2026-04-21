import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';
import { BarChart3, TrendingUp, Users } from 'lucide-react';

export default function Relatorios({ auth }) {
    return (
        <DashboardLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Relatórios Gerenciais</h2>}
        >
            <Head title="Relatórios" />

            <div className="mb-6">
                <p className="text-gray-500">Visão geral do desempenho do seu restaurante nos últimos 30 dias.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-cobalt-50 text-cobalt-600 rounded-lg">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-green-500 bg-green-50 px-2 py-1 rounded">+12.5%</span>
                    </div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Faturamento Bruto</p>
                    <h3 className="text-2xl font-bold text-gray-900">R$ 45.231,90</h3>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
                            <Users className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-green-500 bg-green-50 px-2 py-1 rounded">+5.2%</span>
                    </div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Clientes Atendidos</p>
                    <h3 className="text-2xl font-bold text-gray-900">1.284</h3>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
                            <BarChart3 className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-red-500 bg-red-50 px-2 py-1 rounded">-2.1%</span>
                    </div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Ticket Médio</p>
                    <h3 className="text-2xl font-bold text-gray-900">R$ 35,22</h3>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 flex flex-col items-center justify-center min-h-[300px]">
                <BarChart3 className="w-16 h-16 text-gray-200 mb-4" />
                <h3 className="text-xl font-bold text-gray-400 mb-2">Gráficos Detalhados</h3>
                <p className="text-gray-400 max-w-sm text-center">
                    A visualização avançada de métricas estará disponível na próxima atualização do sistema.
                </p>
            </div>
        </DashboardLayout>
    );
}
