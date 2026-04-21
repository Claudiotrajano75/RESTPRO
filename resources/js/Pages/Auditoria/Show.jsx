import React from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { ArrowLeft, Clock, User, Database } from 'lucide-react';

export default function AuditoriaShow({ auth, registro }) {
    const getAcaoColor = (tipo) => {
        const colors = {
            criar: 'bg-green-100 text-green-800',
            editar: 'bg-blue-100 text-blue-800',
            excluir: 'bg-red-100 text-red-800',
            cancelar: 'bg-orange-100 text-orange-800',
            pagar: 'bg-purple-100 text-purple-800',
        };
        return colors[tipo] || 'bg-gray-100 text-gray-800';
    };

    const formatJson = (data) => {
        if (!data) return '-';
        return JSON.stringify(data, null, 2);
    };

    return (
        <DashboardLayout>
            <Head title={`Auditoria - ${registro.descricao}`} />

            <div className="p-6">
                <button
                    onClick={() => router.get(route('auditoria.index'))}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Voltar
                </button>

                <div className="bg-white rounded-lg shadow">
                    <div className="p-6 border-b">
                        <div className="flex items-center justify-between">
                            <h1 className="text-2xl font-bold text-gray-800">{registro.descricao}</h1>
                            <span className={`px-3 py-1 text-sm font-medium rounded ${getAcaoColor(registro.tipo_acao)}`}>
                                {registro.tipo_acao}
                            </span>
                        </div>
                    </div>

                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="text-sm font-medium text-gray-500 mb-2">Informações Gerais</h3>
                            <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                                <div className="flex items-center gap-2">
                                    <Database className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-600">Módulo:</span>
                                    <span className="font-medium">{registro.modulo}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Database className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-600">Tabela:</span>
                                    <span className="font-medium">{registro.tabela || '-'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-600">Data:</span>
                                    <span className="font-medium">
                                        {new Date(registro.created_at).toLocaleString('pt-BR')}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <User className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-600">Usuário:</span>
                                    <span className="font-medium">{registro.usuario_nome || '-'}</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-medium text-gray-500 mb-2">ID do Registro</h3>
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <code className="text-sm font-mono break-all">{registro.registro_id}</code>
                            </div>
                        </div>

                        {registro.dados_antes && (
                            <div className="md:col-span-2">
                                <h3 className="text-sm font-medium text-gray-500 mb-2">Dados Antes</h3>
                                <pre className="bg-gray-50 p-4 rounded-lg text-sm font-mono overflow-x-auto">
                                    {formatJson(registro.dados_antes)}
                                </pre>
                            </div>
                        )}

                        {registro.dados_depois && (
                            <div className="md:col-span-2">
                                <h3 className="text-sm font-medium text-gray-500 mb-2">Dados Depois</h3>
                                <pre className="bg-gray-50 p-4 rounded-lg text-sm font-mono overflow-x-auto">
                                    {formatJson(registro.dados_depois)}
                                </pre>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}