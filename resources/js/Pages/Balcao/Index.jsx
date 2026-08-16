import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { 
    X, ShoppingCart, Trash2, QrCode, CreditCard, Banknote, 
    Printer, CheckCircle2, Home, Receipt, Tag, ArrowRight, 
    Clock, User, Plus, Minus, ChevronRight, AlertCircle, 
    Wallet, Hash, Search
} from 'lucide-react';
import ComandaPrintModal from '@/Components/ComandaPrintModal';
import { imprimirCupom } from '@/utils/impressao';

// ─── Helpers ──────────────────────────────────────────────────────────────

const coresPagamento = {
    pix:             { bg: 'bg-emerald-500',   bgLight: 'bg-emerald-50',   text: 'text-emerald-700',  border: 'border-emerald-200', ring: 'ring-emerald-400' },
    cartao_credito:  { bg: 'bg-blue-500',      bgLight: 'bg-blue-50',      text: 'text-blue-700',     border: 'border-blue-200',    ring: 'ring-blue-400' },
    cartao_debito:   { bg: 'bg-violet-500',    bgLight: 'bg-violet-50',    text: 'text-violet-700',   border: 'border-violet-200',  ring: 'ring-violet-400' },
    dinheiro:        { bg: 'bg-amber-500',     bgLight: 'bg-amber-50',     text: 'text-amber-700',    border: 'border-amber-200',   ring: 'ring-amber-400' },
};

const formasPagamento = [
    { id: 'pix',            label: 'PIX',     icon: QrCode },
    { id: 'cartao_credito', label: 'Crédito', icon: CreditCard },
    { id: 'cartao_debito',  label: 'Débito',  icon: CreditCard },
    { id: 'dinheiro',       label: 'Dinheiro',icon: Banknote },
];

// ─── Componente ───────────────────────────────────────────────────────────

export default function BalcaoIndex({ auth, cardapio, categorias, ultimoPedido }) {
    const { props } = usePage();
    const { empresa } = props;
    const currentUser = auth?.user || props.auth?.user;

    const [printModalOpen, setPrintModalOpen] = useState(false);
    const [busca, setBusca] = useState('');
    const [categoriaAtiva, setCategoriaAtiva] = useState('Todos');
    const [carrinho, setCarrinho] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formaPagamento, setFormaPagamento] = useState('pix');
    const [taxaHabilitada, setTaxaHabilitada] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [valorRecebido, setValorRecebido] = useState('');
    const [animandoItem, setAnimandoItem] = useState(null);
    const [sucessoVenda, setSucessoVenda] = useState(null);
    // ─── Filtro de Produtos ────────────────────────────────────────────────

    const produtosFiltrados = cardapio?.filter(item => {
        const matchBusca = item.nome.toLowerCase().includes(busca.toLowerCase());
        const nomeCategoria = item.categoria?.nome || item.categoria || '';
        const matchCategoria = categoriaAtiva === 'Todos' || nomeCategoria === categoriaAtiva;
        return matchBusca && matchCategoria;
    }) || [];

    const subtotal = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
    const taxaServico = taxaHabilitada ? subtotal * 0.10 : 0;
    const total = subtotal + taxaServico;
    const corPag = coresPagamento[formaPagamento];

    // ─── Ações do Carrinho ─────────────────────────────────────────────────

    const adicionarItem = (produto) => {
        const existente = carrinho.find(i => i.item_id === produto.id);
        if (existente) {
            setCarrinho(carrinho.map(i =>
                i.item_id === produto.id ? { ...i, quantidade: i.quantidade + 1 } : i
            ));
        } else {
            setCarrinho([...carrinho, {
                item_id: produto.id,
                nome: produto.nome,
                preco: parseFloat(produto.preco),
                quantidade: 1,
                observacoes: '',
            }]);
        }
        // Feedback visual
        setAnimandoItem(produto.id);
        setTimeout(() => setAnimandoItem(null), 400);
    };

    const atualizarQuantidade = (itemId, delta) => {
        setCarrinho(carrinho.map(i => {
            if (i.item_id === itemId) {
                const novaQtd = i.quantidade + delta;
                return novaQtd > 0 ? { ...i, quantidade: novaQtd } : null;
            }
            return i;
        }).filter(Boolean));
    };

    const removerItem = (itemId) => {
        setCarrinho(carrinho.filter(i => i.item_id !== itemId));
    };

    const limparCarrinho = () => {
        setCarrinho([]);
        setValorRecebido('');
    };

    // ─── Troco ─────────────────────────────────────────────────────────────

    const valorRecNum = formaPagamento === 'dinheiro' ? (parseFloat(valorRecebido) || 0) : total;
    const trocoCalculado = formaPagamento === 'dinheiro' && valorRecNum > total
        ? valorRecNum - total
        : 0;

    // ─── CSRF / Headers helpers ──────────────────────────────────────────────

    const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.content;
    const headersJson = () => ({
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': csrfToken(),
        'Accept': 'application/json',
    });

    // ─── Venda ──────────────────────────────────────────────────────────────

    const confirmarVenda = () => {
        setShowConfirm(true);
    };

    const finalizarVenda = async () => {
        setLoading(true);
        setShowConfirm(false);

        const valorRec = formaPagamento === 'dinheiro' ? (parseFloat(valorRecebido) || total) : total;
        const trocoCalc = formaPagamento === 'dinheiro' && valorRec > total ? valorRec - total : 0;

        try {
            const resp = await fetch(route('balcao.finalizar'), {
                method: 'POST',
                headers: headersJson(),
                body: JSON.stringify({
                    itens: carrinho,
                    forma_pagamento: formaPagamento,
                    taxa_servico: taxaServico,
                    valor_recebido: valorRec,
                    troco: trocoCalc,
                }),
            });
            const data = await resp.json();

            if (!resp.ok || !data.success) {
                alert(data.message || 'Erro ao finalizar venda');
                setLoading(false);
                return;
            }

            // Venda concluída: limpa carrinho e mostra notificação não-bloqueante
            setLoading(false);
            limparCarrinho();
            setSucessoVenda(data.message || 'Venda concluída! R$ ' + (data.pedido?.total || '0,00'));
            setTimeout(() => setSucessoVenda(null), 4000);
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro de conexão ao finalizar venda');
            setLoading(false);
        }
    };

    // ─── Impressão ─────────────────────────────────────────────────────────

    const imprimirFallbackLocal = (pedido, paymentMethod) => {
        const metodo = paymentMethod || pedido.pagamentos?.[0]?.forma_pagamento || 'N/A';
        imprimirCupom('comprovante', pedido, { numero_mesa: 'BALCÃO' }, empresa, {
            subtotal: parseFloat(pedido.total || 0) - parseFloat(pedido.taxa_servico || 0) + parseFloat(pedido.desconto || 0),
            taxaServico: parseFloat(pedido.taxa_servico || 0),
            desconto: parseFloat(pedido.desconto || 0),
            total: parseFloat(pedido.total || 0),
            formaPagamento: metodo,
            valorRecebido: parseFloat(pedido.total || 0),
            troco: 0
        });
    };

    const imprimirViaBalcao = async (pedido, paymentMethod) => {
        try {
            const resp = await fetch(route('impressao.conta'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                },
                body: JSON.stringify({ pedido_id: pedido.id, tipo: 'comprovante' }),
            });
            const data = await resp.json();
            if (!data.sucesso) {
                imprimirFallbackLocal(pedido, paymentMethod);
            }
        } catch (error) {
            console.error('Erro ao imprimir pelo balcao:', error);
            imprimirFallbackLocal(pedido, paymentMethod);
        }
    };

    const handleReimprimirUltimo = async () => {
        if (!ultimoPedido) return;
        await imprimirViaBalcao(ultimoPedido);
    };

    // ─── Render ────────────────────────────────────────────────────────────

    return (
        <div className="h-screen bg-gray-100 flex flex-col">
            <Head title="Balcão - Venda Rápida" />

            {/* ── Header ─────────────────────────────────────────────────── */}
            <header className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center justify-between shrink-0 shadow-sm">
                <div className="flex items-center gap-3">
                    <Link href="/dashboard" className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors" title="Voltar ao Painel">
                        <Home className="w-4 h-4 text-gray-500" />
                    </Link>
                    <div className="h-6 w-px bg-gray-200" />
                    <h1 className="font-bold text-lg tracking-tight text-gray-800">BALCÃO</h1>
                    <span className="text-[10px] font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Venda Rápida
                    </span>
                    <div className="h-6 w-px bg-gray-200" />
                    {currentUser && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <User className="w-3.5 h-3.5" />
                            <span className="font-medium text-gray-700">{currentUser.name}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Clock className="w-3 h-3" />
                        <span suppressHydrationWarning>{new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setPrintModalOpen(true)}
                        className="px-2.5 py-1.5 bg-gray-800 text-white text-[11px] rounded-lg flex items-center gap-1.5 hover:bg-gray-700 transition-colors font-medium"
                    >
                        <Printer className="w-3 h-3" />
                        Comandas
                    </button>
                    {ultimoPedido && (
                        <button
                            onClick={handleReimprimirUltimo}
                            className="px-2.5 py-1.5 bg-blue-600 text-white text-[11px] rounded-lg flex items-center gap-1.5 hover:bg-blue-700 transition-colors font-medium"
                            title="Reimprimir Comprovante da Última Venda"
                        >
                            <Printer className="w-3 h-3" />
                            Reimprimir
                        </button>
                    )}
                    <div className="h-6 w-px bg-gray-200" />
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">
                            <span className="font-semibold text-gray-700">{carrinho.length}</span> itens
                        </span>
                        <div className="bg-gray-900 text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="font-bold text-sm">R$ {total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* ── Notificação de Sucesso (não-bloqueante) ───────────────── */}
            {sucessoVenda && (
                <div className="fixed top-4 right-4 z-[300] bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-slideDown">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span className="font-medium text-sm">{sucessoVenda}</span>
                    <button onClick={() => setSucessoVenda(null)} className="ml-2 hover:bg-white/20 rounded-lg p-1">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* ── Main Content ────────────────────────────────────────────── */}
            <div className="flex-1 flex overflow-hidden">
                {/* ═══ Produtos (Esquerda) ═══ */}
                <div className="flex-1 flex flex-col overflow-hidden min-h-0">
                    {/* Busca e Categorias */}
                    <div className="bg-white border-b border-gray-200 px-4 pt-3 pb-2.5 shrink-0">
                        <div className="relative mb-2.5">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Buscar produto..."
                                value={busca}
                                onChange={(e) => setBusca(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 transition-all bg-gray-50 hover:bg-white"
                            />
                        </div>
                        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                            <button
                                onClick={() => setCategoriaAtiva('Todos')}
                                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                                    categoriaAtiva === 'Todos'
                                        ? 'bg-gray-900 text-white shadow-sm'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                Todos
                            </button>
                            {categorias?.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => setCategoriaAtiva(cat.nome)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                                        categoriaAtiva === cat.nome
                                            ? 'bg-gray-900 text-white shadow-sm'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                                >
                                    {cat.nome}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Grid de Produtos — mesmo padrão do PDV */}
                    <div className="flex-1 min-h-0 overflow-y-auto p-3">
                        {produtosFiltrados.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                <Search className="w-10 h-10 mb-2 opacity-50" />
                                <p className="text-sm">Nenhum produto encontrado</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-5 xl:grid-cols-6 gap-3 content-start pb-4">
                                {produtosFiltrados.map(produto => (
                                    <div
                                        key={produto.id}
                                        onClick={() => adicionarItem(produto)}
                                        className={`bg-white border flex flex-col overflow-hidden cursor-pointer transition-all duration-150 hover:shadow-md hover:border-gray-300 ${
                                            animandoItem === produto.id ? 'border-emerald-400 shadow-md' : 'border-gray-200'
                                        }`}
                                    >
                                        {/* Imagem com altura fixa */}
                                        <div className="relative w-full h-[150px] bg-gray-100 overflow-hidden flex-shrink-0">
                                            {produto.imagem ? (
                                                <img
                                                    src={`/${produto.imagem}`}
                                                    alt={produto.nome}
                                                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                                                    <span className="text-2xl font-bold text-gray-300">
                                                        {produto.nome.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                            )}
                                            {produto.tipo === 'combo' && (
                                                <span className="absolute top-1.5 right-1.5 bg-orange-500 text-white text-[9px] font-bold px-1.5 py-0.5">
                                                    COMBO
                                                </span>
                                            )}
                                        </div>

                                        {/* Info section */}
                                        <div className="p-2 flex flex-col gap-1 flex-1">
                                            <h3 className="font-semibold text-gray-900 text-[13px] leading-tight line-clamp-2 min-h-[2.5em]">
                                                {produto.nome}
                                            </h3>
                                            <p className="text-gray-500 text-[11px] leading-tight">
                                                {typeof produto.categoria === 'object'
                                                    ? (produto.categoria?.nome || '\u00A0')
                                                    : (produto.categoria || '\u00A0')}
                                            </p>
                                            <div className="flex items-center justify-between mt-auto pt-1">
                                                <span className="text-gray-800 font-bold text-[13px]">
                                                    R$ {parseFloat(produto.preco).toFixed(2)}
                                                </span>
                                                <button
                                                    className="flex items-center gap-1 border border-orange-400 text-orange-500 hover:bg-orange-500 hover:text-white text-[11px] font-semibold px-2 py-1 transition-colors duration-150"
                                                    onClick={(e) => { e.stopPropagation(); adicionarItem(produto); }}
                                                    tabIndex={-1}
                                                    aria-label={`Adicionar ${produto.nome}`}
                                                >
                                                    <Plus className="w-3 h-3" />
                                                    Add
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* ═══ Carrinho (Direita) ═══ */}
                <div className="w-80 bg-white border-l border-gray-200 flex flex-col shrink-0 shadow-lg shadow-gray-200/50">
                    {/* Título do Carrinho */}
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <ShoppingCart className="w-4 h-4 text-gray-500" />
                            <span className="font-bold text-sm text-gray-800">Carrinho</span>
                            {carrinho.length > 0 && (
                                <span className="bg-gray-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                                    {carrinho.reduce((s, i) => s + i.quantidade, 0)}
                                </span>
                            )}
                        </div>
                        {carrinho.length > 0 && (
                            <button
                                onClick={limparCarrinho}
                                className="text-[11px] text-gray-400 hover:text-red-500 transition-colors font-medium"
                            >
                                Limpar
                            </button>
                        )}
                    </div>

                    {/* Itens do Carrinho */}
                    <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5">
                        {carrinho.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-300">
                                <ShoppingCart className="w-12 h-12 mb-2 opacity-30" />
                                <p className="text-sm font-medium">Carrinho vazio</p>
                                <p className="text-[11px] text-gray-300 mt-0.5">Clique nos produtos para adicionar</p>
                            </div>
                        ) : (
                            carrinho.map((item, idx) => (
                                <div
                                    key={item.item_id}
                                    className="flex items-center gap-2 bg-white border border-gray-100 p-2.5 rounded-xl hover:border-gray-200 hover:shadow-sm transition-all group"
                                    style={{ animationDelay: `${idx * 30}ms` }}
                                >
                                    <span className="font-bold text-sm text-gray-800 min-w-[28px] text-center">{item.quantidade}x</span>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-xs text-gray-700 truncate" title={item.nome}>
                                            {item.nome}
                                        </div>
                                        <div className="text-[11px] text-gray-400">
                                            R$ {(item.preco * item.quantidade).toFixed(2)}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => atualizarQuantidade(item.item_id, -1)}
                                            className="w-7 h-7 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-500 hover:text-gray-700 transition-all text-xs"
                                        >
                                            <Minus className="w-3 h-3" />
                                        </button>
                                        <button
                                            onClick={() => atualizarQuantidade(item.item_id, 1)}
                                            className="w-7 h-7 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-500 hover:text-gray-700 transition-all text-xs"
                                        >
                                            <Plus className="w-3 h-3" />
                                        </button>
                                        <button
                                            onClick={() => removerItem(item.item_id)}
                                            className="w-7 h-7 flex items-center justify-center bg-red-50 hover:bg-red-100 rounded-lg text-red-400 hover:text-red-600 transition-all"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </div>
                                    {/* Versão simplificada para mobile/colapsed */}
                                    <div className="hidden group-hover:hidden flex items-center gap-1">
                                        <button
                                            onClick={() => atualizarQuantidade(item.item_id, -1)}
                                            className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded text-xs text-gray-500"
                                        >
                                            <Minus className="w-2.5 h-2.5" />
                                        </button>
                                        <button
                                            onClick={() => atualizarQuantidade(item.item_id, 1)}
                                            className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded text-xs text-gray-500"
                                        >
                                            <Plus className="w-2.5 h-2.5" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* ── Totais ──────────────────────────────────────────── */}
                    <div className="border-t border-gray-100 px-4 py-3 space-y-1.5 bg-gray-50/50">
                        <div className="flex justify-between text-xs">
                            <span className="text-gray-500">Subtotal</span>
                            <span className="font-medium text-gray-700">R$ {subtotal.toFixed(2)}</span>
                        </div>
                        {taxaServico > 0 && (
                            <div className="flex justify-between text-xs">
                                <span className="text-gray-400">Taxa de Serviço (10%)</span>
                                <span className="text-gray-500">R$ {taxaServico.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="flex items-center gap-2 pt-1.5">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={taxaHabilitada}
                                    onChange={(e) => setTaxaHabilitada(e.target.checked)}
                                    className="w-3.5 h-3.5 rounded border-gray-300 text-gray-900 focus:ring-gray-400"
                                />
                                <span className="text-[11px] text-gray-500 font-medium">Taxa 10%</span>
                            </label>
                        </div>
                        <div className="flex justify-between items-center pt-1.5 border-t border-gray-200">
                            <span className="text-sm font-bold text-gray-800">Total</span>
                            <span className="text-lg font-bold text-emerald-600">R$ {total.toFixed(2)}</span>
                        </div>
                    </div>

                    {/* ── Forma de Pagamento ──────────────────────────────── */}
                    <div className="border-t border-gray-200 px-4 pt-3 pb-2 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Pagamento</span>
                            {formaPagamento && (
                                <span className={`text-[10px] font-medium ${corPag.text} ${corPag.bgLight} px-2 py-0.5 rounded-full border ${corPag.border}`}>
                                    {formasPagamento.find(f => f.id === formaPagamento)?.label}
                                </span>
                            )}
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                            {formasPagamento.map(forma => {
                                const Icon = forma.icon;
                                const isActive = formaPagamento === forma.id;
                                const c = coresPagamento[forma.id];
                                return (
                                    <button
                                        key={forma.id}
                                        onClick={() => {
                                            setFormaPagamento(forma.id);
                                            if (forma.id !== 'dinheiro') setValorRecebido('');
                                        }}
                                        className={`relative py-2 rounded-lg text-[11px] flex flex-col items-center gap-1 font-medium transition-all ${
                                            isActive
                                                ? `${c.bg} text-white shadow-sm ring-2 ${c.ring} ring-offset-1 scale-105`
                                                : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border border-gray-200'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {forma.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Preview de Troco (Dinheiro) */}
                        {formaPagamento === 'dinheiro' && (
                            <div className={`${corPag.bgLight} border ${corPag.border} rounded-xl p-3 space-y-2.5 transition-all`}>
                                <div>
                                    <label className="block text-[11px] font-semibold text-amber-700 mb-1">
                                        Valor Recebido (R$)
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium">R$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min={total}
                                            placeholder={total.toFixed(2)}
                                            value={valorRecebido}
                                            onChange={e => setValorRecebido(e.target.value)}
                                            className="w-full pl-8 pr-3 py-2 border border-amber-300 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-400/40 bg-white placeholder:text-gray-300"
                                            autoFocus
                                        />
                                    </div>
                                </div>
                                {parseFloat(valorRecebido) >= total && (
                                    <div className="flex items-center justify-between bg-white/80 rounded-lg px-3 py-2 border border-amber-200/50">
                                        <div className="flex items-center gap-1.5">
                                            <ArrowRight className="w-4 h-4 text-amber-500" />
                                            <span className="text-sm font-medium text-amber-700">Troco</span>
                                        </div>
                                        <span className="text-lg font-bold text-emerald-600">
                                            R$ {trocoCalculado.toFixed(2)}
                                        </span>
                                    </div>
                                )}
                                {valorRecebido && parseFloat(valorRecebido) < total && (
                                    <div className="flex items-center gap-1.5 text-[11px] text-red-500">
                                        <AlertCircle className="w-3 h-3" />
                                        <span>Valor insuficiente (faltam R$ {(total - parseFloat(valorRecebido)).toFixed(2)})</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Botão Finalizar */}
                        <button
                            onClick={confirmarVenda}
                            disabled={loading || carrinho.length === 0 || (formaPagamento === 'dinheiro' && valorRecebido && parseFloat(valorRecebido) < total)}
                            className="w-full py-2.5 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Processando...
                                </span>
                            ) : (
                                <>
                                    <CheckCircle2 className="w-4 h-4" />
                                    Finalizar Venda
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Modal de Confirmação ────────────────────────────────────── */}
            {showConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className={`px-5 py-4 flex items-center justify-between ${corPag.bg}`}>
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                                    <CheckCircle2 className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-white font-bold text-base">Confirmar Venda</h3>
                                    <p className="text-white/70 text-xs">{carrinho.reduce((s, i) => s + i.quantidade, 0)} {carrinho.reduce((s, i) => s + i.quantidade, 0) === 1 ? 'item' : 'itens'} no carrinho</p>
                                </div>
                            </div>
                            <button onClick={() => setShowConfirm(false)} className="text-white/60 hover:text-white transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-5 space-y-4">
                            {/* Resumo dos itens */}
                            <div>
                                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Itens</p>
                                <div className="bg-gray-50 rounded-xl p-3 space-y-1.5 max-h-32 overflow-y-auto">
                                    {carrinho.map(item => (
                                        <div key={item.item_id} className="flex justify-between items-center text-sm">
                                            <span className="text-gray-600">
                                                <span className="font-bold text-gray-800">{item.quantidade}x</span> {item.nome}
                                            </span>
                                            <span className="font-medium text-gray-800">R$ {(item.preco * item.quantidade).toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Totais */}
                            <div className="space-y-1 text-sm bg-gray-50 rounded-xl p-3">
                                <div className="flex justify-between text-gray-500">
                                    <span>Subtotal</span>
                                    <span>R$ {subtotal.toFixed(2)}</span>
                                </div>
                                {taxaServico > 0 && (
                                    <div className="flex justify-between text-gray-500">
                                        <span>Taxa de Serviço (10%)</span>
                                        <span>R$ {taxaServico.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-200 mt-2">
                                    <span>Total</span>
                                    <span className="text-emerald-600">R$ {total.toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Pagamento (só leitura) */}
                            <div className={`${corPag.bgLight} border ${corPag.border} rounded-xl p-3 flex items-center justify-between`}>
                                <div className="flex items-center gap-2">
                                    <div className={`w-8 h-8 ${corPag.bg} rounded-lg flex items-center justify-center`}>
                                        {(() => {
                                            const Icon = formasPagamento.find(f => f.id === formaPagamento)?.icon || Wallet;
                                            return <Icon className="w-4 h-4 text-white" />;
                                        })()}
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-gray-600">Forma de Pagamento</p>
                                        <p className={`text-sm font-bold ${corPag.text}`}>
                                            {formasPagamento.find(f => f.id === formaPagamento)?.label}
                                        </p>
                                    </div>
                                </div>
                                <span className={`text-sm font-bold ${corPag.text}`}>
                                    R$ {total.toFixed(2)}
                                </span>
                            </div>

                            {/* Troco em destaque (dinheiro) */}
                            {formaPagamento === 'dinheiro' && trocoCalculado > 0 && (
                                <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl p-4 text-white flex items-center justify-between shadow-lg">
                                    <div className="flex items-center gap-2">
                                        <ArrowRight className="w-5 h-5 text-emerald-200" />
                                        <span className="font-medium text-sm">Troco</span>
                                    </div>
                                    <span className="text-2xl font-black">R$ {trocoCalculado.toFixed(2)}</span>
                                </div>
                            )}
                            {formaPagamento === 'dinheiro' && parseFloat(valorRecebido) > 0 && valorRecebido && (
                                <div className="flex items-center justify-between text-xs text-gray-500 px-1">
                                    <span>Valor recebido</span>
                                    <span className="font-medium">R$ {valorRecNum.toFixed(2)}</span>
                                </div>
                            )}

                            {/* Botões */}
                            <div className="flex gap-2 pt-1">
                                <button
                                    onClick={() => setShowConfirm(false)}
                                    className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={finalizarVenda}
                                    disabled={loading}
                                    className={`flex-1 py-2.5 ${corPag.bg} hover:brightness-110 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-all shadow-sm`}
                                >
                                    {loading ? (
                                        <span className="flex items-center gap-2">
                                            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                            </svg>
                                            Processando...
                                        </span>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="w-4 h-4" />
                                            Confirmar Pagamento
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <ComandaPrintModal
                isOpen={printModalOpen}
                onClose={() => setPrintModalOpen(false)}
                pedido={ultimoPedido}
                mesa={{ numero_mesa: 'BALCÃO' }}
            />

            {/* Estilos de animação */}
            <style>{`
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(20px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                .animate-in {
                    animation: fadeIn 0.2s ease-out;
                }
                @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-slideDown {
                    animation: slideDown 0.3s ease-out;
                }
                .scrollbar-thin::-webkit-scrollbar {
                    height: 4px;
                }
                .scrollbar-thin::-webkit-scrollbar-track {
                    background: transparent;
                }
                .scrollbar-thin::-webkit-scrollbar-thumb {
                    background: #d1d5db;
                    border-radius: 2px;
                }
            `}</style>
        </div>
    );
}
