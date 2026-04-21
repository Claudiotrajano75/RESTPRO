import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { 
    DollarSign, TrendingUp, TrendingDown, Plus, Minus, 
    Lock, Unlock, History, X, AlertCircle, CheckCircle, Wallet,
    ArrowDownCircle, ArrowUpCircle, Percent, Trash2
} from 'lucide-react';

export default function CaixaIndex({ historico }) {
    const { props } = usePage();
    const [showAbrirModal, setShowAbrirModal] = useState(false);
    const [showFecharModal, setShowFecharModal] = useState(false);
    const [showMovimentoModal, setShowMovimentoModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [saldoInicial, setSaldoInicial] = useState('');
    const [observacaoAbertura, setObservacaoAbertura] = useState('');
    const [saldoContado, setSaldoContado] = useState('');
    const [observacaoFechamento, setObservacaoFechamento] = useState('');
    const [tipoMovimento, setTipoMovimento] = useState('sangria');
    const [valorMovimento, setValorMovimento] = useState('');
    const [subtipoMovimento, setSubtipoMovimento] = useState('dinheiro');
    const [motivoMovimento, setMotivoMovimento] = useState('');
const [caixaAtual, setCaixaAtual] = useState(null);
    const [movimentos, setMovimentos] = useState([]);
    const [loadingCaixa, setLoadingCaixa] = useState(true);
    const [pollingInterval, setPollingInterval] = useState(null);

    const fetchCaixa = async () => {
        try {
            const resp = await fetch('/caixa/atual');
            const data = await resp.json();
            
            if (data.caixa) {
                setCaixaAtual(data.caixa);
                setMovimentos(data.movimentos || []);
            } else {
                setCaixaAtual(null);
                setMovimentos([]);
            }
        } catch (e) {
            console.error('Erro ao buscar caixa:', e);
        } finally {
            setLoadingCaixa(false);
        }
    };

    // Buscar dados uma vez ao carregar
    useEffect(() => {
        fetchCaixa();
    }, []);

    // Configurar polling quando caixa abrir
    useEffect(() => {
        if (caixaAtual?.status === 'aberto') {
            if (!pollingInterval) {
                const interval = setInterval(fetchCaixa, 30000);
                setPollingInterval(interval);
            }
        } else {
            if (pollingInterval) {
                clearInterval(pollingInterval);
                setPollingInterval(null);
            }
        }
        return () => {
            if (pollingInterval) clearInterval(pollingInterval);
        };
    }, [caixaAtual?.status]);

    const handleAbrir = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const resp = await fetch('/caixa/abrir', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content },
                body: JSON.stringify({ saldo_inicial: parseFloat(saldoInicial), observacao: observacaoAbertura }),
            });
            const data = await resp.json();
            if (data.sucesso) {
                setCaixaAtual(data.caixa);
                setShowAbrirModal(false);
                setSaldoInicial('');
                setObservacaoAbertura('');
            } else {
                alert(data.mensagem || 'Erro ao abrir caixa');
            }
        } catch (e) {
            alert('Erro ao abrir caixa');
        }
        setLoading(false);
    };

    const handleFechar = async (e) => {
        e.preventDefault();
        if (!caixaAtual) return;
        setLoading(true);
        try {
            const saldoEsperado = calcularSaldoEsperado();
            const resp = await fetch('/caixa/fechar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content },
                body: JSON.stringify({ saldo_contado: parseFloat(saldoContado), observacao: observacaoFechamento }),
            });
            const data = await resp.json();
            if (data.sucesso) {
                setCaixaAtual(null);
                setMovimentos([]);
                setShowFecharModal(false);
                setSaldoContado('');
                setObservacaoFechamento('');
                router.reload();
            } else {
                alert(data.mensagem || 'Erro ao fechar caixa');
            }
        } catch (e) {
            alert('Erro ao fechar caixa');
        }
        setLoading(false);
    };

    const handleMovimento = async (e) => {
        e.preventDefault();
        if (!caixaAtual) return;
        setLoading(true);
        try {
            const resp = await fetch('/caixa/movimento', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content },
                body: JSON.stringify({ tipo: tipoMovimento, valor: parseFloat(valorMovimento), subtipo: subtipoMovimento, motivo: motivoMovimento }),
            });
            const data = await resp.json();
            if (data.sucesso) {
                setCaixaAtual(data.caixa);
                setMovimentos([data.caixa.movimentos?.[0] || {}, ...movimentos]);
                setShowMovimentoModal(false);
                resetMovimentoForm();
            } else {
                alert(data.mensagem || 'Erro ao registrar movimento');
            }
        } catch (e) {
            alert('Erro ao registrar movimento');
        }
        setLoading(false);
    };

    const resetMovimentoForm = () => {
        setTipoMovimento('sangria');
        setValorMovimento('');
        setSubtipoMovimento('dinheiro');
        setMotivoMovimento('');
    };

    const calcularSaldoEsperado = () => {
        if (!caixaAtual) return 0;
        return (parseFloat(caixaAtual.saldo_inicial) || 0) 
            + (parseFloat(caixaAtual.vendas_dinheiro) || 0) 
            + (parseFloat(caixaAtual.vendas_pix) || 0) 
            + (parseFloat(caixaAtual.vendas_voucher) || 0)
            + (parseFloat(caixaAtual.suprimentos) || 0)
            - (parseFloat(caixaAtual.sangrias) || 0)
            - (parseFloat(caixaAtual.descontos) || 0)
            - (parseFloat(caixaAtual.cancelamentos) || 0)
            - (parseFloat(caixaAtual.retiradas) || 0);
    };

    const formatMoney = (val) => {
        const v = parseFloat(val) || 0;
        return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    };

    const isCaixaAberto = caixaAtual?.status === 'aberto';

    return (
        <DashboardLayout user={props.auth?.user}>
            <Head title="Caixa" />
            
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Controle de Caixa</h2>
                {loadingCaixa && <span className="text-gray-400 text-sm">Carregando...</span>}
                {!loadingCaixa && (
                    <div className={`px-4 py-2 rounded-lg font-medium ${isCaixaAberto ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {isCaixaAberto ? (
                            <span className="flex items-center gap-2"><Unlock className="w-4 h-4" /> Caixa Aberto</span>
                        ) : (
                            <span className="flex items-center gap-2"><Lock className="w-4 h-4" /> Caixa Fechado</span>
                        )}
                    </div>
                )}
            </div>

            {loadingCaixa ? (
                <div className="flex items-center justify-center py-12">
                    <div className="text-gray-400">Carregando...</div>
                </div>
            ) : !isCaixaAberto ? (
                <div className="bg-white rounded-xl border p-8 text-center">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Wallet className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Caixa Fechado</h3>
                    <p className="text-gray-500 mb-6">Abra o caixa para começar o expediente</p>
                    <button
                        onClick={() => setShowAbrirModal(true)}
                        className="bg-gray-800 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700 flex items-center gap-2 mx-auto"
                    >
                        <Plus className="w-5 h-5" />
                        Abrir Caixa
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-xl border p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Resumo do Dia</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <p className="text-xs text-gray-500 mb-1">Saldo Inicial</p>
                                    <p className="text-xl font-bold text-gray-800">{formatMoney(caixaAtual?.saldo_inicial || 0)}</p>
                                </div>
                                <div className="bg-green-50 rounded-lg p-4">
                                    <p className="text-xs text-green-600 mb-1">Entradas</p>
                                    <p className="text-xl font-bold text-green-600" data-testid="entradas">{formatMoney((parseFloat(caixaAtual?.vendas_dinheiro) || 0) + (parseFloat(caixaAtual?.vendas_pix) || 0) + (parseFloat(caixaAtual?.vendas_voucher) || 0) + (parseFloat(caixaAtual?.suprimentos) || 0))}</p>
                                </div>
                                <div className="bg-red-50 rounded-lg p-4">
                                    <p className="text-xs text-red-600 mb-1">Saídas</p>
                                    <p className="text-xl font-bold text-red-600">{formatMoney((caixaAtual?.sangrias || 0) + (caixaAtual?.descontos || 0) + (caixaAtual?.cancelamentos || 0) + (caixaAtual?.retiradas || 0))}</p>
                                </div>
                                <div className="bg-blue-50 rounded-lg p-4">
                                    <p className="text-xs text-blue-600 mb-1">Saldo Esperado</p>
                                    <p className="text-xl font-bold text-blue-600">{formatMoney(calcularSaldoEsperado())}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl border p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Vendas por Forma de Pagamento</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                                    <div className="flex items-center gap-2 mb-2">
                                        <DollarSign className="w-4 h-4 text-green-600" />
                                        <span className="text-xs text-green-600 font-medium">Dinheiro</span>
                                    </div>
                                    <p className="text-lg font-bold text-green-700">{formatMoney(caixaAtual?.vendas_dinheiro || 0)}</p>
                                </div>
                                <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xs text-purple-600 font-medium">Pix</span>
                                    </div>
                                    <p className="text-lg font-bold text-purple-700">{formatMoney(caixaAtual?.vendas_pix || 0)}</p>
                                </div>
                                <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xs text-blue-600 font-medium">Cartão</span>
                                    </div>
                                    <p className="text-lg font-bold text-blue-700">{formatMoney(caixaAtual?.vendas_cartao || 0)}</p>
                                </div>
                                <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xs text-orange-600 font-medium">Voucher</span>
                                    </div>
                                    <p className="text-lg font-bold text-orange-700">{formatMoney(caixaAtual?.vendas_voucher || 0)}</p>
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t">
                                <div className="flex justify-between items-center">
                                    <span className="font-medium text-gray-700">Total Vendas</span>
                                    <span className="text-2xl font-bold text-gray-800">{formatMoney((parseFloat(caixaAtual?.vendas_dinheiro) || 0) + (parseFloat(caixaAtual?.vendas_pix) || 0) + (parseFloat(caixaAtual?.vendas_cartao) || 0) + (parseFloat(caixaAtual?.vendas_voucher) || 0))}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl border p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Movimentos</h3>
                            {movimentos.length === 0 ? (
                                <p className="text-gray-400 text-center py-4">Nenhum movimento registrado</p>
                            ) : (
                                <div className="space-y-2 max-h-64 overflow-y-auto">
                                    {movimentos.map((m) => (
                                        <div key={m.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${['sangria', 'desconto', 'cancelamento', 'retirada', 'estorno'].includes(m.tipo) ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                                                    {['sangria', 'desconto', 'cancelamento', 'retirada', 'estorno'].includes(m.tipo) ? <ArrowDownCircle className="w-4 h-4" /> : <ArrowUpCircle className="w-4 h-4" />}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-800 capitalize">{m.tipo === 'venda' ? `Venda (${m.subtipo})` : m.tipo}</p>
                                                    <p className="text-xs text-gray-500">{m.motivo || '-'} • {new Date(m.created_at).toLocaleTimeString('pt-BR')}</p>
                                                </div>
                                            </div>
                                            <span className={`font-medium ${['sangria', 'desconto', 'cancelamento', 'retirada', 'estorno'].includes(m.tipo) ? 'text-red-600' : 'text-green-600'}`}>
                                                {['sangria', 'desconto', 'cancelamento', 'retirada', 'estorno'].includes(m.tipo) ? '-' : '+'}{formatMoney(m.valor)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-white rounded-xl border p-6">
                            <div className="text-center mb-4">
                                <p className="text-sm text-gray-500">Saldo Esperado</p>
                                <p className="text-3xl font-bold text-gray-800">{formatMoney(calcularSaldoEsperado())}</p>
                            </div>
                            <div className="space-y-2">
                                <button
                                    onClick={() => setShowMovimentoModal(true)}
                                    className="w-full bg-gray-800 text-white py-3 rounded-lg font-medium hover:bg-gray-700 flex items-center justify-center gap-2"
                                >
                                    <Plus className="w-5 h-5" />
                                    Novo Movimento
                                </button>
                                <button
                                    onClick={() => { setSaldoContado(calcularSaldoEsperado().toFixed(2)); setShowFecharModal(true); }}
                                    className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 flex items-center justify-center gap-2"
                                >
                                    <Lock className="w-5 h-5" />
                                    Fechar Caixa
                                </button>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl border p-6">
                            <h4 className="font-medium text-gray-800 mb-3">Movimentos Rápidos</h4>
                            <div className="grid grid-cols-2 gap-2">
                                <button onClick={() => { setTipoMovimento('sangria'); setShowMovimentoModal(true); }} className="p-3 bg-red-50 text-red-700 rounded-lg text-sm font-medium hover:bg-red-100">
                                    Sangria
                                </button>
                                <button onClick={() => { setTipoMovimento('suprimento'); setShowMovimentoModal(true); }} className="p-3 bg-green-50 text-green-700 rounded-lg text-sm font-medium hover:bg-green-100">
                                    Suprimento
                                </button>
                                <button onClick={() => { setTipoMovimento('desconto'); setShowMovimentoModal(true); }} className="p-3 bg-orange-50 text-orange-700 rounded-lg text-sm font-medium hover:bg-orange-100">
                                    Desconto
                                </button>
                                <button onClick={() => { setTipoMovimento('retirada'); setShowMovimentoModal(true); }} className="p-3 bg-purple-50 text-purple-700 rounded-lg text-sm font-medium hover:bg-purple-100">
                                    Retirada
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {historico?.length > 0 && !isCaixaAberto && (
                <div className="mt-8">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Últimos Fechamentos</h3>
                    <div className="bg-white rounded-xl border overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Data</th>
                                    <th className="text-right px-4 py-3 font-medium text-gray-500">Saldo Inicial</th>
                                    <th className="text-right px-4 py-3 font-medium text-gray-500">Vendas</th>
                                    <th className="text-right px-4 py-3 font-medium text-gray-500">Saldo Final</th>
                                    <th className="text-center px-4 py-3 font-medium text-gray-500">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {historico.slice(0, 5).map((c) => (
                                    <tr key={c.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">{new Date(c.data).toLocaleDateString('pt-BR')}</td>
                                        <td className="px-4 py-3 text-right">{formatMoney(c.saldo_inicial)}</td>
                                        <td className="px-4 py-3 text-right">{formatMoney((c.vendas_dinheiro || 0) + (c.vendas_pix || 0) + (c.vendas_cartao || 0) + (c.vendas_voucher || 0))}</td>
                                        <td className="px-4 py-3 text-right font-medium">{formatMoney(c.saldo_final)}</td>
                                        <td className="px-4 py-3 text-center">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${c.status === 'fechado' ? 'bg-gray-100 text-gray-600' : 'bg-green-100 text-green-600'}`}>
                                                {c.status === 'fechado' ? 'Fechado' : 'Aberto'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {showAbrirModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">Abrir Caixa</h3>
                            <button onClick={() => setShowAbrirModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                        </div>
                        <form onSubmit={handleAbrir}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Fundo de Troco Inicial (R$)</label>
                                <input type="number" step="0.01" value={saldoInicial} onChange={(e) => setSaldoInicial(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="0,00" required />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Observação (opcional)</label>
                                <textarea value={observacaoAbertura} onChange={(e) => setObservacaoAbertura(e.target.value)} className="w-full px-3 py-2 border rounded-lg" rows={2} placeholder="Alguma observação..." />
                            </div>
                            <button type="submit" disabled={loading} className="w-full bg-gray-800 text-white py-3 rounded-lg font-medium hover:bg-gray-700 disabled:opacity-50">
                                {loading ? 'Abrindo...' : 'Confirmar Abertura'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {showFecharModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">Fechar Caixa</h3>
                            <button onClick={() => setShowFecharModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="bg-blue-50 p-4 rounded-lg mb-4">
                            <p className="text-sm text-blue-700">Saldo Esperado: <span className="font-bold">{formatMoney(calcularSaldoEsperado())}</span></p>
                        </div>
                        <form onSubmit={handleFechar}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Dinheiro Contado (R$)</label>
                                <input type="number" step="0.01" value={saldoContado} onChange={(e) => setSaldoContado(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="0,00" required />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Observação (opcional)</label>
                                <textarea value={observacaoFechamento} onChange={(e) => setObservacaoFechamento(e.target.value)} className="w-full px-3 py-2 border rounded-lg" rows={2} placeholder="Alguma observação..." />
                            </div>
                            {parseFloat(saldoContado) !== calcularSaldoEsperado() && saldoContado && (
                                <div className={`p-3 rounded-lg mb-4 ${parseFloat(saldoContado) > calcularSaldoEsperado() ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                    <p className="text-sm">Diferença: {formatMoney(parseFloat(saldoContado) - calcularSaldoEsperado())}</p>
                                </div>
                            )}
                            <button type="submit" disabled={loading} className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50">
                                {loading ? 'Fechando...' : 'Confirmar Fechamento'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {showMovimentoModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">Novo Movimento</h3>
                            <button onClick={() => setShowMovimentoModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                        </div>
                        <form onSubmit={handleMovimento}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                                <select value={tipoMovimento} onChange={(e) => setTipoMovimento(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                                    <option value="suprimento">Suprimento (entrada)</option>
                                    <option value="sangria">Sangria (saída)</option>
                                    <option value="desconto">Desconto</option>
                                    <option value="retirada">Retirada/Despesa</option>
                                    <option value="cancelamento">Cancelamento</option>
                                </select>
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$)</label>
                                <input type="number" step="0.01" value={valorMovimento} onChange={(e) => setValorMovimento(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="0,00" required />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Motivo</label>
                                <input type="text" value={motivoMovimento} onChange={(e) => setMotivoMovimento(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="Ex: Reposição de troco" />
                            </div>
                            <button type="submit" disabled={loading} className="w-full bg-gray-800 text-white py-3 rounded-lg font-medium hover:bg-gray-700 disabled:opacity-50">
                                {loading ? 'Salvando...' : 'Confirmar'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}