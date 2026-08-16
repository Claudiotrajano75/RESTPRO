import { useState } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import { Head, useForm, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import {
    Plus, Search, Filter, CheckCircle, Clock, AlertCircle,
    Edit2, Trash2, DollarSign, TrendingDown, Calendar,
    RefreshCw, X, ChevronLeft, ChevronRight
} from 'lucide-react';

const CATEGORIAS = [
    { value: 'fixo',       label: 'Custo Fixo' },
    { value: 'variavel',   label: 'Custo Variável' },
    { value: 'pessoal',    label: 'Pessoal / RH' },
    { value: 'impostos',   label: 'Impostos' },
    { value: 'fornecedor', label: 'Fornecedor' },
    { value: 'manutencao', label: 'Manutenção' },
    { value: 'marketing',  label: 'Marketing' },
    { value: 'outros',     label: 'Outros' },
];

const FORMAS = [
    { value: 'dinheiro',       label: 'Dinheiro' },
    { value: 'pix',            label: 'PIX' },
    { value: 'cartao_credito', label: 'Cartão Crédito' },
    { value: 'cartao_debito',  label: 'Cartão Débito' },
    { value: 'transferencia',  label: 'Transferência' },
    { value: 'boleto',         label: 'Boleto' },
    { value: 'outros',         label: 'Outros' },
];

const STATUS_CONFIG = {
    pago:     { label: 'Pago',     color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
    pendente: { label: 'Pendente', color: 'bg-amber-100 text-amber-700',     icon: Clock },
    vencido:  { label: 'Vencido',  color: 'bg-red-100 text-red-700',         icon: AlertCircle },
};

const CAT_COLORS = {
    fixo:       'bg-blue-100 text-blue-700',
    variavel:   'bg-purple-100 text-purple-700',
    pessoal:    'bg-indigo-100 text-indigo-700',
    impostos:   'bg-orange-100 text-orange-700',
    fornecedor: 'bg-teal-100 text-teal-700',
    manutencao: 'bg-yellow-100 text-yellow-700',
    marketing:  'bg-pink-100 text-pink-700',
    outros:     'bg-zinc-100 text-zinc-600',
};

function formatMoney(v) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v ?? 0);
}

// ─── Modal de cadastro/edição ─────────────────────────────────────────────────
function ModalConta({ conta = null, onClose }) {
    const { data, setData, post, put, processing, errors, reset } = useForm({
        descricao:   conta?.descricao   ?? '',
        categoria:   conta?.categoria   ?? 'outros',
        valor:       conta?.valor       ?? '',
        vencimento:  conta?.vencimento  ?? '',
        recorrente:  conta?.recorrente  ?? false,
        observacoes: conta?.observacoes ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        if (conta) {
            put(route('financeiro.contas.update', conta.id), { onSuccess: onClose });
        } else {
            post(route('financeiro.contas.store'), { onSuccess: () => { reset(); onClose(); } });
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
                <div className="flex items-center justify-between p-6 border-b border-zinc-100">
                    <h2 className="text-xl font-bold text-zinc-800">
                        {conta ? 'Editar Conta' : 'Nova Conta a Pagar'}
                    </h2>
                    <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={submit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-1">Descrição *</label>
                        <input
                            type="text"
                            value={data.descricao}
                            onChange={e => setData('descricao', e.target.value)}
                            placeholder="Ex: Aluguel de maio, Conta de luz..."
                            className="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                        />
                        {errors.descricao && <p className="text-red-500 text-xs mt-1">{errors.descricao}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-zinc-700 mb-1">Categoria *</label>
                            <select
                                value={data.categoria}
                                onChange={e => setData('categoria', e.target.value)}
                                className="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                            >
                                {CATEGORIAS.map(c => (
                                    <option key={c.value} value={c.value}>{c.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-zinc-700 mb-1">Valor (R$) *</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={data.valor}
                                onChange={e => setData('valor', e.target.value)}
                                placeholder="0,00"
                                className="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                            />
                            {errors.valor && <p className="text-red-500 text-xs mt-1">{errors.valor}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-1">Vencimento *</label>
                        <input
                            type="date"
                            value={data.vencimento}
                            onChange={e => setData('vencimento', e.target.value)}
                            className="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                        />
                        {errors.vencimento && <p className="text-red-500 text-xs mt-1">{errors.vencimento}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-1">Observações</label>
                        <textarea
                            value={data.observacoes}
                            onChange={e => setData('observacoes', e.target.value)}
                            rows={2}
                            placeholder="Detalhes adicionais..."
                            className="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-500 resize-none"
                        />
                    </div>

                    <label className="flex items-center gap-3 cursor-pointer">
                        <div
                            onClick={() => setData('recorrente', !data.recorrente)}
                            className={`w-10 h-6 rounded-full transition-colors relative ${data.recorrente ? 'bg-cobalt-600' : 'bg-zinc-300'}`}
                        >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${data.recorrente ? 'translate-x-5' : 'translate-x-1'}`} />
                        </div>
                        <span className="text-sm text-zinc-700 flex items-center gap-1">
                            <RefreshCw className="w-4 h-4 text-cobalt-500" />
                            Recorrente (gera próximo mês automaticamente ao pagar)
                        </span>
                    </label>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2.5 rounded-xl border border-zinc-200 text-zinc-600 text-sm font-medium hover:bg-zinc-50 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex-1 py-2.5 rounded-xl bg-cobalt-600 text-white text-sm font-medium hover:bg-cobalt-700 transition-colors disabled:opacity-60"
                        >
                            {processing ? 'Salvando...' : conta ? 'Atualizar' : 'Cadastrar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Modal de pagamento ───────────────────────────────────────────────────────
function ModalPagar({ conta, onClose }) {
    const { data, setData, post, processing, errors } = useForm({
        pago_em:         new Date().toISOString().split('T')[0],
        forma_pagamento: 'pix',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('financeiro.contas.pagar', conta.id), { onSuccess: onClose });
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                <div className="flex items-center justify-between p-6 border-b border-zinc-100">
                    <div>
                        <h2 className="text-xl font-bold text-zinc-800">Registrar Pagamento</h2>
                        <p className="text-sm text-zinc-500 mt-1">{conta.descricao}</p>
                    </div>
                    <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={submit} className="p-6 space-y-4">
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
                        <p className="text-sm text-emerald-600">Valor a pagar</p>
                        <p className="text-3xl font-bold text-emerald-700">{formatMoney(conta.valor)}</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-1">Data do Pagamento *</label>
                        <input
                            type="date"
                            value={data.pago_em}
                            onChange={e => setData('pago_em', e.target.value)}
                            className="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-zinc-700 mb-1">Forma de Pagamento *</label>
                        <select
                            value={data.forma_pagamento}
                            onChange={e => setData('forma_pagamento', e.target.value)}
                            className="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                        >
                            {FORMAS.map(f => (
                                <option key={f.value} value={f.value}>{f.label}</option>
                            ))}
                        </select>
                    </div>

                    {conta.recorrente && (
                        <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl p-3">
                            <RefreshCw className="w-4 h-4 text-blue-500 shrink-0" />
                            <p className="text-sm text-blue-700">
                                Esta conta é recorrente. O próximo mês será criado automaticamente.
                            </p>
                        </div>
                    )}

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 rounded-xl border border-zinc-200 text-zinc-600 text-sm font-medium hover:bg-zinc-50">
                            Cancelar
                        </button>
                        <button type="submit" disabled={processing}
                            className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-60">
                            {processing ? 'Registrando...' : 'Confirmar Pagamento'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Página principal ─────────────────────────────────────────────────────────
export default function ContasPagar({ empresa, contas, totais, filtros, meses, anos }) {
    const [modalNova, setModalNova]   = useState(false);
    const [editando, setEditando]     = useState(null);
    const [pagando, setPagando]       = useState(null);

    const filtrar = (campo, valor) => {
        router.get(route('financeiro.contas'), { ...filtros, [campo]: valor, page: 1 }, {
            preserveState: true, preserveScroll: true, replace: true,
        });
    };

    const confirmDel = useConfirm();

    const excluir = async (conta) => {
        const ok = await confirmDel({ title: 'Excluir Conta', message: `Excluir "${conta.descricao}"?`, confirmText: 'Excluir', variant: 'danger' });
        if (!ok) return;
        router.delete(route('financeiro.contas.destroy', conta.id), { preserveScroll: true });
    };

    return (
        <DashboardLayout user={empresa?.user} header={
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-800">Contas a Pagar</h1>
                    <p className="text-sm text-zinc-500 mt-0.5">Controle suas despesas e vencimentos</p>
                </div>
                <button
                    onClick={() => setModalNova(true)}
                    className="flex items-center gap-2 bg-cobalt-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-cobalt-700 transition-colors shadow-sm"
                >
                    <Plus className="w-4 h-4" />
                    Nova Conta
                </button>
            </div>
        }>
            <Head title="Contas a Pagar" />

            {/* Cards de resumo */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {[
                    { label: 'A Pagar (mês)', value: totais.pendente, color: 'amber', icon: Clock },
                    { label: 'Vencido',       value: totais.vencido,  color: 'red',   icon: AlertCircle },
                    { label: 'Pago (mês)',    value: totais.pago_mes, color: 'emerald', icon: CheckCircle },
                    { label: 'Total Filtro',  value: totais.total,    color: 'zinc',  icon: TrendingDown },
                ].map(({ label, value, color, icon: Icon }) => (
                    <div key={label} className={`bg-white rounded-2xl p-4 shadow-sm border border-${color}-100`}>
                        <div className="flex items-center gap-2 mb-1">
                            <Icon className={`w-4 h-4 text-${color}-500`} />
                            <span className="text-xs text-zinc-500">{label}</span>
                        </div>
                        <p className={`text-xl font-bold text-${color}-600`}>{formatMoney(value)}</p>
                    </div>
                ))}
            </div>

            {/* Filtros */}
            <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-4 mb-4">
                <div className="flex flex-wrap gap-3 items-center">
                    <div className="flex gap-1.5">
                        {[
                            { value: 'todos',   label: 'Todos' },
                            { value: 'pendente',label: 'Pendentes' },
                            { value: 'vencido', label: 'Vencidos' },
                            { value: 'pago',    label: 'Pagos' },
                        ].map(s => (
                            <button
                                key={s.value}
                                onClick={() => filtrar('status', s.value)}
                                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                                    filtros.status === s.value
                                        ? 'bg-cobalt-600 text-white'
                                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                                }`}
                            >
                                {s.label}
                            </button>
                        ))}
                    </div>

                    <select
                        value={filtros.mes ?? ''}
                        onChange={e => filtrar('mes', e.target.value || null)}
                        className="border border-zinc-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                    >
                        <option value="">Todos os meses</option>
                        {Object.entries(meses).map(([num, nome]) => (
                            <option key={num} value={num}>{nome}</option>
                        ))}
                    </select>

                    <select
                        value={filtros.ano}
                        onChange={e => filtrar('ano', e.target.value)}
                        className="border border-zinc-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                    >
                        {anos.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>

                    <select
                        value={filtros.categoria ?? ''}
                        onChange={e => filtrar('categoria', e.target.value || null)}
                        className="border border-zinc-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-500"
                    >
                        <option value="">Todas as categorias</option>
                        {CATEGORIAS.map(c => (
                            <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Tabela */}
            <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 overflow-hidden">
                {contas.data.length === 0 ? (
                    <div className="text-center py-16">
                        <TrendingDown className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                        <p className="text-zinc-500 font-medium">Nenhuma conta encontrada</p>
                        <p className="text-zinc-400 text-sm mt-1">Ajuste os filtros ou cadastre uma nova conta</p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-zinc-100">
                                <th className="text-left px-5 py-3.5 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Descrição</th>
                                <th className="text-left px-5 py-3.5 text-xs font-semibold text-zinc-500 uppercase tracking-wider hidden md:table-cell">Categoria</th>
                                <th className="text-left px-5 py-3.5 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Vencimento</th>
                                <th className="text-right px-5 py-3.5 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Valor</th>
                                <th className="text-center px-5 py-3.5 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Status</th>
                                <th className="text-right px-5 py-3.5 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-50">
                            {contas.data.map((conta) => {
                                const st = STATUS_CONFIG[conta.status] || STATUS_CONFIG.pendente;
                                const StatusIcon = st.icon;
                                return (
                                    <tr key={conta.id} className="hover:bg-zinc-50 transition-colors group">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <p className="font-medium text-zinc-800 text-sm">{conta.descricao}</p>
                                                {conta.recorrente && (
                                                    <RefreshCw className="w-3.5 h-3.5 text-blue-400" title="Recorrente" />
                                                )}
                                            </div>
                                            {conta.observacoes && (
                                                <p className="text-xs text-zinc-400 mt-0.5">{conta.observacoes}</p>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 hidden md:table-cell">
                                            <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-medium ${CAT_COLORS[conta.categoria] || CAT_COLORS.outros}`}>
                                                {conta.categoria_nome}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-1.5 text-sm text-zinc-600">
                                                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                                                {conta.vencimento_br}
                                            </div>
                                            {conta.pago_em_br && (
                                                <p className="text-xs text-emerald-600 mt-0.5">Pago em {conta.pago_em_br}</p>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <span className="font-bold text-zinc-800">{formatMoney(conta.valor)}</span>
                                        </td>
                                        <td className="px-5 py-4 text-center">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${st.color}`}>
                                                <StatusIcon className="w-3.5 h-3.5" />
                                                {st.label}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {conta.status !== 'pago' && (
                                                    <button
                                                        onClick={() => setPagando(conta)}
                                                        className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                                                        title="Marcar como pago"
                                                    >
                                                        <CheckCircle className="w-4 h-4" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => setEditando(conta)}
                                                    className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                                                    title="Editar"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => excluir(conta)}
                                                    className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                                                    title="Excluir"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}

                {/* Paginação */}
                {contas.last_page > 1 && (
                    <div className="flex items-center justify-between px-5 py-4 border-t border-zinc-100">
                        <p className="text-sm text-zinc-500">
                            Mostrando {contas.from}–{contas.to} de {contas.total} registros
                        </p>
                        <div className="flex gap-1">
                            {contas.links.map((link, i) => (
                                <button
                                    key={i}
                                    disabled={!link.url}
                                    onClick={() => link.url && router.get(link.url, {}, { preserveScroll: true })}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                                        link.active ? 'bg-cobalt-600 text-white' :
                                        link.url ? 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200' :
                                        'bg-zinc-50 text-zinc-300 cursor-not-allowed'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Modais */}
            {modalNova  && <ModalConta onClose={() => setModalNova(false)} />}
            {editando   && <ModalConta conta={editando} onClose={() => setEditando(null)} />}
            {pagando    && <ModalPagar conta={pagando}  onClose={() => setPagando(null)} />}
        </DashboardLayout>
    );
}
