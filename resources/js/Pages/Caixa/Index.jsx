import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router, usePage, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { 
    DollarSign, TrendingUp, TrendingDown, Plus, Minus, 
    Lock, Unlock, History, X, AlertCircle, CheckCircle, Wallet,
    ArrowDownCircle, ArrowUpCircle, Percent, Trash2, Eye, Calendar,
    ChevronRight, ArrowRight, Clock, Printer
} from 'lucide-react';
import { SkeletonStatsGrid, SkeletonTable, Skeleton } from '@/Components/Skeleton';

export default function CaixaIndex() {
    const { auth, historico = [], empresa } = usePage().props;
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

    useEffect(() => {
        fetchCaixa();
    }, []);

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
                headers: { 
                    'Content-Type': 'application/json', 
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content 
                },
                body: JSON.stringify({ saldo_inicial: parseFloat(saldoInicial), observacao: observacaoAbertura }),
            });
            const data = await resp.json();
            if (data.sucesso) {
                setCaixaAtual(data.caixa);
                setShowAbrirModal(false);
                setSaldoInicial('');
                setObservacaoAbertura('');
                router.reload();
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
            const resp = await fetch('/caixa/fechar', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json', 
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content 
                },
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
                headers: { 
                    'Content-Type': 'application/json', 
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content 
                },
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

    const handleImprimirParcial = () => {
        if (!caixaAtual) return;
        const printWindow = window.open('', '_blank');
        const empresaNome = empresa?.nome || 'RESTPRO';
        const totalVendas = (parseFloat(caixaAtual.vendas_dinheiro) || 0) + 
                            (parseFloat(caixaAtual.vendas_pix) || 0) + 
                            (parseFloat(caixaAtual.vendas_cartao) || 0) + 
                            (parseFloat(caixaAtual.vendas_voucher) || 0);
        
        const css = `
            @page { size: 80mm auto; margin: 0; }
            * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Courier New', Courier, monospace; }
            body { width: 80mm; padding: 5mm; background: #fff; color: #000; font-size: 13px; line-height: 1.3; }
            .center { text-align: center; }
            .bold { font-weight: bold; }
            .title { font-size: 16px; font-weight: bold; margin-bottom: 5px; }
            .divisor { border-top: 1px dashed #000; margin: 8px 0; }
            .linha { display: flex; justify-content: space-between; margin-bottom: 3px; }
            .subtitulo { font-weight: bold; margin: 10px 0 5px 0; text-transform: uppercase; font-size: 12px; border-bottom: 1px dotted #000; padding-bottom: 2px; }
        `;

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Extrato Parcial Caixa #${caixaAtual.id}</title>
                <style>${css}</style>
            </head>
            <body>
                <div class="center">
                    <div class="title">${empresaNome}</div>
                    <div class="bold">EXTRATO PARCIAL DE CAIXA #${caixaAtual.id}</div>
                    <div>CAIXA ABERTO (EM ANDAMENTO)</div>
                </div>
                
                <div class="divisor"></div>
                
                <div class="subtitulo">Abertura</div>
                <div class="linha"><span>Data:</span> <span>${new Date(caixaAtual.created_at).toLocaleString('pt-BR')}</span></div>
                <div class="linha"><span>Operador:</span> <span>${caixaAtual.usuario?.name || auth.user?.name}</span></div>
                
                <div class="divisor"></div>
                <div class="subtitulo">Movimentações</div>
                
                <div class="linha"><span>Saldo Inicial:</span> <span>${formatMoney(caixaAtual.saldo_inicial)}</span></div>
                <div class="linha"><span>Suprimentos (+):</span> <span>${formatMoney(caixaAtual.suprimentos || 0)}</span></div>
                <div class="linha"><span>Sangrias (-):</span> <span style="color:red">${formatMoney(caixaAtual.sangrias || 0)}</span></div>
                
                <div class="divisor"></div>
                <div class="subtitulo">Vendas por Modalidade</div>
                
                <div class="linha"><span>Dinheiro:</span> <span>${formatMoney(caixaAtual.vendas_dinheiro)}</span></div>
                <div class="linha"><span>PIX:</span> <span>${formatMoney(caixaAtual.vendas_pix)}</span></div>
                <div class="linha"><span>Cartão:</span> <span>${formatMoney(caixaAtual.vendas_cartao)}</span></div>
                <div class="linha"><span>Outros:</span> <span>${formatMoney(caixaAtual.vendas_voucher)}</span></div>
                
                <div class="divisor"></div>
                
                <div class="linha bold"><span>TOTAL VENDAS:</span> <span>${formatMoney(totalVendas)}</span></div>
                <div class="linha bold" style="font-size: 15px; margin-top: 5px; border-top: 1px dashed #000; padding-top: 5px;">
                    <span>SALDO ESPERADO:</span> <span>${formatMoney(calcularSaldoEsperado())}</span>
                </div>
                
                <div class="divisor"></div>
                <div class="center" style="font-size: 10px; margin-top: 15px; padding-bottom: 10mm;">
                    Impresso em: ${new Date().toLocaleString('pt-BR')}<br>
                    RestPro - Sistema de Gestão
                </div>
            </body>
            </html>
        `;
        
        printWindow.document.write(html);
        printWindow.document.close();
        setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
    };

    const isCaixaAberto = caixaAtual && caixaAtual.status === 'aberto';

    return (
        <DashboardLayout user={auth?.user}>
            <Head title="Controle de Caixa" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h2 className="text-3xl font-black text-gray-900 tracking-tight">Fluxo de Caixa</h2>
                    <p className="text-gray-500 font-medium">Gerencie entradas, saídas e fechamentos diários.</p>
                </div>
                
                <div className="flex items-center gap-3">
                    <Link
                        href={route('caixa.historico')}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-colors shadow-sm"
                    >
                        <History className="w-5 h-5" />
                        Histórico de Caixas
                    </Link>

                    {!isCaixaAberto && !loadingCaixa && (
                        <button
                            onClick={() => setShowAbrirModal(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all flex items-center gap-2 active:scale-95"
                        >
                            <Unlock className="w-5 h-5" />
                            Abrir Novo Caixa
                        </button>
                    )}
                    
                    {isCaixaAberto && (
                        <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-xl font-bold animate-pulse">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            Caixa Ativo
                        </div>
                    )}
                </div>
            </div>

            {loadingCaixa ? (
                <div className="space-y-8 animate-pulse">
                    <SkeletonStatsGrid count={4} />
                    <div className="bg-white rounded-3xl border border-gray-100 p-6">
                        <Skeleton className="h-6 w-48 mb-6" />
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <div key={i} className="text-center">
                                    <Skeleton className="h-3 w-16 mx-auto mb-2" />
                                    <Skeleton className="h-8 w-28 mx-auto" />
                                </div>
                            ))}
                        </div>
                    </div>
                    <SkeletonTable rows={4} columns={4} />
                </div>
            ) : isCaixaAberto ? (
                /* VIEW: CAIXA ABERTO */
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Coluna Esquerda - Resumos e Movimentos */}
                    <div className="lg:col-span-8 space-y-8">
                        {/* Cards de Resumo */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Abertura</p>
                                <p className="text-xl font-black text-gray-900">{formatMoney(caixaAtual.saldo_inicial)}</p>
                            </div>
                            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                                <p className="text-xs font-bold text-green-500 uppercase tracking-wider mb-1">Entradas</p>
                                <p className="text-xl font-black text-green-600">{formatMoney((parseFloat(caixaAtual.vendas_dinheiro) || 0) + (parseFloat(caixaAtual.vendas_pix) || 0) + (parseFloat(caixaAtual.vendas_voucher) || 0) + (parseFloat(caixaAtual.suprimentos) || 0))}</p>
                            </div>
                            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                                <p className="text-xs font-bold text-red-400 uppercase tracking-wider mb-1">Saídas</p>
                                <p className="text-xl font-black text-red-500">{formatMoney((caixaAtual.sangrias || 0) + (caixaAtual.descontos || 0) + (caixaAtual.cancelamentos || 0) + (caixaAtual.retiradas || 0))}</p>
                            </div>
                            <div className="bg-indigo-50 p-5 rounded-2xl shadow-sm border border-indigo-100">
                                <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">Esperado</p>
                                <p className="text-xl font-black text-indigo-700">{formatMoney(calcularSaldoEsperado())}</p>
                            </div>
                        </div>

                        {/* Vendas por Modalidade */}
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                    <DollarSign className="w-5 h-5 text-indigo-500" />
                                    Vendas por Modalidade
                                </h3>
                                <span className="text-xs font-bold text-gray-400 uppercase">Tempo Real</span>
                            </div>
                            <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
                                <div className="text-center">
                                    <p className="text-xs font-bold text-gray-400 mb-1">Dinheiro</p>
                                    <p className="text-lg font-black text-gray-900">{formatMoney(caixaAtual.vendas_dinheiro)}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xs font-bold text-gray-400 mb-1">PIX</p>
                                    <p className="text-lg font-black text-gray-900">{formatMoney(caixaAtual.vendas_pix)}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xs font-bold text-gray-400 mb-1">Cartão</p>
                                    <p className="text-lg font-black text-gray-900">{formatMoney(caixaAtual.vendas_cartao)}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xs font-bold text-gray-400 mb-1">Voucher</p>
                                    <p className="text-lg font-black text-gray-900">{formatMoney(caixaAtual.vendas_voucher)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Últimos Movimentos */}
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-50 flex justify-between items-center">
                                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                    <History className="w-5 h-5 text-indigo-500" />
                                    Últimos Movimentos
                                </h3>
                            </div>
                            <div className="max-h-[300px] overflow-y-auto">
                                {movimentos.length === 0 ? (
                                    <div className="py-12 text-center">
                                        <History className="w-12 h-12 text-gray-100 mx-auto mb-2" />
                                        <p className="text-gray-400">Nenhum movimento registrado hoje.</p>
                                    </div>
                                ) : (
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-50/50 text-gray-400 text-[10px] uppercase font-black sticky top-0">
                                            <tr>
                                                <th className="px-6 py-3 text-left">Horário</th>
                                                <th className="px-6 py-3 text-left">Tipo</th>
                                                <th className="px-6 py-3 text-left">Motivo</th>
                                                <th className="px-6 py-3 text-right">Valor</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {movimentos.map((m) => (
                                                <tr key={m.id} className="hover:bg-gray-50/80 transition-colors">
                                                    <td className="px-6 py-4 text-gray-500 font-medium">{new Date(m.created_at).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${
                                                            ['sangria', 'retirada', 'desconto'].includes(m.tipo) ? 'bg-red-50 text-red-600' : 
                                                            m.tipo === 'venda' ? 'bg-indigo-50 text-indigo-600' : 'bg-green-50 text-green-600'
                                                        }`}>
                                                            {m.tipo === 'venda' ? `Venda ${m.subtipo}` : m.tipo}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600 truncate max-w-[200px]">{m.motivo || '-'}</td>
                                                    <td className={`px-6 py-4 text-right font-black ${
                                                        ['sangria', 'retirada', 'desconto', 'cancelamento'].includes(m.tipo) ? 'text-red-500' : 'text-green-600'
                                                    }`}>
                                                        {['sangria', 'retirada', 'desconto', 'cancelamento'].includes(m.tipo) ? '-' : '+'}{formatMoney(m.valor)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Coluna Direita - Ações */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-gray-900 text-white rounded-3xl p-8 shadow-xl shadow-gray-200">
                            <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest mb-2">Saldo em Caixa</p>
                            <h4 className="text-4xl font-black mb-8">{formatMoney(calcularSaldoEsperado())}</h4>
                            
                            <div className="space-y-3">
                                <button
                                    onClick={() => setShowMovimentoModal(true)}
                                    className="w-full bg-white/10 hover:bg-white/20 text-white py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 border border-white/10"
                                >
                                    <Plus className="w-5 h-5" />
                                    Lançar Movimento
                                </button>
                                <button
                                    onClick={() => { setSaldoContado(calcularSaldoEsperado().toFixed(2)); setShowFecharModal(true); }}
                                    className="w-full bg-indigo-500 hover:bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-indigo-900/20 transition-all flex items-center justify-center gap-2"
                                >
                                    <Lock className="w-5 h-5" />
                                    Encerrar Expediente
                                </button>
                                <button
                                    onClick={handleImprimirParcial}
                                    className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white py-3 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 border border-gray-700"
                                >
                                    <Printer className="w-5 h-5" />
                                    Imprimir Parcial
                                </button>
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-gray-100">
                            <h4 className="font-black text-gray-900 uppercase text-xs mb-4 tracking-wider">Atalhos de Operação</h4>
                            <div className="grid grid-cols-2 gap-3">
                                <button 
                                    onClick={() => { setTipoMovimento('sangria'); setShowMovimentoModal(true); }}
                                    className="flex flex-col items-center gap-2 p-4 bg-red-50 rounded-2xl text-red-700 hover:bg-red-100 transition-colors"
                                >
                                    <TrendingDown className="w-6 h-6" />
                                    <span className="text-xs font-bold">Sangria</span>
                                </button>
                                <button 
                                    onClick={() => { setTipoMovimento('suprimento'); setShowMovimentoModal(true); }}
                                    className="flex flex-col items-center gap-2 p-4 bg-green-50 rounded-2xl text-green-700 hover:bg-green-100 transition-colors"
                                >
                                    <TrendingUp className="w-6 h-6" />
                                    <span className="text-xs font-bold">Suprimento</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                /* VIEW: CAIXA FECHADO - DASHBOARD DE HISTÓRICO */
                <div className="space-y-8">
                    {/* Banner de Boas Vindas / Status */}
                    <div className="bg-white p-10 rounded-3xl border border-gray-200 text-center shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Wallet className="w-10 h-10 text-gray-300" />
                        </div>
                        <h3 className="text-3xl font-black text-gray-900 mb-3">Expediente Encerrado</h3>
                        <p className="text-gray-500 max-w-md mx-auto mb-8 font-medium">
                            O caixa está atualmente fechado. Revise o histórico de fechamentos abaixo ou abra um novo período para começar as vendas.
                        </p>
                        <button
                            onClick={() => setShowAbrirModal(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-indigo-200 transition-all active:scale-95 inline-flex items-center gap-2"
                        >
                            <Plus className="w-6 h-6" />
                            Começar Agora
                        </button>
                    </div>

                    {/* Histórico Completo */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                                <History className="w-6 h-6 text-indigo-600" />
                                Histórico de Fechamentos
                            </h3>
                            <Link href={route('caixa.historico')} className="text-indigo-600 font-bold text-sm hover:underline flex items-center gap-1">
                                Ver tudo <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                        
                        <div className="overflow-x-auto">
                            {historico?.length > 0 ? (
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-gray-50/50 text-gray-400 text-[10px] uppercase font-black">
                                            <th className="px-8 py-4 text-left">Data do Caixa</th>
                                            <th className="px-8 py-4 text-left">Fechado Por</th>
                                            <th className="px-8 py-4 text-right">Saldo Inicial</th>
                                            <th className="px-8 py-4 text-right">Vendas Totais</th>
                                            <th className="px-8 py-4 text-right">Diferença</th>
                                            <th className="px-8 py-4 text-center">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {historico.map((c) => {
                                            const totalVendas = (parseFloat(c.vendas_dinheiro) || 0) + (parseFloat(c.vendas_pix) || 0) + (parseFloat(c.vendas_cartao) || 0) + (parseFloat(c.vendas_voucher) || 0);
                                            const dif = parseFloat(c.diferenca) || 0;
                                            
                                            return (
                                                <tr key={c.id} className="group hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-8 py-5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 bg-gray-100 rounded-xl flex flex-col items-center justify-center font-bold text-gray-600">
                                                                <span className="text-[10px] leading-none uppercase">{new Date(c.data).toLocaleDateString('pt-BR', {month: 'short'})}</span>
                                                                <span className="text-sm leading-none">{new Date(c.data).getDate()}</span>
                                                            </div>
                                                            <div>
                                                                <p className="font-black text-gray-900">{new Date(c.data).toLocaleDateString('pt-BR', {weekday: 'long'})}</p>
                                                                <p className="text-xs text-gray-400 flex items-center gap-1">
                                                                    <Clock className="w-3 h-3" /> 
                                                                    {new Date(c.fechamento_at).toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'})}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-5">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center text-[10px] font-bold text-indigo-600 uppercase">
                                                                {c.fechamento?.usuario?.name?.charAt(0) || c.usuario?.name?.charAt(0) || 'U'}
                                                            </div>
                                                            <span className="text-gray-700 font-medium">{c.fechamento?.usuario?.name || c.usuario?.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-5 text-right font-medium text-gray-600">{formatMoney(c.saldo_inicial)}</td>
                                                    <td className="px-8 py-5 text-right font-black text-gray-900">{formatMoney(totalVendas)}</td>
                                                    <td className="px-8 py-5 text-right">
                                                        <span className={`font-black ${dif === 0 ? 'text-gray-400' : dif > 0 ? 'text-green-600' : 'text-red-500'}`}>
                                                            {dif > 0 ? '+' : ''}{formatMoney(dif)}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-5 text-center">
                                                        <Link 
                                                            href={route('caixa.detalhes', c.id)}
                                                            className="inline-flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                            Detalhes
                                                        </Link>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="py-20 text-center">
                                    <History className="w-16 h-16 text-gray-100 mx-auto mb-4" />
                                    <p className="text-gray-400 font-medium">Nenhum histórico de caixa encontrado.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* MODAIS */}
            {showAbrirModal && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-black text-gray-900">Abertura de Caixa</h3>
                            <button onClick={() => setShowAbrirModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors"><X className="w-6 h-6" /></button>
                        </div>
                        <form onSubmit={handleAbrir}>
                            <div className="mb-6">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Troco Inicial (Dinheiro em mãos)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">R$</span>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        value={saldoInicial} 
                                        onChange={(e) => setSaldoInicial(e.target.value)} 
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-black text-xl" 
                                        placeholder="0,00" 
                                        required 
                                        autoFocus
                                    />
                                </div>
                            </div>
                            <div className="mb-8">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Observação da Abertura</label>
                                <textarea 
                                    value={observacaoAbertura} 
                                    onChange={(e) => setObservacaoAbertura(e.target.value)} 
                                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 text-sm" 
                                    rows={3} 
                                    placeholder="Alguma nota importante sobre este início de turno?" 
                                />
                            </div>
                            <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-5 rounded-2xl font-black shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                                {loading ? 'Iniciando...' : 'Confirmar e Abrir'}
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {showFecharModal && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-black text-gray-900">Encerrar Caixa</h3>
                            <button onClick={() => setShowFecharModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors"><X className="w-6 h-6" /></button>
                        </div>
                        <div className="bg-indigo-50 p-6 rounded-2xl mb-6">
                            <p className="text-xs font-bold text-indigo-400 uppercase mb-1">Total Esperado no Sistema</p>
                            <p className="text-3xl font-black text-indigo-700">{formatMoney(calcularSaldoEsperado())}</p>
                        </div>
                        <form onSubmit={handleFechar}>
                            <div className="mb-6">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Dinheiro Real Contado</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">R$</span>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        value={saldoContado} 
                                        onChange={(e) => setSaldoContado(e.target.value)} 
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-black text-xl" 
                                        placeholder="0,00" 
                                        required 
                                    />
                                </div>
                            </div>
                            <div className="mb-8">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Observação do Fechamento</label>
                                <textarea 
                                    value={observacaoFechamento} 
                                    onChange={(e) => setObservacaoFechamento(e.target.value)} 
                                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 text-sm" 
                                    rows={2} 
                                    placeholder="Descreva o motivo de quebras ou sobras, se houver." 
                                />
                            </div>
                            
                            {parseFloat(saldoContado) !== calcularSaldoEsperado() && saldoContado && (
                                <div className={`p-4 rounded-2xl mb-6 flex items-center gap-3 ${parseFloat(saldoContado) > calcularSaldoEsperado() ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                    <p className="text-sm font-bold">Diferença de {formatMoney(Math.abs(parseFloat(saldoContado) - calcularSaldoEsperado()))} detectada.</p>
                                </div>
                            )}

                            <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-5 rounded-2xl font-black shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                                {loading ? 'Processando...' : 'Confirmar Fechamento'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {showMovimentoModal && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-black text-gray-900">Lançar Movimento</h3>
                            <button onClick={() => setShowMovimentoModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors"><X className="w-6 h-6" /></button>
                        </div>
                        <form onSubmit={handleMovimento}>
                            <div className="mb-6">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Tipo de Operação</label>
                                <select 
                                    value={tipoMovimento} 
                                    onChange={(e) => setTipoMovimento(e.target.value)} 
                                    className="w-full px-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-bold"
                                >
                                    <option value="suprimento">Suprimento (Adicionar Dinheiro)</option>
                                    <option value="sangria">Sangria (Retirar Dinheiro)</option>
                                    <option value="desconto">Desconto Manual</option>
                                    <option value="retirada">Retirada/Pagamento Despesa</option>
                                    <option value="cancelamento">Cancelamento</option>
                                </select>
                            </div>
                            <div className="mb-6">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Valor da Operação</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">R$</span>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        value={valorMovimento} 
                                        onChange={(e) => setValorMovimento(e.target.value)} 
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-black text-xl" 
                                        placeholder="0,00" 
                                        required 
                                    />
                                </div>
                            </div>
                            <div className="mb-8">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Justificativa / Motivo</label>
                                <input 
                                    type="text" 
                                    value={motivoMovimento} 
                                    onChange={(e) => setMotivoMovimento(e.target.value)} 
                                    className="w-full px-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 text-sm font-medium" 
                                    placeholder="Ex: Troco para moedas, Pagamento de frete..." 
                                    required
                                />
                            </div>
                            <button type="submit" disabled={loading} className="w-full bg-gray-900 hover:bg-gray-800 text-white py-5 rounded-2xl font-black shadow-xl shadow-gray-100 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                                {loading ? 'Gravando...' : 'Registrar Movimento'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}