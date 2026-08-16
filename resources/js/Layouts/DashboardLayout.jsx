import { Link, usePage, router } from '@inertiajs/react';
import {
    LayoutDashboard, SquareKanban, Utensils, Book, Package, BarChart, Settings, LogOut, FolderOpen, ChevronDown,
    ArrowUpDown, Scissors, ChefHat, Layers, UtensilsCrossed, Calendar, Download, X, Users, Calculator, Printer, ShoppingBasket, Building, XCircle, History, Wallet, CreditCard, Armchair, QrCode, ChevronsUpDown, TrendingUp, CircleDollarSign, ArrowDownCircle, Activity, Wine
} from 'lucide-react';
import { useState, useEffect } from 'react';
import Dropdown from '@/Components/Dropdown';
import ToastContainer from '@/Components/Toast';
import { PageLoader } from '@/Components/Skeleton';
import ErrorBoundary from '@/Components/ErrorBoundary';

export default function DashboardLayout({ user, header, children }) {
    const { url, props } = usePage();
    const currentUser = user || props.auth?.user;

    const empresa = props.empresa || {};
    const empresaNome = empresa.nome || 'RestPro';
    const empresaLogo = empresa.logo || null;
    const empresaTelefone = empresa.telefone || '';

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [mesasOpen, setMesasOpen] = useState(url.startsWith('/mesas'));
    const [cadastrosOpen, setCadastrosOpen] = useState(url.startsWith('/cadastros'));
    const [estoqueOpen, setEstoqueOpen] = useState(url.startsWith('/estoque') || url.startsWith('/ficha') || url.startsWith('/movimentacoes'));
    const [relatoriosOpen, setRelatoriosOpen] = useState(url.startsWith('/relatorios'));
    const [financeiroOpen, setFinanceiroOpen] = useState(url.startsWith('/financeiro'));
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [showInstallPrompt, setShowInstallPrompt] = useState(false);

    useEffect(() => {
        if ('serviceWorker' in navigator) {
            // Forca o update do SW para que o service-worker.js atual
            // (que se auto-desregistra) substitua versoes antigas que
            // cacheavam HTML com token CSRF velho (causa do 419).
            navigator.serviceWorker.getRegistrations().then((regs) => {
                regs.forEach((reg) => reg.update());
            });
            // Registra o SW atual para que ele possa se auto-desregistrar.
            navigator.serviceWorker.register('/service-worker.js');
        }

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
            setShowInstallPrompt(true);
        });
    }, []);

    const handleInstall = async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            setShowInstallPrompt(false);
        }
        setDeferredPrompt(null);
    };

    const navItems = [
        { name: 'Visão Geral', icon: LayoutDashboard, href: route('dashboard'), active: url === '/dashboard' },
        { name: 'Mesas', icon: Utensils, href: route('mesas.index'), active: url.startsWith('/mesas') && !url.startsWith('/mesas/qrcodes') },
        { name: 'Caixa', icon: Wallet, href: route('caixa.index'), active: url.startsWith('/caixa') },
        { name: 'Pedidos', icon: SquareKanban, href: route('pedidos.index'), active: url.startsWith('/pedidos') },
        { name: 'Balcão', icon: ShoppingBasket, href: route('balcao.index'), active: url.startsWith('/balcao') },
        { name: 'Reservas', icon: Calendar, href: route('reservas.index'), active: url.startsWith('/reservas') },
        { name: 'Auditoria', icon: History, href: route('auditoria.index'), active: url.startsWith('/auditoria') },
        { name: 'Impressão', icon: Printer, href: route('impressao.index'), active: url.startsWith('/impressao') },
        { name: 'Assinatura', icon: CreditCard, href: route('assinatura.index'), active: url.startsWith('/assinatura') },
        { name: 'Gerenciar QR Codes', icon: QrCode, href: route('mesas.qrcode.gerenciar'), active: url.startsWith('/mesas/qrcodes') },
    ];

    const relatoriosItems = [
        { name: 'Geral', icon: BarChart, href: route('relatorios.index'), active: url === '/relatorios' },
        { name: 'Vendas', icon: BarChart, href: route('relatorios.vendas'), active: url.startsWith('/relatorios/vendas') },
        { name: 'Produtos', icon: UtensilsCrossed, href: route('relatorios.produtos'), active: url.startsWith('/relatorios/produtos') },
        { name: 'Garçons', icon: Users, href: route('relatorios.garcons'), active: url.startsWith('/relatorios/garcons') },
        { name: 'Cancelados', icon: XCircle, href: route('relatorios.cancelados'), active: url.startsWith('/relatorios/cancelados') },
    ];

    const cadastrosItems = [
        { name: 'Produtos', icon: UtensilsCrossed, href: route('cadastros.produtos.index'), active: url === '/cadastros/produtos' },
        { name: 'Categorias', icon: Layers, href: route('cadastros.categorias.index'), active: url === '/cadastros/categorias' },
        { name: 'Clientes', icon: Users, href: route('clientes.index'), active: url === '/clientes' },
        { name: 'Setores', icon: Printer, href: route('cadastros.setores.index'), active: url === '/cadastros/setores' },
    ];

    const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
    const activeTipoEstoque = searchParams.get('tipo') || 'todos';

    const estoqueItems = [
        { name: 'Ingredientes', icon: Package, href: route('estoque.index'), active: url === '/estoque' && activeTipoEstoque === 'todos' },
        { name: 'Bebidas', icon: Wine, href: route('estoque.index', { tipo: 'bebida' }), active: url === '/estoque' && activeTipoEstoque === 'bebida' },
        { name: 'Ficha Técnica', icon: ChefHat, href: route('ficha.tecnica.index'), active: url.startsWith('/ficha') },
        { name: 'Movimentações', icon: ArrowUpDown, href: route('movimentacoes.index'), active: url.startsWith('/movimentacoes') },
    ];

    const financeiroItems = [
        { name: 'Dashboard', icon: TrendingUp, href: route('financeiro.index'), active: url === '/financeiro' },
        { name: 'Contas a Pagar', icon: ArrowDownCircle, href: route('financeiro.contas'), active: url.startsWith('/financeiro/contas-pagar') },
        { name: 'Fluxo de Caixa', icon: Activity, href: route('financeiro.fluxo'), active: url.startsWith('/financeiro/fluxo-caixa') },
        { name: 'DRE', icon: Calculator, href: route('dre.index'), active: url.startsWith('/dre') },
    ];

    return (
        <div className="min-h-screen bg-[#F8F9FA] flex md:flex-row flex-col font-sans">
            {/* Sidebar Desktop */}
            <aside className="hidden md:flex flex-col w-64 bg-gradient-to-b from-zinc-900 via-zinc-900 to-zinc-800 text-white fixed h-full z-40 ease-in-out duration-300">
                <div className="h-24 flex items-center px-4 border-b border-zinc-700/50">
                    {empresaLogo ? (
                        <div className="flex items-center gap-3">
                            <img
                                src={empresaLogo}
                                alt="Logo"
                                className="w-14 h-14 object-contain rounded-lg"
                            />
                            <div className="flex flex-col">
                                <span className="font-bold text-lg leading-tight">{empresaNome}</span>
                                {empresaTelefone && (
                                    <span className="text-xs text-zinc-400">{empresaTelefone}</span>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="w-full">
                            <span className="font-bold text-2xl text-cobalt-400">{empresaNome}</span>
                        </div>
                    )}
                </div>


                <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto sidebar-scrollbar">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${item.active ? 'bg-cobalt-600 text-white shadow-sm' : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                                    }`}
                            >
                                <Icon className="w-5 h-5" />
                                <span className="font-medium">{item.name}</span>
                            </Link>
                        );
                    })}



                    <div className="pt-4">
                        <button
                            onClick={() => setEstoqueOpen(!estoqueOpen)}
                            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-colors ${url.startsWith('/estoque') || url.startsWith('/ficha') || url.startsWith('/movimentacoes') ? 'bg-cobalt-600 text-white shadow-sm' : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <Package className="w-5 h-5" />
                                <span className="font-medium">Estoque</span>
                            </div>
                            <ChevronDown className={`w-4 h-4 transition-transform ${estoqueOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {estoqueOpen && (
                            <div className="ml-4 mt-2 space-y-1">
                                {estoqueItems.map((item) => (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-sm ${item.active ? 'bg-cobalt-500/20 text-cobalt-400' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                                            }`}
                                    >
                                        {item.name === 'Ingredientes' && <Package className="w-4 h-4" />}
                                        {item.name === 'Bebidas' && <Wine className="w-4 h-4" />}
                                        {item.name === 'Ficha Técnica' && <ChefHat className="w-4 h-4" />}
                                        {item.name === 'Movimentações' && <ArrowUpDown className="w-4 h-4" />}
                                        <span>{item.name}</span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="pt-4">
                        <button
                            onClick={() => setCadastrosOpen(!cadastrosOpen)}
                            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-colors ${url.startsWith('/cadastros') ? 'bg-cobalt-600 text-white shadow-sm' : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <FolderOpen className="w-5 h-5" />
                                <span className="font-medium">Cadastros</span>
                            </div>
                            <ChevronDown className={`w-4 h-4 transition-transform ${cadastrosOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {cadastrosOpen && (
                            <div className="ml-4 mt-2 space-y-1">
                                {cadastrosItems.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-sm ${item.active ? 'bg-cobalt-500/20 text-cobalt-400' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                                                }`}
                                        >
                                            <Icon className="w-4 h-4" />
                                            <span>{item.name}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Financeiro */}
                    <div className="pt-4">
                        <button
                            onClick={() => setFinanceiroOpen(!financeiroOpen)}
                            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-colors ${url.startsWith('/financeiro') || url.startsWith('/dre') ? 'bg-cobalt-600 text-white shadow-sm' : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <CircleDollarSign className="w-5 h-5" />
                                <span className="font-medium">Financeiro</span>
                            </div>
                            <ChevronDown className={`w-4 h-4 transition-transform ${financeiroOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {financeiroOpen && (
                            <div className="ml-4 mt-2 space-y-1">
                                {financeiroItems.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-sm ${item.active ? 'bg-cobalt-500/20 text-cobalt-400' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                                                }`}
                                        >
                                            <Icon className="w-4 h-4" />
                                            <span>{item.name}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Relatórios */}
                    <div className="pt-4">
                        <button
                            onClick={() => setRelatoriosOpen(!relatoriosOpen)}
                            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-colors ${url.startsWith('/relatorios') ? 'bg-cobalt-600 text-white shadow-sm' : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <BarChart className="w-5 h-5" />
                                <span className="font-medium">Relatórios</span>
                            </div>
                            <ChevronDown className={`w-4 h-4 transition-transform ${relatoriosOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {relatoriosOpen && (
                            <div className="ml-4 mt-2 space-y-1">
                                {relatoriosItems.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-sm ${item.active ? 'bg-cobalt-500/20 text-cobalt-400' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                                                }`}
                                        >
                                            <Icon className="w-4 h-4" />
                                            <span>{item.name}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </nav>

                <div className="p-4 border-t border-zinc-800/50">
                    <Dropdown>
                        <Dropdown.Trigger>
                            <button className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-800 transition-all duration-200 group text-left">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cobalt-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg group-hover:scale-105 transition-transform">
                                    {currentUser?.name?.charAt(0) || 'U'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-white truncate">{currentUser?.name}</p>
                                    <p className="text-xs text-zinc-400 truncate">{currentUser?.email}</p>
                                </div>
                                <ChevronsUpDown className="w-4 h-4 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                            </button>
                        </Dropdown.Trigger>

                        <Dropdown.Content 
                            align="right" 
                            width="48" 
                            className="bottom-full mb-2 mt-0 origin-bottom" 
                            contentClasses="py-2 bg-zinc-900 border border-zinc-800 shadow-2xl rounded-xl"
                        >
                            <div className="px-4 py-2 border-b border-zinc-800 mb-1">
                                <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Minha Conta</p>
                            </div>
                            <Dropdown.Link 
                                href={route('configuracoes.index')} 
                                className="text-zinc-300 hover:bg-zinc-800 hover:text-white flex items-center gap-2 px-4 py-2"
                            >
                                <Settings className="w-4 h-4" />
                                <span>Configurações</span>
                            </Dropdown.Link>
                            <Dropdown.Link 
                                href={route('logout')} 
                                method="post" 
                                as="button" 
                                className="text-red-400 hover:bg-red-500/10 hover:text-red-300 flex items-center gap-2 w-full text-left px-4 py-2"
                            >
                                <LogOut className="w-4 h-4" />
                                <span>Sair da Conta</span>
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>
                </div>
            </aside>

            {/* Mobile Header Base */}
            <div className="md:hidden flex items-center justify-between bg-zinc-900 text-white px-4 py-4 z-50 fixed w-full top-0">
                <span className="font-bold text-xl text-cobalt-400">{empresaNome}</span>
                <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}></path></svg>
                </button>
            </div>

            {/* Mobile Menu Dropdown */}
            {isMobileMenuOpen && (
                <div className="md:hidden fixed inset-0 z-40 bg-zinc-900 pt-16 overflow-y-auto sidebar-scrollbar">
                    <nav className="px-4 py-6 space-y-2">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${item.active ? 'bg-cobalt-600 text-white' : 'text-zinc-300'
                                        }`}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            );
                        })}

                        <div className="pt-4 border-t border-zinc-800 mt-4">
                            <p className="px-4 py-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Estoque</p>
                            {estoqueItems.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${item.active ? 'bg-cobalt-600 text-white' : 'text-zinc-300'
                                        }`}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    {item.name === 'Ingredientes' && <Package className="w-5 h-5" />}
                                    {item.name === 'Bebidas' && <Wine className="w-5 h-5" />}
                                    {item.name === 'Ficha Técnica' && <ChefHat className="w-5 h-5" />}
                                    {item.name === 'Movimentações' && <ArrowUpDown className="w-5 h-5" />}
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            ))}
                        </div>

                        <div className="pt-4 border-t border-zinc-800 mt-4">
                            <p className="px-4 py-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Cadastros</p>
                            {cadastrosItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${item.active ? 'bg-cobalt-600 text-white' : 'text-zinc-300'
                                            }`}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        <Icon className="w-5 h-5" />
                                        <span className="font-medium">{item.name}</span>
                                    </Link>
                                );
                            })}
                        </div>

                        <div className="pt-4 border-t border-zinc-800 mt-4">
                            <p className="px-4 py-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Financeiro</p>
                            {financeiroItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${item.active ? 'bg-cobalt-600 text-white' : 'text-zinc-300'
                                            }`}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        <Icon className="w-5 h-5" />
                                        <span className="font-medium">{item.name}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </nav>
                </div>
            )}

            {/* Main Content Area */}
            <main className="flex-1 md:ml-64 mt-16 md:mt-0 flex flex-col min-h-screen">
                {header && (
                    <header className="bg-white shadow-sm border-b border-gray-100 py-6 px-4 sm:px-6 lg:px-8">
                        {header}
                    </header>
                )}
                <div className="flex-1 p-4 sm:p-6 lg:p-8">
                    <ErrorBoundary>
                        {children}
                    </ErrorBoundary>
                </div>
            </main>

            <PageLoader />
            <ToastContainer />

            {showInstallPrompt && (
                <div className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 bg-gradient-to-r from-cobalt-600 to-indigo-600 text-white rounded-2xl p-4 shadow-2xl z-50 animate-slide-up">
                    <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                            <Download className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-lg">Instalar {empresaNome}</h3>
                            <p className="text-sm text-white/80 mt-1">Instale no seu celular para acesso rápido</p>
                        </div>
                        <button
                            onClick={() => setShowInstallPrompt(false)}
                            className="text-white/60 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <button
                        onClick={handleInstall}
                        className="w-full mt-4 bg-white text-cobalt-600 font-bold py-3 rounded-xl hover:bg-white/90 transition-colors"
                    >
                        Instalar Agora
                    </button>
                </div>
            )}
        </div>
    );
}
