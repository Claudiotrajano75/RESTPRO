import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { Plus, Search, Image as ImageIcon } from 'lucide-react';

export default function CardapioIndex({ auth, itens }) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Fake items if empty
    const displayItens = itens?.length ? itens : [
        { id: 1, nome: 'Hambúrguer Clássico', descricao: 'Pão brioche, blend 160g, queijo cheddar, bacon, rúcula e maionese da casa.', preco: '32.90', categoria: 'Prato Principal' },
        { id: 2, nome: 'Batata Frita Rústica', descricao: 'Porção de 400g com páprica doce.', preco: '18.00', categoria: 'Acompanhamento' },
        { id: 3, nome: 'Suco de Laranja Natural', descricao: 'Copo 500ml', preco: '12.00', categoria: 'Bebida' },
    ];

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">Cardápio</h2>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-cobalt-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-cobalt-600 transition-colors flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> Novo Item
                    </button>
                </div>
            }
        >
            <Head title="Cardápio" />

            <div className="mb-6">
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar no cardápio..."
                        className="w-full pl-9 pr-4 py-2 rounded-lg border-gray-200 focus:border-cobalt-500 focus:ring-cobalt-500 text-sm"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {displayItens.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                        <div className="h-40 bg-gray-100 flex items-center justify-center border-b border-gray-50 relative group">
                            {item.imagem ? (
                                <img src={item.imagem} alt={item.nome} className="w-full h-full object-cover" />
                            ) : (
                                <ImageIcon className="w-10 h-10 text-gray-300" />
                            )}
                            <div className="absolute top-2 right-2 bg-white/90 backdrop-blur text-xs font-bold px-2 py-1 rounded text-gray-700 uppercase tracking-wider">
                                {item.categoria}
                            </div>
                        </div>
                        <div className="p-5 flex-1 flex flex-col">
                            <h3 className="font-bold text-lg text-gray-900 leading-tight mb-2">{item.nome}</h3>
                            <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{item.descricao}</p>
                            <div className="flex items-center justify-between mt-auto">
                                <span className="text-xl font-bold text-cobalt-700">R$ {parseFloat(item.preco).toFixed(2).replace('.', ',')}</span>
                                <button className="text-sm text-cobalt-600 font-medium hover:underline">Editar</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal Novo Item */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-900">Novo Item do Cardápio</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1">&times;</button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                                <input type="text" className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                                <textarea rows="3" className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"></textarea>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Preço (R$)</label>
                                    <input type="number" step="0.01" className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                                    <select className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500">
                                        <option>Prato Principal</option>
                                        <option>Acompanhamento</option>
                                        <option>Bebida</option>
                                        <option>Sobremesa</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Foto (URL / Upload)</label>
                                <input type="file" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-cobalt-50 file:text-cobalt-700 hover:file:bg-cobalt-100 transition-colors" />
                            </div>
                        </div>
                        <div className="px-6 py-4 bg-gray-50 flex justify-end gap-3 rounded-b-xl border-t border-gray-100">
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancelar</button>
                            <button onClick={() => {
                                setIsModalOpen(false);
                                const container = document.getElementById('toast-container');
                                if (container) {
                                    const toast = document.createElement('div');
                                    toast.className = 'bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-in slide-in-from-right-8';
                                    toast.innerHTML = '<span>✅ Item adicionado ao cardápio!</span>';
                                    container.appendChild(toast);
                                    setTimeout(() => toast.remove(), 3000);
                                }
                            }} className="px-4 py-2 bg-cobalt-600 text-white font-medium hover:bg-cobalt-700 rounded-lg transition-colors shadow-sm">
                                Salvar Item
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
