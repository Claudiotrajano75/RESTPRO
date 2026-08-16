import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import {
    Search,
    Filter,
    Eye,
    Calendar,
    User,
    Clock,
    Shield,
    Building2,
    X,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';

export default function AuditoriaLogs({ auth, registros, empresas, modulos, tiposAcao, filtros: initialFilters }) {
    const [filtros, setFiltros] = useState(initialFilters);
    const [showFilters, setShowFilters] = useState(
        Object.values(initialFilters).some((v) => v && v !== '')
    );

    function handleFilter(key, value) {
        const novos = { ...filtros, [key]: value };
        setFiltros(novos);
        router.get(route('superadmin.auditoria.index'), novos, {
            replace: true,
            preserveState: true,
        });
    }

    function limparFiltros() {
        setFiltros({});
        router.get(route('superadmin.auditoria.index'), {}, {
            replace: true,
            preserveState: true,
        });
    }

    function getAcaoBadge(tipo) {
        const colors = {
            criar: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            editar: 'bg-blue-100 text-blue-700 border-blue-200',
            excluir: 'bg-red-100 text-red-700 border-red-200',
            cancelar: 'bg-orange-100 text-orange-700 border-orange-200',
            pagar: 'bg-purple-100 text-purple-700 border-purple-200',
        };
        const nomes = {
            criar: 'Criou',
            editar: 'Editou',
            excluir: 'Excluiu',
            cancelar: 'Cancelou',
            pagar: 'Pagou',
        };
        return {
            color: colors[tipo] || 'bg-gray-100 text-gray-700 border-gray-200',
            nome: nomes[tipo] || tipo,
        };
    }

    function getEmpresaNome(registro) {
        if (registro.empresa_id === null) return '—';
        const empresa = empresas.find((e) => e.id === registro.empresa_id);
        return empresa?.nome || `Empresa #${registro.empresa_id}`;
    }

    return (
        <SuperAdminLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-100 rounded-lg">
                        <Shield className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800">Logs de Auditoria</h2>
                        <p className="text-sm text-gray-500">
                            Histórico completo de ações em todas as empresas
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Auditoria - Super Admin" />

            {/* Barra de Filtros */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-5">
                <div className="flex items-center justify-between mb-3">
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <Filter className="w-4 h-4" />
                        {showFilters ? 'Ocultar filtros' : 'Mostrar filtros'}
                    </button>
                    {Object.values(filtros).some((v) => v && v !== '') && (
                        <button
                            onClick={limparFiltros}
                            className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 transition-colors"
                        >
                            <X className="w-3 h-3" />
                            Limpar filtros
                        </button>
                    )}
                </div>

                {showFilters && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Busca</label>
                            <div className="relative">
                                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    value={filtros.busca || ''}
                                    onChange={(e) => handleFilter('busca', e.target.value)}
                                    placeholder="Descrição, usuário..."
                                    className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Empresa</label>
                            <select
                                value={filtros.empresa_id || ''}
                                onChange={(e) => handleFilter('empresa_id', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                            >
                                <option value="">Todas</option>
                                {empresas.map((e) => (
                                    <option key={e.id} value={e.id}>{e.nome}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Módulo</label>
                            <select
                                value={filtros.modulo || ''}
                                onChange={(e) => handleFilter('modulo', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                            >
                                <option value="">Todos</option>
                                {modulos.map((m) => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Ação</label>
                            <select
                                value={filtros.tipo_acao || ''}
                                onChange={(e) => handleFilter('tipo_acao', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                            >
                                <option value="">Todas</option>
                                {tiposAcao.map((t) => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Data Início</label>
                            <input
                                type="date"
                                value={filtros.data_inicio || ''}
                                onChange={(e) => handleFilter('data_inicio', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Data Fim</label>
                            <input
                                type="date"
                                value={filtros.data_fim || ''}
                                onChange={(e) => handleFilter('data_fim', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Tabela */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {registros.data.length === 0 ? (
                    <div className="py-20 flex flex-col items-center text-gray-400">
                        <Shield className="w-12 h-12 mb-3 opacity-30" />
                        <p className="text-sm font-medium">Nenhum registro de auditoria encontrado.</p>
                        <p className="text-xs text-gray-300 mt-1">Tente ajustar os filtros ou aguarde novas ações.</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-500 text-xs font-semibold uppercase tracking-wide">
                                        <th className="text-left px-5 py-4">Data/Hora</th>
                                        <th className="text-left px-5 py-4">Empresa</th>
                                        <th className="text-left px-5 py-4">Ação</th>
                                        <th className="text-left px-5 py-4">Módulo</th>
                                        <th className="text-left px-5 py-4 max-w-md">Descrição</th>
                                        <th className="text-left px-5 py-4">Usuário</th>
                                        <th className="text-right px-5 py-4">Detalhes</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100/60">
                                    {registros.data.map((reg) => {
                                        const badge = getAcaoBadge(reg.tipo_acao);
                                        return (
                                            <tr key={reg.id} className="hover:bg-slate-50/40 transition-colors">
                                                <td className="px-5 py-3.5 whitespace-nowrap text-gray-600">
                                                    <div className="flex items-center gap-1.5">
                                                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                                                        <span>{new Date(reg.created_at).toLocaleString('pt-BR')}</span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5 whitespace-nowrap">
                                                    <div className="flex items-center gap-1.5">
                                                        <Building2 className="w-3.5 h-3.5 text-gray-400" />
                                                        <span className="text-gray-700 font-medium">{getEmpresaNome(reg)}</span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5 whitespace-nowrap">
                                                    <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full border ${badge.color}`}>
                                                        {badge.nome}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3.5 whitespace-nowrap text-gray-600 font-medium">
                                                    {reg.modulo}
                                                </td>
                                                <td className="px-5 py-3.5 text-gray-600 max-w-md truncate">
                                                    {reg.descricao}
                                                </td>
                                                <td className="px-5 py-3.5 whitespace-nowrap">
                                                    <div className="flex items-center gap-1.5">
                                                        <User className="w-3.5 h-3.5 text-gray-400" />
                                                        <span className="text-gray-600">{reg.usuario_nome || '-'}</span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <button
                                                        onClick={() => router.get(route('superadmin.auditoria.show', reg.id))}
                                                        className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 active:scale-95 transition-all"
                                                        title="Ver detalhes"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Paginação */}
                        {registros.last_page > 1 && (
                            <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between">
                                <span className="text-xs text-gray-500">
                                    Mostrando {registros.from}–{registros.to} de {registros.total} registros
                                </span>
                                <div className="flex items-center gap-1">
                                    {registros.links.map((link, i) => {
                                        if (link.label.includes('Anterior') || link.label.includes('Previous')) {
                                            return (
                                                <button
                                                    key={i}
                                                    onClick={() => link.url && router.get(link.url)}
                                                    disabled={!link.url}
                                                    className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                                >
                                                    <ChevronLeft className="w-4 h-4" />
                                                </button>
                                            );
                                        }
                                        if (link.label.includes('Próximo') || link.label.includes('Next')) {
                                            return (
                                                <button
                                                    key={i}
                                                    onClick={() => link.url && router.get(link.url)}
                                                    disabled={!link.url}
                                                    className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                                >
                                                    <ChevronRight className="w-4 h-4" />
                                                </button>
                                            );
                                        }
                                        return (
                                            <button
                                                key={i}
                                                onClick={() => link.url && router.get(link.url)}
                                                disabled={!link.url}
                                                className={`min-w-[2rem] px-2 py-1 text-xs font-medium rounded-lg transition-colors ${
                                                    link.active
                                                        ? 'bg-red-500 text-white'
                                                        : 'text-gray-600 hover:bg-gray-100 disabled:opacity-30'
                                                }`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </SuperAdminLayout>
    );
}
