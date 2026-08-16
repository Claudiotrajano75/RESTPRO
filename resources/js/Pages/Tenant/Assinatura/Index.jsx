import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, Link } from '@inertiajs/react';
import { CreditCard, Check, X, AlertTriangle, Clock, Zap } from 'lucide-react';

export default function AssinaturaIndex({ auth, empresa, assinatura, planoAtual, planos }) {
    const isTrial = empresa?.is_trial;
    const diasRestantes = assinatura?.dias_restantes || 0;

    const recursosLabels = {
        'kds': 'KDS (Cozinha/Bar)',
        'app_garcom': 'App do Garçom',
        'estoque': 'Controle de Estoque',
        'relatorios_basicos': 'Relatórios Básicos',
        'relatorios_avancados': 'Relatórios Avançados',
        'qr_code': 'QR Code na Mesa',
        'api': 'API de Integração',
        'whatsapp': 'Notificações WhatsApp',
        'ifood': 'Integração iFood',
        'white_label': 'White Label',
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div>
                    <h2 className="font-semibold text-xl text-gray-800">Minha Assinatura</h2>
                    <p className="text-sm text-gray-500">Gerencie seu plano e pagamentos</p>
                </div>
            }
        >
            <Head title="Assinatura" />

            {/* Status atual */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="flex items-start justify-between">
                    <div>
                        <h3 className="font-semibold text-gray-800 mb-2">Plano Atual</h3>
                        <div className="flex items-center gap-3">
                            <span className="text-2xl font-bold text-gray-900">
                                {planoAtual?.nome || 'Sem plano'}
                            </span>
                            {isTrial && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-yellow-100 text-yellow-700 rounded-full">
                                    <Clock className="w-4 h-4" /> Trial
                                </span>
                            )}
                            {assinatura?.status === 'ativa' && !isTrial && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-green-100 text-green-700 rounded-full">
                                    <Check className="w-4 h-4" /> Ativa
                                </span>
                            )}
                            {assinatura?.status === 'pendente' && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-orange-100 text-orange-700 rounded-full">
                                    <AlertTriangle className="w-4 h-4" /> Pendente
                                </span>
                            )}
                        </div>
                        {assinatura && (
                            <p className="text-sm text-gray-500 mt-2">
                                Vencimento: {new Date(assinatura.vencimento).toLocaleDateString('pt-BR')}
                                {diasRestantes > 0 && ` (${diasRestantes} dias restantes)`}
                            </p>
                        )}
                    </div>
                    <div className="text-right">
                        <p className="text-3xl font-bold text-gray-900">
                            R$ {Number(planoAtual?.preco_mensal || 0).toFixed(2)}
                        </p>
                        <p className="text-sm text-gray-400">/mês</p>
                    </div>
                </div>
            </div>

            {/* Planos disponíveis */}
            <h3 className="font-semibold text-gray-800 mb-4">Planos Disponíveis</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {planos.map((plano) => {
                    const isCurrentPlan = planoAtual?.id === plano.id;
                    return (
                        <div
                            key={plano.id}
                            className={`bg-white rounded-xl shadow-sm overflow-hidden ${
                                isCurrentPlan ? 'ring-2 ring-cobalt-500' : 'ring-1 ring-gray-200'
                            }`}
                        >
                            {isCurrentPlan && (
                                <div className="bg-cobalt-500 text-white text-center py-1 text-sm font-medium">
                                    Plano Atual
                                </div>
                            )}
                            <div className="p-6">
                                <h4 className="font-bold text-lg text-gray-800">{plano.nome}</h4>
                                <div className="my-4">
                                    <span className="text-3xl font-bold text-gray-900">
                                        R$ {Number(plano.preco_mensal).toFixed(2)}
                                    </span>
                                    <span className="text-gray-400">/mês</span>
                                </div>
                                <p className="text-sm text-gray-500 mb-4">{plano.descricao}</p>

                                <div className="space-y-2 mb-4">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500">Mesas</span>
                                        <span className="font-medium">{plano.limite_mesas ?? 'Ilimitado'}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500">Usuários</span>
                                        <span className="font-medium">{plano.limite_usuarios ?? 'Ilimitado'}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500">Produtos</span>
                                        <span className="font-medium">{plano.limite_produtos ?? 'Ilimitado'}</span>
                                    </div>
                                </div>

                                <div className="border-t pt-4 mb-4">
                                    <div className="space-y-1">
                                        {plano.recursos?.map((recurso) => (
                                            <div key={recurso} className="flex items-center gap-2 text-sm text-gray-600">
                                                <Check className="w-3 h-3 text-green-500" />
                                                {recursosLabels[recurso] || recurso}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {!isCurrentPlan && (
                                    <Link
                                        href={route('assinatura.checkout', plano.slug)}
                                        className="w-full flex items-center justify-center gap-2 bg-cobalt-600 text-white py-2 rounded-lg hover:bg-cobalt-700 transition-colors"
                                    >
                                        <Zap className="w-4 h-4" />
                                        Assinar
                                    </Link>
                                )}
                                {isCurrentPlan && (
                                    <>
                                        {(!assinatura || assinatura.status === 'pendente' || assinatura.is_vencida) ? (
                                            <Link
                                                href={route('assinatura.checkout', plano.slug)}
                                                className="w-full flex items-center justify-center gap-2 bg-yellow-500 text-white py-2 rounded-lg hover:bg-yellow-600 transition-colors"
                                            >
                                                <Zap className="w-4 h-4" />
                                                {assinatura?.status === 'pendente' ? 'Pagar Fatura' : 'Renovar Plano'}
                                            </Link>
                                        ) : (
                                            <button
                                                disabled
                                                className="w-full py-2 bg-gray-100 text-gray-400 rounded-lg cursor-not-allowed"
                                            >
                                                Plano Atual
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </DashboardLayout>
    );
}
