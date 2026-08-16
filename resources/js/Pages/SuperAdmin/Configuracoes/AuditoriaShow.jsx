import { Head, router } from '@inertiajs/react';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import {
    Shield,
    Eye,
    User,
    Clock,
    Building2,
    ArrowLeft,
    ArrowRight,
    FileText,
    Database,
} from 'lucide-react';

export default function AuditoriaShow({ auth, registro }) {
    function formatJSON(data) {
        if (!data) return '(vazio)';
        try {
            const obj = typeof data === 'string' ? JSON.parse(data) : data;
            return JSON.stringify(obj, null, 2);
        } catch {
            return String(data);
        }
    }

    function getAcaoColor(tipo) {
        const colors = {
            criar: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            editar: 'bg-blue-100 text-blue-700 border-blue-200',
            excluir: 'bg-red-100 text-red-700 border-red-200',
            cancelar: 'bg-orange-100 text-orange-700 border-orange-200',
            pagar: 'bg-purple-100 text-purple-700 border-purple-200',
        };
        const icons = {
            criar: '➕',
            editar: '✏️',
            excluir: '🗑️',
            cancelar: '🚫',
            pagar: '💳',
        };
        return {
            color: colors[tipo] || 'bg-gray-100 text-gray-700 border-gray-200',
            icon: icons[tipo] || '📋',
        };
    }

    const acao = getAcaoColor(registro.tipo_acao);

    return (
        <SuperAdminLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-100 rounded-lg">
                            <Shield className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800">Detalhes da Auditoria</h2>
                            <p className="text-sm text-gray-500">{registro.descricao}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => router.get(route('superadmin.auditoria.index'))}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Voltar
                    </button>
                </div>
            }
        >
            <Head title={`Auditoria - ${registro.descricao}`} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Card de Informações */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <Eye className="w-4 h-4 text-red-500" />
                            Informações
                        </h3>

                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <span className="text-lg">{acao.icon}</span>
                                <div>
                                    <p className="text-xs text-gray-400 font-medium uppercase">Ação</p>
                                    <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full border mt-0.5 ${acao.color}`}>
                                        {registro.tipo_acao}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <FileText className="w-4 h-4 text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-xs text-gray-400 font-medium uppercase">Módulo</p>
                                    <p className="text-sm font-medium text-gray-800">{registro.modulo}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Database className="w-4 h-4 text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-xs text-gray-400 font-medium uppercase">Tabela</p>
                                    <p className="text-sm font-medium text-gray-800">{registro.tabela || '-'}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <User className="w-4 h-4 text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-xs text-gray-400 font-medium uppercase">Usuário</p>
                                    <p className="text-sm font-medium text-gray-800">{registro.usuario_nome || '-'}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Building2 className="w-4 h-4 text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-xs text-gray-400 font-medium uppercase">Empresa</p>
                                    <p className="text-sm font-medium text-gray-800">
                                        {registro.empresa_id ? `#${registro.empresa_id}` : '—'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Clock className="w-4 h-4 text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-xs text-gray-400 font-medium uppercase">Data/Hora</p>
                                    <p className="text-sm font-medium text-gray-800">
                                        {new Date(registro.created_at).toLocaleString('pt-BR')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Card de Dados Antes/Depois */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="font-semibold text-gray-800 mb-4">Dados da Alteração</h3>

                        <div className="space-y-6">
                            {/* Dados Antes */}
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <ArrowRight className="w-4 h-4 text-red-400 rotate-180" />
                                    <span className="text-sm font-semibold text-gray-700">Antes</span>
                                </div>
                                <pre className="bg-red-50/50 border border-red-100 rounded-xl p-4 text-xs font-mono text-gray-700 overflow-x-auto max-h-64 overflow-y-auto">
                                    {formatJSON(registro.dados_antes)}
                                </pre>
                            </div>

                            {/* Dados Depois */}
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <ArrowRight className="w-4 h-4 text-emerald-400" />
                                    <span className="text-sm font-semibold text-gray-700">Depois</span>
                                </div>
                                <pre className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 text-xs font-mono text-gray-700 overflow-x-auto max-h-64 overflow-y-auto">
                                    {formatJSON(registro.dados_depois)}
                                </pre>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SuperAdminLayout>
    );
}
