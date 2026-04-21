import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, Link } from '@inertiajs/react';
import { Package, Tag, Users, Archive, ArrowRight } from 'lucide-react';

const cadastros = [
    {
        titulo: 'Produtos',
        descricao: 'Gerencie os itens do seu cardápio',
        icon: Package,
        rota: 'cadastros.produtos.index',
        cor: 'bg-cobalt-500'
    },
    {
        titulo: 'Categorias',
        descricao: 'Organize seus produtos por categoria',
        icon: Tag,
        rota: 'cadastros.categorias.index',
        cor: 'bg-emerald-500'
    },
    {
        titulo: 'Mesas',
        descricao: 'Cadastro e gestão de mesas',
        icon: Users,
        rota: 'mesas.index',
        cor: 'bg-amber-500'
    },
    {
        titulo: 'Estoque',
        descricao: 'Controle de estoque e inventário',
        icon: Archive,
        rota: 'estoque.index',
        cor: 'bg-purple-500'
    }
];

export default function CadastrosIndex({ auth }) {
    return (
        <DashboardLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">Cadastros</h2>
            }
        >
            <Head title="Cadastros" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cadastros.map((item) => (
                    <Link
                        key={item.titulo}
                        href={route(item.rota)}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md hover:border-cobalt-200 transition-all group"
                    >
                        <div className="flex items-start gap-4">
                            <div className={`${item.cor} p-4 rounded-xl text-white`}>
                                <item.icon className="w-8 h-8" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-bold text-gray-900">{item.titulo}</h3>
                                    <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-cobalt-500 group-hover:translate-x-1 transition-all" />
                                </div>
                                <p className="text-gray-500 mt-1">{item.descricao}</p>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </DashboardLayout>
    );
}
