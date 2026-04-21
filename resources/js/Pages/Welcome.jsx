import { Head, Link } from '@inertiajs/react';

export default function Welcome({ auth, canLogin, canRegister }) {
    return (
        <>
            <Head title="Bem-vindo ao RestPro" />
            <div className="min-h-screen bg-[#F8F9FA] font-sans selection:bg-cobalt-500 selection:text-white">
                <header className="fixed top-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 z-50 flex items-center justify-between px-6 md:px-12">
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-2xl text-cobalt-700">RestPro</span>
                    </div>

                    <nav className="hidden md:flex items-center gap-8">
                        {[
                            { label: 'Dashboard', routeName: 'dashboard' },
                            { label: 'Pedidos', routeName: 'pedidos.index' },
                            { label: 'Mesas', routeName: 'mesas.index' },
                            { label: 'Cardápio', routeName: 'cardapio.index' },
                            { label: 'Estoque', routeName: 'estoque.index' },
                            { label: 'Relatórios', routeName: 'relatorios.index' },
                        ].map((item) => (
                            <Link
                                key={item.label}
                                href={route(item.routeName)}
                                className="text-gray-700 font-medium hover:text-cobalt-700 transition-colors"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-4">
                        {auth?.user ? (
                            <Link
                                href={route('dashboard')}
                                className="font-semibold text-gray-600 hover:text-gray-900 focus:outline focus:outline-2 focus:rounded-sm focus:outline-red-500"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className="font-medium text-gray-700 hover:text-cobalt-700 transition"
                                >
                                    Log in
                                </Link>

                                {canRegister && (
                                    <Link
                                        href={route('register')}
                                        className="font-medium px-4 py-2 bg-cobalt-100 text-cobalt-700 rounded-lg hover:bg-cobalt-200 transition"
                                    >
                                        Register
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                </header>

                <main className="pt-32 pb-16 px-6 md:px-12 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[80vh] text-center">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6 max-w-4xl tracking-tight">
                        Otimize a gestão do seu <span className="text-transparent bg-clip-text bg-gradient-to-r from-cobalt-600 to-cobalt-400">restaurante</span>
                    </h1>
                    <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl leading-relaxed">
                        Um sistema completo para gerenciar mesas, pedidos na cozinha e bar, com controle de estoque integrado. Feito sob medida para gerentes e donos exigentes.
                    </p>
                    <Link
                        href={route('register')}
                        className="bg-cobalt-600 text-white px-8 py-4 rounded-full text-lg font-medium shadow-lg hover:shadow-xl hover:scale-105 hover:bg-cobalt-700 transition-all duration-200"
                    >
                        Começar Agora
                    </Link>

                    {/* Preview Image/Mockup */}
                    <div className="mt-20 w-full max-w-5xl rounded-2xl bg-white p-2 shadow-2xl border border-gray-100 rotate-1 hover:rotate-0 transition-transform duration-500 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-tr from-cobalt-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="aspect-[16/9] w-full bg-gray-50 rounded-xl flex items-center justify-center flex-col gap-4 text-gray-400 border border-gray-100">
                            <span className="text-cobalt-500 font-semibold text-xl">Dashboard Interface Preview</span>
                            <p className="text-sm">Design System: Minimal & Professional</p>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
