import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Building2,
    CreditCard,
    Settings,
    LogOut,
    ChevronRight,
    UserCog,
    Shield,
} from 'lucide-react';

export default function SuperAdminLayout({ user, header, children }) {
    const { url } = usePage();

    const navItems = [
        { name: 'Dashboard', icon: LayoutDashboard, href: route('superadmin.dashboard'), active: url === '/superadmin/dashboard' },
        { name: 'Empresas', icon: Building2, href: route('empresas.index'), active: url.startsWith('/superadmin/empresas') },
        { name: 'Planos', icon: CreditCard, href: route('planos.index'), active: url.startsWith('/superadmin/planos') },
        { name: 'Usuários', icon: UserCog, href: route('superadmin.usuarios.index'), active: url.startsWith('/superadmin/usuarios') },
        { name: 'Configurações', icon: Settings, href: route('superadmin.configuracoes.index'), active: url.startsWith('/superadmin/configuracoes') && !url.startsWith('/superadmin/auditoria') },
        { name: 'Logs', icon: Shield, href: route('superadmin.auditoria.index'), active: url.startsWith('/superadmin/auditoria') },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-full">
                <div className="h-16 flex items-center px-6 border-b border-slate-700">
                    <span className="font-bold text-xl text-cobalt-400">RestPro Admin</span>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                                    item.active
                                        ? 'bg-cobalt-600 text-white'
                                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                }`}
                            >
                                <Icon className="w-5 h-5" />
                                <span className="font-medium">{item.name}</span>
                                {item.active && <ChevronRight className="w-4 h-4 ml-auto" />}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <div className="flex items-center gap-3 px-2 mb-3">
                        <div className="w-8 h-8 rounded-full bg-cobalt-600 flex items-center justify-center text-sm font-bold">
                            {user?.name?.charAt(0) || 'S'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{user?.name}</p>
                            <p className="text-xs text-slate-400 truncate">Super Admin</p>
                        </div>
                    </div>
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-red-400 hover:bg-slate-800 hover:text-red-300 transition-colors text-sm"
                    >
                        <LogOut className="w-4 h-4" />
                        <span>Sair</span>
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64">
                {header && (
                    <header className="bg-white shadow-sm border-b border-gray-200 py-4 px-8">
                        {header}
                    </header>
                )}
                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
