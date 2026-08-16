import { Head, Link, usePage } from '@inertiajs/react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { User } from 'lucide-react';

// ─── Dados estáticos ───────────────────────────────────────────────
const FEATURES = [
    {
        icon: (
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
            </svg>
        ),
        title: 'Gestão de Mesas e PDV',
        description: 'Visualize o salão completo, abra comandas, divida contas e processe pagamentos com agilidade na tela touch.',
    },
    {
        icon: (
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
            </svg>
        ),
        title: 'KDS — Cozinha e Bar',
        description: 'Pedidos chegam em tempo real na cozinha sem papel. Controle de tempo, prioridades e notificações sonoras.',
    },
    {
        icon: (
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
            </svg>
        ),
        title: 'Estoque Inteligente',
        description: 'Controle de ingredientes, ficha técnica, custo por prato (CMV), baixa automática e alertas de reposição.',
    },
    {
        icon: (
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5m.75-9l3-3 2.148 2.148A12.061 12.061 0 0116.5 7.605" />
            </svg>
        ),
        title: 'App Garçom Mobile',
        description: 'Garçons fazem pedidos direto do celular. Interface PWA responsiva, rápida e otimizada para tablets.',
    },
    {
        icon: (
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
            </svg>
        ),
        title: 'Relatórios e DRE',
        description: 'Dashboard financeiro completo: faturamento, custos, comissões, lucro líquido, curva ABC e gráficos comparativos.',
    },
    {
        icon: (
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
        ),
        title: 'Cardápio Digital QR',
        description: 'Cliente escaneia o QR Code da mesa e faz o pedido pelo celular. Acompanha o status em tempo real.',
    },
];

const TESTIMONIALS = [
    {
        name: 'Carlos Silva',
        role: 'Proprietário — Restaurante Bom Sabor',
        photo: 'https://ui-avatars.com/api/?name=Carlos+Silva&background=136da8&color=fff&size=80',
        text: 'O RestPro transformou a operação do meu restaurante. Reduzimos o tempo de espera na cozinha em 40% e o controle de estoque eliminou o desperdício.',
    },
    {
        name: 'Ana Oliveira',
        role: 'Gerente — Picanha e Cia',
        photo: 'https://ui-avatars.com/api/?name=Ana+Oliveira&background=003366&color=fff&size=80',
        text: 'O KDS em tempo real foi um divisor de águas. Cozinha e salão sincronizados, sem mais erros de comunicação. Recomendo de olhos fechados.',
    },
    {
        name: 'Roberto Mendes',
        role: 'CEO — Delicia.com',
        photo: 'https://ui-avatars.com/api/?name=Roberto+Mendes&background=1b88c6&color=fff&size=80',
        text: 'Migrei de um sistema famoso (e caro) para o RestPro. Economizo 60% por mês e o sistema é mais completo. Suporte nota 10.',
    },
];

const NUMBERS = [
    { value: 150, suffix: '+', label: 'Mesas gerenciadas' },
    { value: 5000, suffix: '+', label: 'Pedidos processados' },
    { value: 15, suffix: '%', label: 'Redução de desperdício' },
    { value: 40, suffix: '%', label: 'Mais rapidez no serviço' },
];

// ─── Componentes auxiliares ───────────────────────────────────────

function AnimatedCounter({ target, suffix = '', duration = 2000 }) {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const counted = useRef(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !counted.current) {
                    counted.current = true;
                    const start = performance.now();
                    const step = (now) => {
                        const elapsed = now - start;
                        const progress = Math.min(elapsed / duration, 1);
                        // easeOutCubic
                        const eased = 1 - Math.pow(1 - progress, 3);
                        setCount(Math.floor(eased * target));
                        if (progress < 1) requestAnimationFrame(step);
                    };
                    requestAnimationFrame(step);
                }
            },
            { threshold: 0.3 }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [target, duration]);

    return (
        <span ref={ref} className="text-4xl md:text-5xl font-extrabold text-cobalt-600">
            {count}{suffix}
        </span>
    );
}

function FadeInSection({ children, delay = 0 }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setTimeout(() => setVisible(true), delay);
                    observer.disconnect();
                }
            },
            { threshold: 0.1 }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [delay]);

    return (
        <div
            ref={ref}
            className={`transition-all duration-700 ease-out ${
                visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
        >
            {children}
        </div>
    );
}

// ─── Componente principal ────────────────────────────────────────
export default function Welcome({ auth, canLogin, canRegister }) {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Smooth scroll para seções
    const scrollTo = useCallback((id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    return (
        <>
            <Head title="RestPro — Sistema de Gestão para Restaurantes" />

            <div className="min-h-screen bg-white font-sans selection:bg-cobalt-500 selection:text-white overflow-x-hidden">

                {/* ═══════════════════════════════════════════════════
                    HEADER / NAVBAR
                   ═══════════════════════════════════════════════════ */}
                <header
                    className={`fixed top-0 left-0 right-0 h-20 z-50 flex items-center justify-between px-6 md:px-12 transition-all duration-300 ${
                        scrolled
                            ? 'bg-white/90 backdrop-blur-lg shadow-sm border-b border-gray-100/80'
                            : 'bg-transparent'
                    }`}
                >
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cobalt-600 to-cobalt-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                            <span className="text-white font-bold text-lg">R</span>
                        </div>
                        <span className={`font-bold text-2xl transition-colors duration-300 ${scrolled ? 'text-cobalt-700' : 'text-white'}`}>RestPro</span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-8" role="navigation" aria-label="Navegação principal">
                        {[
                            { label: 'Funcionalidades', href: '#features' },
                            { label: 'Resultados', href: '#numbers' },
                            { label: 'Depoimentos', href: '#testimonials' },
                        ].map((item) => (
                            <button
                                key={item.label}
                                onClick={() => scrollTo(item.href.slice(1))}
                                className={`font-medium transition-colors text-sm tracking-wide ${scrolled ? 'text-gray-600 hover:text-cobalt-700' : 'text-white/80 hover:text-white'}`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    <div className="flex items-center gap-4">
                        {auth?.user ? (
                            <Link
                                href={route('dashboard')}
                                className={`font-semibold transition px-4 py-2 rounded-lg ${scrolled ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-100' : 'text-white/80 hover:text-white hover:bg-white/10'}`}
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className={`inline-flex items-center gap-2 font-medium transition px-4 py-2 ${scrolled ? 'text-gray-700 hover:text-cobalt-700' : 'text-white/80 hover:text-white'}`}
                                >
                                    <User className="w-4 h-4" />
                                    Entrar
                                </Link>

                                {canRegister && (
                                    <Link
                                        href={route('register')}
                                        className="font-medium px-5 py-2.5 bg-cobalt-600 text-white rounded-full hover:bg-cobalt-700 transition shadow-lg shadow-cobalt-200 hover:shadow-xl hover:shadow-cobalt-300 hover:scale-105 active:scale-95"
                                    >
                                        Começar Grátis
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                </header>

                {/* ═══════════════════════════════════════════════════
                    HERO SECTION
                   ═══════════════════════════════════════════════════ */}
                <section className="relative min-h-screen flex items-center overflow-hidden">
                    {/* Background image com overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
                        <img
                            src="/images/landing/hero-bg.jpg"
                            alt="Restaurante"
                            className="w-full h-full object-cover"
                            loading="eager"
                            onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 via-gray-900/70 to-gray-900/50" />
                        <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                    </div>

                    {/* Conteúdo do Hero */}
                    <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 pt-32 pb-20 md:pb-32">
                        <div className="grid lg:grid-cols-2 gap-16 items-center">
                            {/* Texto */}
                            <div className="max-w-xl">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/80 text-sm font-medium mb-8 border border-white/10">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    Sistema completo para restaurantes
                                </div>

                                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight mb-6">
                                    A{' '}
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cobalt-300 to-cobalt-100">
                                        gestão inteligente
                                    </span>{' '}
                                    que seu restaurante merece
                                </h1>

                                <p className="text-lg md:text-xl text-gray-300 leading-relaxed mb-10 max-w-lg">
                                    Integre PDV, KDS, estoque e finanças em um só sistema.
                                    Mais agilidade, menos desperdício, total controle.
                                </p>

                                <div className="flex flex-wrap gap-4">
                                    {canRegister && (
                                        <Link
                                            href={route('register')}
                                            className="inline-flex items-center gap-2 px-8 py-4 bg-cobalt-500 text-white font-semibold rounded-full shadow-xl shadow-cobalt-500/30 hover:bg-cobalt-400 hover:shadow-2xl hover:shadow-cobalt-400/40 hover:scale-105 active:scale-95 transition-all duration-200"
                                        >
                                            Começar Agora
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                            </svg>
                                        </Link>
                                    )}
                                    <button
                                        onClick={() => scrollTo('features')}
                                        className="inline-flex items-center gap-2 px-8 py-4 bg-white/10 backdrop-blur-sm text-white font-medium rounded-full border border-white/20 hover:bg-white/20 transition"
                                    >
                                        Ver Funcionalidades
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                        </svg>
                                    </button>
                                </div>

                                {/* Trust badges */}
                                <div className="flex flex-wrap items-center gap-6 mt-12 text-gray-400 text-sm">
                                    <div className="flex items-center gap-2">
                                        <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                                        </svg>
                                        Dados seguros e criptografados
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Tempo real com WebSockets
                                    </div>
                                </div>
                            </div>

                            {/* Dashboard Preview Mockup */}
                            <div className="hidden lg:block relative">
                                <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/30 border border-white/10 transform perspective-1000 rotate-y-[-5deg] hover:rotate-y-0 transition-all duration-700">
                                    <div className="bg-gray-900 p-4">
                                        {/* Mockup Top Bar */}
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="flex gap-1.5">
                                                <div className="w-3 h-3 rounded-full bg-red-500" />
                                                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                                                <div className="w-3 h-3 rounded-full bg-green-500" />
                                            </div>
                                            <div className="flex-1 text-center text-gray-500 text-xs">RestPro — Dashboard</div>
                                        </div>

                                        {/* Dashboard Grid Mockup */}
                                        <div className="space-y-3">
                                            <div className="flex gap-3">
                                                <div className="flex-1 h-20 rounded-lg bg-gradient-to-br from-cobalt-500/30 to-cobalt-700/30 border border-cobalt-500/20 p-3 flex flex-col justify-between">
                                                    <div className="w-16 h-2 rounded bg-cobalt-400/40" />
                                                    <div className="w-24 h-4 rounded bg-white/30" />
                                                </div>
                                                <div className="flex-1 h-20 rounded-lg bg-gradient-to-br from-emerald-500/30 to-emerald-700/30 border border-emerald-500/20 p-3 flex flex-col justify-between">
                                                    <div className="w-12 h-2 rounded bg-emerald-400/40" />
                                                    <div className="w-20 h-4 rounded bg-white/30" />
                                                </div>
                                                <div className="flex-1 h-20 rounded-lg bg-gradient-to-br from-amber-500/30 to-amber-700/30 border border-amber-500/20 p-3 flex flex-col justify-between">
                                                    <div className="w-14 h-2 rounded bg-amber-400/40" />
                                                    <div className="w-16 h-4 rounded bg-white/30" />
                                                </div>
                                            </div>
                                            <div className="flex gap-3 h-32">
                                                <div className="flex-[2] rounded-lg bg-white/5 border border-white/10 p-4 flex flex-col gap-3">
                                                    <div className="w-24 h-2 rounded bg-gray-500/40" />
                                                    <div className="flex gap-2">
                                                        <div className="w-8 h-8 rounded-lg bg-cobalt-500/20" />
                                                        <div className="flex-1 space-y-1.5">
                                                            <div className="w-full h-2 rounded bg-gray-500/30" />
                                                            <div className="w-3/4 h-2 rounded bg-gray-500/20" />
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <div className="w-8 h-8 rounded-lg bg-emerald-500/20" />
                                                        <div className="flex-1 space-y-1.5">
                                                            <div className="w-full h-2 rounded bg-gray-500/30" />
                                                            <div className="w-3/4 h-2 rounded bg-gray-500/20" />
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex-1 rounded-lg bg-white/5 border border-white/10 p-4 flex flex-col gap-3">
                                                    <div className="w-16 h-2 rounded bg-gray-500/40" />
                                                    <div className="flex gap-2 flex-wrap">
                                                        {[0, 1, 2, 3].map((i) => (
                                                            <div key={i} className="w-full h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                                                                <div className="w-4 h-4 rounded bg-emerald-500/30" />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="h-8 rounded-lg bg-white/5 border border-white/10 px-4 flex items-center">
                                                <div className="w-32 h-2 rounded bg-gray-500/30" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Glow effect */}
                                <div className="absolute -top-10 -right-10 w-72 h-72 bg-cobalt-500/20 rounded-full blur-3xl" />
                                <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl" />
                            </div>
                        </div>
                    </div>

                    {/* Scroll indicator */}
                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce hidden md:block">
                        <svg className="w-6 h-6 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                        </svg>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════════════
                    FEATURES SECTION
                   ═══════════════════════════════════════════════════ */}
                <section id="features" className="py-24 md:py-32 bg-white relative overflow-hidden">
                    {/* Background sutil */}
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cobalt-50/30 via-transparent to-transparent" />

                    <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
                        <FadeInSection>
                            <div className="text-center max-w-3xl mx-auto mb-20">
                                <span className="inline-block px-4 py-1.5 bg-cobalt-50 text-cobalt-700 text-sm font-semibold rounded-full mb-6 border border-cobalt-100">
                                    Tudo que você precisa
                                </span>
                                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
                                    Um sistema completo para o{' '}
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cobalt-600 to-cobalt-400">
                                        dia a dia
                                    </span>{' '}
                                    do seu restaurante
                                </h2>
                                <p className="text-lg text-gray-600 leading-relaxed">
                                    Do PDV ao financeiro, passando pela cozinha e estoque — tudo integrado em
                                    tempo real para você tomar decisões mais rápidas e assertivas.
                                </p>
                            </div>
                        </FadeInSection>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                            {FEATURES.map((feature, idx) => (
                                <FadeInSection key={feature.title} delay={idx * 100}>
                                    <div className="group relative p-8 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-cobalt-100/30 hover:border-cobalt-200 hover:-translate-y-1 transition-all duration-300">
                                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cobalt-50 to-cobalt-100 flex items-center justify-center text-cobalt-600 group-hover:from-cobalt-500 group-hover:to-cobalt-600 group-hover:text-white transition-all duration-300 mb-5">
                                            {feature.icon}
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900 mb-3">{feature.title}</h3>
                                        <p className="text-gray-600 leading-relaxed text-sm">{feature.description}</p>
                                    </div>
                                </FadeInSection>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════════════
                    NUMBERS / SOCIAL PROOF
                   ═══════════════════════════════════════════════════ */}
                <section id="numbers" className="py-24 md:py-32 bg-gradient-to-br from-cobalt-900 via-cobalt-800 to-cobalt-900 relative overflow-hidden">
                    {/* Pattern overlay */}
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 25% 25%, white 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
                    </div>

                    <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
                        <FadeInSection>
                            <div className="text-center max-w-3xl mx-auto mb-16">
                                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 tracking-tight">
                                    Resultados que falam por si
                                </h2>
                                <p className="text-lg text-cobalt-200/80 leading-relaxed">
                                    Números reais de restaurantes que transformaram sua operação com o RestPro.
                                </p>
                            </div>
                        </FadeInSection>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
                            {NUMBERS.map((item, idx) => (
                                <FadeInSection key={item.label} delay={idx * 150}>
                                    <div className="text-center group">
                                        <div className="mb-3">
                                            <AnimatedCounter target={item.value} suffix={item.suffix} />
                                        </div>
                                        <p className="text-cobalt-200/70 font-medium">{item.label}</p>
                                    </div>
                                </FadeInSection>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════════════
                    TESTIMONIALS
                   ═══════════════════════════════════════════════════ */}
                <section id="testimonials" className="py-24 md:py-32 bg-white">
                    <div className="max-w-7xl mx-auto px-6 md:px-12">
                        <FadeInSection>
                            <div className="text-center max-w-3xl mx-auto mb-16">
                                <span className="inline-block px-4 py-1.5 bg-cobalt-50 text-cobalt-700 text-sm font-semibold rounded-full mb-6 border border-cobalt-100">
                                    Depoimentos
                                </span>
                                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
                                    Quem usa, recomenda
                                </h2>
                            </div>
                        </FadeInSection>

                        <div className="grid md:grid-cols-3 gap-8">
                            {TESTIMONIALS.map((t, idx) => (
                                <FadeInSection key={t.name} delay={idx * 150}>
                                    <div className="p-8 rounded-2xl bg-gray-50 border border-gray-100 hover:shadow-lg hover:border-cobalt-100 transition-all duration-300">
                                        <div className="flex items-center gap-1 mb-6">
                                            {[...Array(5)].map((_, i) => (
                                                <svg key={i} className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                </svg>
                                            ))}
                                        </div>
                                        <p className="text-gray-700 leading-relaxed mb-8 italic">"{t.text}"</p>
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={t.photo}
                                                alt={t.name}
                                                className="w-12 h-12 rounded-full ring-2 ring-cobalt-100"
                                                loading="lazy"
                                            />
                                            <div>
                                                <p className="font-bold text-gray-900 text-sm">{t.name}</p>
                                                <p className="text-gray-500 text-xs">{t.role}</p>
                                            </div>
                                        </div>
                                    </div>
                                </FadeInSection>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════════════
                    CTA FINAL
                   ═══════════════════════════════════════════════════ */}
                <section className="py-24 md:py-32 bg-gradient-to-br from-cobalt-50 via-white to-cobalt-50 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-96 h-96 bg-cobalt-200/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
                    <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-200/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

                    <div className="relative z-10 max-w-4xl mx-auto px-6 md:px-12 text-center">
                        <FadeInSection>
                            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
                                Pronto para transformar seu restaurante?
                            </h2>
                            <p className="text-lg md:text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
                                Comece hoje mesmo. Sem compromisso, sem cartão de crédito. 
                                Em 5 minutos você já pode estar gerenciando suas mesas e pedidos.
                            </p>

                            <div className="flex flex-wrap justify-center gap-4">
                                {canRegister && (
                                    <Link
                                        href={route('register')}
                                        className="inline-flex items-center gap-2 px-10 py-4 bg-cobalt-600 text-white font-bold rounded-full shadow-xl shadow-cobalt-500/30 hover:bg-cobalt-500 hover:shadow-2xl hover:shadow-cobalt-400/40 hover:scale-105 active:scale-95 transition-all duration-200 text-lg"
                                    >
                                        Começar Agora — é Grátis
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                        </svg>
                                    </Link>
                                )}
                                <Link
                                    href={route('login')}
                                    className="inline-flex items-center gap-2 px-10 py-4 bg-white text-gray-700 font-medium rounded-full border-2 border-gray-200 hover:border-cobalt-300 hover:text-cobalt-700 transition text-lg"
                                >
                                    Já tenho conta
                                </Link>
                            </div>

                            <div className="flex flex-wrap justify-center gap-6 mt-12 text-sm text-gray-500">
                                <span className="flex items-center gap-1.5">
                                    <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                    </svg>
                                    Sem cartão de crédito
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                    </svg>
                                    Suporte prioritário
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                    </svg>
                                    Cancele quando quiser
                                </span>
                            </div>
                        </FadeInSection>
                    </div>
                </section>

                {/* ═══════════════════════════════════════════════════
                    FOOTER
                   ═══════════════════════════════════════════════════ */}
                <footer className="bg-gray-900 text-gray-400 border-t border-gray-800">
                    <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
                        <div className="grid md:grid-cols-4 gap-12">
                            {/* Logo + descrição */}
                            <div className="md:col-span-2">
                                <Link href="/" className="flex items-center gap-2 mb-4">
                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cobalt-500 to-cobalt-700 flex items-center justify-center">
                                        <span className="text-white font-bold text-sm">R</span>
                                    </div>
                                    <span className="font-bold text-xl text-white">RestPro</span>
                                </Link>
                                <p className="text-sm text-gray-500 max-w-md leading-relaxed mb-6">
                                    Sistema de gestão completo para restaurantes. PDV, KDS em tempo real, 
                                    estoque inteligente, app garçom e relatórios financeiros — tudo em um só lugar.
                                </p>
                                <div className="flex gap-4">
                                    {['instagram', 'facebook', 'whatsapp'].map((social) => (
                                        <a
                                            key={social}
                                            href="#"
                                            className="w-10 h-10 rounded-full bg-gray-800 hover:bg-cobalt-600 flex items-center justify-center transition-colors"
                                        >
                                            <span className="sr-only">{social}</span>
                                            <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
                                            </svg>
                                        </a>
                                    ))}
                                </div>
                            </div>

                            {/* Produto */}
                            <div>
                                <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Produto</h4>
                                <ul className="space-y-3 text-sm">
                                    {['Funcionalidades', 'Preços', 'FAQ', 'Blog'].map((item) => (
                                        <li key={item}>
                                            <button onClick={() => scrollTo('features')} className="hover:text-white transition-colors">
                                                {item}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Contato */}
                            <div>
                                <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contato</h4>
                                <ul className="space-y-3 text-sm">

                                    <li className="flex items-center gap-2">
                                        <svg className="w-4 h-4 text-cobalt-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                                        </svg>
                                        Claudio Trajano
                                    </li>

                                    <li className="flex items-center gap-2">
                                        <svg className="w-4 h-4 text-cobalt-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                                        </svg>
                                        trajano75@hotmail.com.br
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <svg className="w-4 h-4 text-cobalt-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                                        </svg>
                                        (88) 99710-9630
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <svg className="w-4 h-4 text-cobalt-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                                        </svg>
                                        <span>Sobral, CE — Brasil</span>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
                            <p>&copy; {new Date().getFullYear()} RestPro. Todos os direitos reservados.</p>
                            <div className="flex gap-6">
                                <a href="#" className="hover:text-white transition-colors">Política de Privacidade</a>
                                <a href="#" className="hover:text-white transition-colors">Termos de Uso</a>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
