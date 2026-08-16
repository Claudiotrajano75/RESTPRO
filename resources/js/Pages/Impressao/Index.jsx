import React, { useState } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import { Head, router, usePage } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Printer, Plus, Edit2, Trash2, X, Wifi, WifiOff, ChevronDown } from 'lucide-react';

const TIPOS = [
    { value: 'setor', label: '🍳 Setor (comanda automática)' },
    { value: 'pdv',   label: '🏪 PDV (conferência/conta)' },
];

const FORM_VAZIO = { nome: '', ip: '', porta: 9100, tipo: 'setor', ativa: true };

export default function ImpressaoIndex({ impressoras = [], setores = [] }) {
    const { flash } = usePage().props;

    // ── Modal de cadastro/edição ──────────────────────────────────────────────
    const [modal, setModal]   = useState({ open: false, edit: null });
    const [form, setForm]     = useState(FORM_VAZIO);
    const [testando, setTestando] = useState({});
    const [resultadoTeste, setResultadoTeste] = useState({});

    // ── Associação setor → impressora ─────────────────────────────────────────
    const [salvandoSetor, setSalvandoSetor] = useState({});

    function abrirNova() {
        setForm(FORM_VAZIO);
        setModal({ open: true, edit: null });
    }

    function abrirEditar(imp) {
        setForm({ nome: imp.nome, ip: imp.ip, porta: imp.porta, tipo: imp.tipo, ativa: imp.ativa });
        setModal({ open: true, edit: imp });
    }

    function fecharModal() {
        setModal({ open: false, edit: null });
    }

    function salvar(e) {
        e.preventDefault();
        if (modal.edit) {
            router.put(route('impressao.impressoras.update', modal.edit.id), form, {
                onSuccess: fecharModal,
            });
        } else {
            router.post(route('impressao.impressoras.store'), form, {
                onSuccess: fecharModal,
            });
        }
    }

    const confirmDel = useConfirm();

    async function excluir(imp) {
        const ok = await confirmDel({ title: 'Excluir Impressora', message: `Excluir a impressora "${imp.nome}"?`, confirmText: 'Excluir', variant: 'danger' });
        if (!ok) return;
        router.delete(route('impressao.impressoras.destroy', imp.id));
    }

    async function testar(imp) {
        setTestando(p => ({ ...p, [imp.id]: true }));
        setResultadoTeste(p => ({ ...p, [imp.id]: null }));
        try {
            const resp = await fetch(route('impressao.impressoras.testar', imp.id), {
                method: 'POST',
                headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content },
            });
            const data = await resp.json();
            setResultadoTeste(p => ({ ...p, [imp.id]: data }));
        } catch {
            setResultadoTeste(p => ({ ...p, [imp.id]: { sucesso: false, erro: 'Erro de comunicação.' } }));
        } finally {
            setTestando(p => ({ ...p, [imp.id]: false }));
        }
    }

    function associarSetor(setorId, impressoraId) {
        setSalvandoSetor(p => ({ ...p, [setorId]: true }));
        router.post(route('impressao.setor.associar', setorId), { impressora_id: impressoraId || null }, {
            onFinish: () => setSalvandoSetor(p => ({ ...p, [setorId]: false })),
        });
    }

    const impressorasSetor = impressoras.filter(i => i.tipo === 'setor');
    const impressorasPdv   = impressoras.filter(i => i.tipo === 'pdv');

    return (
        <DashboardLayout>
            <Head title="Impressoras" />

            <div className="p-6 max-w-5xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-orange-100 p-2 rounded-xl">
                            <Printer className="w-6 h-6 text-orange-600" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Impressoras</h1>
                            <p className="text-sm text-gray-500">{impressoras.length} impressora(s) cadastrada(s)</p>
                        </div>
                    </div>
                    <button
                        onClick={abrirNova}
                        className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors font-medium"
                    >
                        <Plus className="w-4 h-4" /> Nova Impressora
                    </button>
                </div>

                {flash?.success && (
                    <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
                        ✅ {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
                        ❌ {flash.error}
                    </div>
                )}

                {/* Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800 space-y-1">
                    <p className="font-semibold">ℹ️ Como configurar</p>
                    <p>1. Cadastre cada impressora com seu IP fixo de rede (porta padrão: <strong>9100</strong>)</p>
                    <p>2. Escolha o tipo: <strong>PDV</strong> para conferências/conta, ou <strong>Setor</strong> para comandas automáticas</p>
                    <p>3. Na seção abaixo, associe cada setor à impressora correta</p>
                    <p>4. Use o botão <strong>"Testar"</strong> para confirmar a conexão</p>
                </div>

                {/* Lista de impressoras */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
                        <Printer className="w-4 h-4 text-gray-500" />
                        <h2 className="font-semibold text-gray-700">Impressoras Cadastradas</h2>
                    </div>

                    {impressoras.length === 0 ? (
                        <div className="py-16 text-center text-gray-400">
                            <Printer className="w-12 h-12 mx-auto mb-3 opacity-30" />
                            <p className="font-medium">Nenhuma impressora cadastrada</p>
                            <p className="text-sm">Clique em "Nova Impressora" para começar</p>
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Nome</th>
                                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">IP : Porta</th>
                                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Tipo</th>
                                    <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {impressoras.map(imp => (
                                    <tr key={imp.id} className={`hover:bg-gray-50 transition-colors ${!imp.ativa ? 'opacity-60' : ''}`}>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full ${imp.ativa ? 'bg-green-400' : 'bg-gray-300'}`} />
                                                <span className="font-medium text-gray-800">{imp.nome}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-mono text-sm text-gray-600">
                                            {imp.ip}:{imp.porta}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${imp.tipo === 'pdv' ? 'bg-orange-100 text-orange-700' : 'bg-purple-100 text-purple-700'}`}>
                                                {imp.tipo === 'pdv' ? '🏪 PDV' : '🍳 Setor'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {resultadoTeste[imp.id] ? (
                                                <span className={`text-xs font-medium ${resultadoTeste[imp.id].sucesso ? 'text-green-600' : 'text-red-600'}`}>
                                                    {resultadoTeste[imp.id].sucesso ? '✅ OK' : '❌ Falhou'}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-gray-400">—</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => testar(imp)}
                                                    disabled={testando[imp.id]}
                                                    className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors text-xs font-medium flex items-center gap-1"
                                                    title="Testar conexão"
                                                >
                                                    {testando[imp.id] ? <Wifi className="w-4 h-4 animate-pulse" /> : <Wifi className="w-4 h-4" />}
                                                </button>
                                                <button
                                                    onClick={() => abrirEditar(imp)}
                                                    className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"
                                                    title="Editar"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => excluir(imp)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Excluir"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Associação Setor → Impressora */}
                {setores.length > 0 && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
                            <ChevronDown className="w-4 h-4 text-gray-500" />
                            <h2 className="font-semibold text-gray-700">Associar Setores às Impressoras</h2>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {setores.map(setor => (
                                <div key={setor.id} className="px-6 py-4 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <span
                                            className="px-3 py-1 rounded-full text-white text-sm font-bold"
                                            style={{ backgroundColor: setor.cor || '#6B7280' }}
                                        >
                                            {setor.nome}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <select
                                            defaultValue={setor.impressora_id ?? ''}
                                            onChange={e => associarSetor(setor.id, e.target.value)}
                                            disabled={salvandoSetor[setor.id]}
                                            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 min-w-[220px]"
                                        >
                                            <option value="">— Sem impressora —</option>
                                            {impressorasSetor.map(imp => (
                                                <option key={imp.id} value={imp.id}>
                                                    {imp.nome} ({imp.ip})
                                                </option>
                                            ))}
                                        </select>
                                        {salvandoSetor[setor.id] && (
                                            <span className="text-xs text-orange-500 animate-pulse">Salvando...</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {impressorasSetor.length === 0 && (
                            <div className="px-6 pb-4 text-sm text-amber-700 bg-amber-50 mx-4 mb-4 rounded-lg p-3">
                                ⚠️ Cadastre pelo menos uma impressora do tipo <strong>Setor</strong> para poder associar aos setores.
                            </div>
                        )}
                    </div>
                )}

                {/* Impressoras PDV (informativo) */}
                {impressorasPdv.length > 0 && (
                    <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                        <p className="text-sm font-semibold text-orange-800 mb-2">🏪 Impressoras do PDV configuradas:</p>
                        <div className="space-y-1">
                            {impressorasPdv.map(imp => (
                                <p key={imp.id} className="text-sm text-orange-700">
                                    • <strong>{imp.nome}</strong> — {imp.ip}:{imp.porta}
                                    {!imp.ativa && <span className="text-gray-400 ml-2">(inativa)</span>}
                                </p>
                            ))}
                        </div>
                        <p className="text-xs text-orange-600 mt-2">
                            Usadas automaticamente ao clicar em "Conferência" ou "Conta" no PDV.
                        </p>
                    </div>
                )}
            </div>

            {/* ── Modal Cadastro/Edição ────────────────────────────────────────── */}
            {modal.open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-white flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold">
                                    {modal.edit ? 'Editar Impressora' : 'Nova Impressora'}
                                </h3>
                                <p className="text-orange-100 text-sm">Configure IP e tipo de impressão</p>
                            </div>
                            <button onClick={fecharModal} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={salvar} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nome da Impressora <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={form.nome}
                                    onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                                    placeholder="Ex: Impressora Bar, PDV Caixa"
                                    required
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        IP da Impressora <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={form.ip}
                                        onChange={e => setForm(f => ({ ...f, ip: e.target.value }))}
                                        placeholder="192.168.1.101"
                                        required
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 font-mono text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Porta TCP</label>
                                    <input
                                        type="number"
                                        value={form.porta}
                                        onChange={e => setForm(f => ({ ...f, porta: parseInt(e.target.value) }))}
                                        min="1" max="65535"
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {TIPOS.map(t => (
                                        <button
                                            key={t.value}
                                            type="button"
                                            onClick={() => setForm(f => ({ ...f, tipo: t.value }))}
                                            className={`p-3 rounded-lg border-2 text-sm font-medium transition-all text-left ${
                                                form.tipo === t.value
                                                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                                                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                                            }`}
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    {form.tipo === 'pdv'
                                        ? 'Será usada para conferências e fechamento de conta'
                                        : 'Será associada a um setor para impressão automática de comandas'}
                                </p>
                            </div>

                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.ativa}
                                    onChange={e => setForm(f => ({ ...f, ativa: e.target.checked }))}
                                    className="w-4 h-4 text-orange-500"
                                />
                                <span className="text-sm text-gray-700">Impressora ativa</span>
                            </label>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={fecharModal}
                                    className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
                                >
                                    {modal.edit ? 'Salvar Alterações' : 'Cadastrar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}