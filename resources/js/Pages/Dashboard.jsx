import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { 
    DollarSign, TrendingUp, Clock, FileText, 
    Armchair, AlertTriangle, Package, ChefHat, Flame, Wine, 
    Users, Smartphone, RefreshCw, Activity, ShoppingBag, 
    Circle, CheckCircle, BarChart
} from 'lucide-react';
import { subscribeDashboard, unsubscribeDashboard } from '@/utils/realtime';

function formatCurrency(value) {
    const num = parseFloat(value || 0);
    return num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatTime(date) {
    return new Date(date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

/**
 * Mini sparkline desenhado em canvas — mostra variação visual sem dados
 * históricos reais. Usa um andamento suave cíclico como placeholder,
 * indicando que o dashboard está "vivo".
 */
function MiniSparkline() {
    const canvasRef = useRef(null);
    const animRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let offset = 0;

        const draw = () => {
            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);

            const points = [];
            for (let i = 0; i < 20; i++) {
                const x = (i / 19) * w;
                const y = h / 2 + Math.sin((i + offset) * 0.5) * (h / 3) + Math.sin((i + offset) * 0.2) * (h / 4);
                points.push({ x, y });
            }

            ctx.beginPath();
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.lineWidth = 1.5;
            points.forEach((p, i) => {
                i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
            });
            ctx.stroke();

            ctx.beginPath();
            ctx.fillStyle = 'rgba(255,255,255,0.08)';
            ctx.lineTo(points[points.length - 1].x, h);
            ctx.lineTo(points[0].x, h);
            ctx.closePath();
            ctx.fill();

            offset += 0.05;
            animRef.current = requestAnimationFrame(draw);
        };
        draw();

        return () => {
            if (animRef.current) cancelAnimationFrame(animRef.current);
        };
    }, []);

    return (
        <canvas 
            ref={canvasRef} 
            width={120} 
            height={32} 
            className="w-full h-8 mt-2 opacity-70"
        />
    );
}

/**
 * Componente de contador animado — faz a transição suave entre valores.
 */
function AnimatedValue({ value, prefix = '', suffix = '', decimals = 0 }) {
    const [display, setDisplay] = useState(value);
    const prevRef = useRef(value);
    const frameRef = useRef(null);

    useEffect(() => {
        const prev = prevRef.current;
        if (prev === value) return;

        const startTime = performance.now();
        const duration = 400;
        const startVal = prev;

        const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
            const current = startVal + (value - startVal) * eased;
            setDisplay(current);
            if (progress < 1) {
                frameRef.current = requestAnimationFrame(animate);
            }
        };

        frameRef.current = requestAnimationFrame(animate);
        prevRef.current = value;

        return () => {
            if (frameRef.current) cancelAnimationFrame(frameRef.current);
        };
    }, [value]);

    const formatted = typeof display === 'number'
        ? display.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
        : display;

    return (
        <span>
            {prefix}{formatted}{suffix}
        </span>
    );
}

export default function Dashboard({ auth, stats: initialStats, alertasEstoque: initialAlertas }) {
    const { props } = usePage();
    const { empresa } = props;
    const [currentTime, setCurrentTime] = useState(new Date());
    const [stats, setStats] = useState(initialStats);
    const [alertasEstoque, setAlertasEstoque] = useState(initialAlertas || []);
    const [loading, setLoading] = useState(false);
    const empresaId = props.empresa?.id;

    // Relógio ao vivo
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Escuta eventos do dashboard em tempo real
    useEffect(() => {
        if (!empresaId) return;

        const channel = subscribeDashboard(empresaId, (data) => {
            setStats(prev => ({ ...prev, ...data }));
            if (data.itensEstoqueBaixo) {
                setAlertasEstoque(data.itensEstoqueBaixo);
            }
        });

        return () => {
            unsubscribeDashboard(empresaId);
        };
    }, [empresaId]);

    // Polling de fallback a cada 30s (caso WebSocket falhe)
    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const res = await fetch(route('dashboard.refresh'));
                if (res.ok) {
                    const data = await res.json();
                    setStats(prev => ({ ...prev, ...data }));
                    if (data.itensEstoqueBaixo) {
                        setAlertasEstoque(data.itensEstoqueBaixo);
                    }
                }
            } catch (e) {
                // Silêncio — fallback silencioso
            }
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    const atualizarDados = () => {
        setLoading(true);
        router.reload({ only: ['stats', 'alertasEstoque'], onFinish: () => setLoading(false) });
    };

    const abrirEmJanela = (event, url, nome, opcoes = {}) => {
        const largura = opcoes.largura ?? Math.min(window.screen.availWidth, 1280);
        const altura = opcoes.altura ?? Math.min(window.screen.availHeight, 900);
        const left = Math.max(0, Math.round((window.screen.availWidth - largura) / 2));
        const top = Math.max(0, Math.round((window.screen.availHeight - altura) / 2));
        const features = [
            `width=${largura}`, `height=${altura}`, `left=${left}`, `top=${top}`,
            'menubar=no', 'toolbar=no', 'location=no', 'status=no',
            'resizable=yes', 'scrollbars=yes',
        ].join(',');
        const janela = window.open(url, nome, features);
        if (janela) { janela.focus(); event.preventDefault(); }
    };

    const faturamentoNum = parseFloat(stats?.faturamentoDia || 0);
    const pedidosNum = stats?.pedidosDia || 0;
    const ticketNum = parseFloat(stats?.ticketMedio || 0);
    const ocupadasNum = stats?.mesasOcupadas || 0;
    const preparoNum = stats?.itensEmPreparo || 0;
    const abertosNum = stats?.pedidosAbertos || 0;
    const baixoNum = stats?.estoqueBaixo || 0;
    const caixaAberto = stats?.caixaAberto;

    const statCards = [
        {
            label: 'Faturamento Hoje', value: faturamentoNum,
            prefix: 'R$ ', decimals: 2,
            icon: DollarSign, color: 'from-emerald-500 to-emerald-600',
            trend: null,
        },
        {
            label: 'Pedidos Hoje', value: pedidosNum,
            prefix: '', decimals: 0,
            icon: FileText, color: 'from-blue-500 to-blue-600',
            trend: `${abertosNum} abertos`,
        },
        {
            label: 'Itens em Preparo', value: preparoNum,
            prefix: '', decimals: 0,
            icon: ChefHat, color: 'from-orange-500 to-orange-600',
            trend: null,
        },
        {
            label: 'Mesas Ocupadas', value: ocupadasNum,
            prefix: '', decimals: 0,
            icon: Armchair, color: 'from-violet-500 to-violet-600',
            trend: null,
        },
    ];

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-3">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">Dashboard</h2>
                    <div className="flex items-center gap-2 ml-auto">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg text-sm">
                            <Clock className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-600 font-mono">{formatTime(currentTime)}</span>
                        </div>
                        <button
                            onClick={atualizarDados}
                            disabled={loading}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Atualizar dados"
                        >
                            <RefreshCw className={`w-4 h-4 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Dashboard" />

            {/* Alertas de Estoque Baixo */}
            {alertasEstoque && alertasEstoque.length > 0 && (
                <div className="mb-6 bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-red-100 p-2 rounded-lg">
                            <AlertTriangle className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-red-800">Alerta de Estoque Baixo</h3>
                            <p className="text-sm text-red-600">{alertasEstoque.length} ingrediente(s) precisam de reposição</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                        {alertasEstoque.map(item => (
                            <Link
                                key={item.id}
                                href={route('estoque.index')}
                                className="flex items-center justify-between bg-white rounded-lg p-3 border border-red-100 hover:border-red-300 hover:bg-red-50 transition-colors"
                            >
                                <div className="flex items-center gap-2">
                                    <Package className="w-4 h-4 text-red-400" />
                                    <span className="text-sm font-medium text-gray-800">{item.nome}</span>
                                </div>
                                <div className="text-right">
                                    <span className="text-sm font-bold text-red-600">
                                        {parseFloat(item.quantidade_atual).toFixed(2)} {item.unidade_medida}
                                    </span>
                                    <span className="text-xs text-gray-400 block">
                                        Mín: {parseFloat(item.quantidade_minima).toFixed(2)}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Cards de Indicadores Principais */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {statCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.label}
                            className={`bg-gradient-to-r ${card.color} text-white rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]`}
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div className="bg-white/20 p-2 rounded-lg">
                                    <Icon className="w-5 h-5" />
                                </div>
                                {card.trend && (
                                    <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                                        {card.trend}
                                    </span>
                                )}
                            </div>
                            <p className="text-lg font-bold">
                                <AnimatedValue
                                    value={card.value}
                                    prefix={card.prefix}
                                    decimals={card.decimals}
                                />
                            </p>
                            <p className="text-xs text-white/80 mt-0.5">{card.label}</p>
                            <MiniSparkline />
                        </div>
                    );
                })}
            </div>

            {/* Grid de Indicadores Secundários */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-blue-50 rounded-lg">
                            <TrendingUp className="w-5 h-5 text-blue-500" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Ticket Médio</p>
                            <p className="text-lg font-bold text-gray-900">
                                R$ <AnimatedValue value={ticketNum} decimals={2} />
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-amber-50 rounded-lg">
                            <Activity className="w-5 h-5 text-amber-500" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Pedidos Abertos</p>
                            <p className="text-lg font-bold text-gray-900">
                                <AnimatedValue value={abertosNum} decimals={0} />
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-lg ${caixaAberto ? 'bg-green-50' : 'bg-red-50'}`}>
                            {caixaAberto ? (
                                <CheckCircle className="w-5 h-5 text-green-500" />
                            ) : (
                                <Circle className="w-5 h-5 text-red-500" />
                            )}
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Caixa</p>
                            <p className={`text-lg font-bold ${caixaAberto ? 'text-green-600' : 'text-red-600'}`}>
                                {caixaAberto ? 'Aberto' : 'Fechado'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-red-50 rounded-lg">
                            <AlertTriangle className={`w-5 h-5 ${baixoNum > 0 ? 'text-red-500' : 'text-green-500'}`} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Estoque Baixo</p>
                            <p className={`text-lg font-bold ${baixoNum > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                <AnimatedValue value={baixoNum} decimals={0} />
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Acessos Rápidos */}
            <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Operações</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <a
                        href={route('garcom.login')}
                        target="_blank" rel="noopener noreferrer"
                        onClick={(e) => abrirEmJanela(e, route('garcom.login'), 'app-garcom', { largura: 480, altura: 900 })}
                        className="bg-gradient-to-r from-violet-500 to-violet-600 text-white rounded-xl p-4 hover:from-violet-600 hover:to-violet-700 transition-all shadow-sm hover:shadow-md cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg"><Smartphone className="w-5 h-5" /></div>
                            <div><h4 className="font-semibold text-sm">App Garçom</h4><p className="text-violet-100 text-[10px]">Vendas celular</p></div>
                        </div>
                    </a>
                    <a
                        href={route('garcom.index')}
                        target="_blank" rel="noopener noreferrer"
                        onClick={(e) => abrirEmJanela(e, route('garcom.index'), 'painel-garcom')}
                        className="bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl p-4 hover:from-amber-600 hover:to-amber-700 transition-all shadow-sm hover:shadow-md cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg"><Users className="w-5 h-5" /></div>
                            <div><h4 className="font-semibold text-sm">Painel Garçom</h4><p className="text-amber-100 text-[10px]">Itens prontos</p></div>
                        </div>
                    </a>
                    <a
                        href={route('cozinha.index')}
                        target="_blank" rel="noopener noreferrer"
                        onClick={(e) => abrirEmJanela(e, route('cozinha.index'), 'kds-cozinha')}
                        className="bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl p-4 hover:from-red-600 hover:to-red-700 transition-all shadow-sm hover:shadow-md cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg"><Flame className="w-5 h-5" /></div>
                            <div><h4 className="font-semibold text-sm">KDS Cozinha</h4><p className="text-red-100 text-[10px]">Pedidos</p></div>
                        </div>
                    </a>
                    <a
                        href={route('bar.index')}
                        target="_blank" rel="noopener noreferrer"
                        onClick={(e) => abrirEmJanela(e, route('bar.index'), 'kds-bar')}
                        className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white rounded-xl p-4 hover:from-cyan-600 hover:to-cyan-700 transition-all shadow-sm hover:shadow-md cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg"><Wine className="w-5 h-5" /></div>
                            <div><h4 className="font-semibold text-sm">KDS Bar</h4><p className="text-cyan-100 text-[10px]">Pedidos</p></div>
                        </div>
                    </a>
                </div>
            </div>

            {/* Acessos Estoque e Financeiro */}
            <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Gestão</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Link
                        href={route('estoque.index')}
                        className="bg-gradient-to-r from-cobalt-500 to-cobalt-600 text-white rounded-xl p-4 hover:from-cobalt-600 hover:to-cobalt-700 transition-all shadow-sm hover:shadow-md"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg"><Package className="w-5 h-5" /></div>
                            <div><h4 className="font-semibold text-sm">Estoque</h4><p className="text-cobalt-100 text-[10px]">Ingredientes</p></div>
                        </div>
                    </Link>
                    <Link
                        href={route('financeiro.index')}
                        className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl p-4 hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-sm hover:shadow-md"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg"><TrendingUp className="w-5 h-5" /></div>
                            <div><h4 className="font-semibold text-sm">Financeiro</h4><p className="text-emerald-100 text-[10px]">Contas e DRE</p></div>
                        </div>
                    </Link>
                    <Link
                        href={route('relatorios.index')}
                        className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl p-4 hover:from-purple-600 hover:to-purple-700 transition-all shadow-sm hover:shadow-md"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg"><BarChart className="w-5 h-5" /></div>
                            <div><h4 className="font-semibold text-sm">Relatórios</h4><p className="text-purple-100 text-[10px]">Vendas e produtos</p></div>
                        </div>
                    </Link>
                    <Link
                        href={route('cadastros.produtos.index')}
                        className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl p-4 hover:from-orange-600 hover:to-orange-700 transition-all shadow-sm hover:shadow-md"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg"><ShoppingBag className="w-5 h-5" /></div>
                            <div><h4 className="font-semibold text-sm">Cardápio</h4><p className="text-orange-100 text-[10px]">Produtos</p></div>
                        </div>
                    </Link>
                </div>
            </div>
        </DashboardLayout>
    );
}
