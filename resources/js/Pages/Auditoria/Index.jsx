import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Search, Filter, Eye, Calendar, User, Clock, ArrowUpDown } from 'lucide-react';

export default function AuditoriaIndex({ auth, registros, modulos, tiposAcao, filtros }) {
    const { props } = usePage();
    const [filters, setFilters] = useState(filtros);
    const [showFilters, setShowFilters] = useState(false);

    const handleFilter = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        router.get(route('auditoria.index'), newFilters, { replace: true, preserveState: true });
    };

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

    const formatData = (data) => {
        if (!data) return '-';
        return JSON.stringify(data, null, 2);
    };

    return (
        <DashboardLayout>
            <Head title="Histórico de Alterações" />

            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Histórico de Alterações</h1>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
                    >
                        <Filter className="w-4 h-4" />
                        Filtros
                    </button>
                </div>

                {showFilters && (
                    <div className="bg-white p-4 rounded-lg shadow mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Buscar</label>
                                <input
                                    type="text"
                                    value={filters.busca || ''}
                                    onChange={(e) => handleFilter('busca', e.target.value)}
                                    placeholder="Buscar..."
                                    className="w-full px-3 py-2 border rounded-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Módulo</label>
                                <select
                                    value={filters.modulo || ''}
                                    onChange={(e) => handleFilter('modulo', e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg"
                                >
                                    <option value="">Todos</option>
                                    {modulos.map(m => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Ação</label>
                                <select
                                    value={filters.tipo_acao || ''}
                                    onChange={(e) => handleFilter('tipo_acao', e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg"
                                >
                                    <option value="">Todas</option>
                                    {tiposAcao.map(t => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Data Início</label>
                                <input
                                    type="date"
                                    value={filters.data_inicio || ''}
                                    onChange={(e) => handleFilter('data_inicio', e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Data Fim</label>
                                <input
                                    type="date"
                                    value={filters.data_fim || ''}
                                    onChange={(e) => handleFilter('data_fim', e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg"
                                />
                            </div>
                        </div>
                    </div>
                )}

                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data/Hora</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ação</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Módulo</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descrição</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuário</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {registros.data.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                        Nenhum registro encontrado
                                    </td>
                                </tr>
                            ) : (
                                registros.data.map((registro) => (
                                    <tr key={registro.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            <div className="flex items-center gap-1">
                                                <Clock className="w-4 h-4" />
                                                {new Date(registro.created_at).toLocaleString('pt-BR')}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 text-xs font-medium rounded ${getAcaoColor(registro.tipo_acao)}`}>
                                                {registro.tipo_acao}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {registro.modulo}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                                            {registro.descricao}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            <div className="flex items-center gap-1">
                                                <User className="w-4 h-4" />
                                                {registro.usuario_nome || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <button
                                                onClick={() => router.get(route('auditoria.show', registro.id))}
                                                className="text-blue-600 hover:text-blue-800"
                                            >
                                                <Eye className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    {registros.last_page > 1 && (
                        <div className="px-6 py-4 flex items-center justify-between border-t">
                            <div className="text-sm text-gray-600">
                                Mostrando {registros.from} - {registros.to} de {registros.total}
                            </div>
                            <div className="flex gap-2">
                                {registros.links.map((link, index) => (
                                    <button
                                        key={index}
                                        onClick={() => link.url && router.get(link.url)}
                                        disabled={!link.url}
                                        className={`px-3 py-1 rounded ${
                                            link.active
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}