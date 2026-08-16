import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import { 
    ChefHat, Plus, Trash2, Scale, Calculator, 
    ArrowLeft, Edit2
} from 'lucide-react';

export default function FichaTecnica({ auth, fichas, produtos, ingredientes }) {
    const [selectedProduct, setSelectedProduct] = useState(produtos?.[0]?.id || null);
    const [isAddModal, setIsAddModal] = useState(false);
    const [newIngredient, setNewIngredient] = useState({
        ingrediente_id: '',
        quantidade: 1
    });

    const product = produtos?.find(p => p.id === selectedProduct);
    const productFichas = fichas?.[selectedProduct] || [];
    
    const custoTotal = productFichas.reduce((acc, f) => {
        return acc + (Number(f.quantidade) * Number(f.ingrediente?.custo_unitario || 0));
    }, 0);

    const margem = product?.preco > 0 && custoTotal > 0 
        ? ((product.preco - custoTotal) / product.preco) * 100 
        : 0;

    const handleAddIngredient = (e) => {
        e.preventDefault();
        router.post(route('ficha.tecnica.store'), {
            produto_id: selectedProduct,
            ingrediente_id: newIngredient.ingrediente_id,
            quantidade: newIngredient.quantidade,
        }, {
            onSuccess: () => {
                setIsAddModal(false);
                setNewIngredient({ ingrediente_id: '', quantidade: 1 });
                router.reload({ only: ['fichas'] });
            }
        });
    };

    const confirm = useConfirm();

    const handleRemoveIngredient = async (ficha) => {
        const confirmed = await confirm({
            title: 'Remover Ingrediente',
            message: 'Remover este ingrediente da ficha técnica?',
            confirmText: 'Remover',
            variant: 'danger',
        });
        if (confirmed) {
            router.delete(route('ficha.tecnica.destroy', ficha.id), {
                onSuccess: () => router.reload({ only: ['fichas'] })
            });
        }
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => router.visit(route('estoque.index'))}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5 text-gray-500" />
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="bg-cobalt-100 p-2 rounded-xl">
                                <ChefHat className="w-5 h-5 text-cobalt-600" />
                            </div>
                            <div>
                                <h2 className="font-semibold text-xl text-gray-800">Ficha Técnica</h2>
                                <p className="text-sm text-gray-500">Custo e margem de produtos</p>
                            </div>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Ficha Técnica" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Selecione o Produto</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {produtos?.map(p => (
                                <button
                                    key={p.id}
                                    onClick={() => setSelectedProduct(p.id)}
                                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                                        selectedProduct === p.id
                                            ? 'border-cobalt-500 bg-cobalt-50'
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg ${
                                            selectedProduct === p.id ? 'bg-cobalt-100' : 'bg-gray-100'
                                        }`}>
                                            <ChefHat className={`w-4 h-4 ${
                                                selectedProduct === p.id ? 'text-cobalt-600' : 'text-gray-400'
                                            }`} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-gray-900 truncate">{p.nome}</p>
                                            <p className="text-sm text-emerald-600">R$ {Number(p.preco).toFixed(2).replace('.', ',')}</p>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {selectedProduct && product && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-cobalt-50 to-transparent">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">{product.nome}</h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {product.categoria?.nome || 'Sem categoria'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setIsAddModal(true)}
                                        className="px-4 py-2 bg-cobalt-600 text-white font-medium rounded-lg hover:bg-cobalt-700 transition-colors flex items-center gap-2"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Adicionar Ingrediente
                                    </button>
                                </div>
                            </div>

                            {productFichas.length > 0 ? (
                                <div className="divide-y divide-gray-100">
                                    {productFichas.map(ficha => (
                                        <div key={ficha.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                                            <div className="flex items-center gap-4">
                                                <div className="bg-gray-100 p-2 rounded-lg">
                                                    <Scale className="w-5 h-5 text-gray-500" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">
                                                        {ficha.ingrediente?.nome || 'N/A'}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {Number(ficha.quantidade).toFixed(3)} {ficha.ingrediente?.unidade_medida}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-right">
                                                    <p className="font-semibold text-emerald-600">
                                                        R$ {(Number(ficha.quantidade) * Number(ficha.ingrediente?.custo_unitario || 0)).toFixed(2).replace('.', ',')}
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        R$ {Number(ficha.ingrediente?.custo_unitario || 0).toFixed(2).replace('.', ',')} / {ficha.ingrediente?.unidade_medida}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleRemoveIngredient(ficha)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-12 text-center">
                                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Scale className="w-8 h-8 text-gray-300" />
                                    </div>
                                    <h4 className="font-medium text-gray-900 mb-1">Sem ingredientes</h4>
                                    <p className="text-sm text-gray-500 mb-4">
                                        Adicione ingredientes para calcular o custo deste produto.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="space-y-6">
                    {selectedProduct && product && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-6">
                            <div className="flex items-center gap-2 mb-6">
                                <Calculator className="w-5 h-5 text-cobalt-600" />
                                <h3 className="font-bold text-gray-900">Análise de Custo</h3>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                    <span className="text-gray-500">Preço de Venda</span>
                                    <span className="font-bold text-gray-900">
                                        R$ {Number(product.preco).toFixed(2).replace('.', ',')}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                    <span className="text-gray-500">Custo Total (CMV)</span>
                                    <span className="font-bold text-orange-600">
                                        R$ {custoTotal.toFixed(2).replace('.', ',')}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                    <span className="text-gray-500">Lucro Bruto</span>
                                    <span className={`font-bold ${(product.preco - custoTotal) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        R$ {(product.preco - custoTotal).toFixed(2).replace('.', ',')}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center py-3 bg-cobalt-50 rounded-xl px-4 -mx-4">
                                    <span className="font-medium text-cobalt-700">Margem de Lucro</span>
                                    <span className={`font-bold text-lg ${margem >= 30 ? 'text-green-600' : margem >= 15 ? 'text-orange-600' : 'text-red-600'}`}>
                                        {margem.toFixed(1)}%
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                                <p className="text-xs text-gray-500 text-center">
                                    {margem >= 30 
                                        ? 'Margem excelente! Produto saudável financeiramente.'
                                        : margem >= 15 
                                        ? 'Margem aceitável. Considere ajustar preços.'
                                        : 'Margem baixa! Reveja custos ou aumente preços.'}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {isAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="bg-cobalt-100 p-2 rounded-xl">
                                    <Plus className="w-5 h-5 text-cobalt-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Adicionar Ingrediente</h3>
                                    <p className="text-sm text-gray-500">{product?.nome}</p>
                                </div>
                            </div>
                            <button onClick={() => setIsAddModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                        </div>
                        <form onSubmit={handleAddIngredient} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Ingrediente</label>
                                <select
                                    required
                                    value={newIngredient.ingrediente_id}
                                    onChange={(e) => setNewIngredient({...newIngredient, ingrediente_id: e.target.value})}
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                >
                                    <option value="">Selecione...</option>
                                    {ingredientes?.map(i => (
                                        <option key={i.id} value={i.id}>
                                            {i.nome} - R$ {Number(i.custo_unitario || 0).toFixed(2).replace('.', ',')} / {i.unidade_medida}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Quantidade por Porção
                                </label>
                                <input
                                    type="number"
                                    step="0.001"
                                    min="0.001"
                                    required
                                    value={newIngredient.quantidade}
                                    onChange={(e) => setNewIngredient({...newIngredient, quantidade: e.target.value})}
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-cobalt-500 focus:ring-cobalt-500"
                                />
                                {newIngredient.ingrediente_id && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        Custo: R$ {(Number(newIngredient.quantidade) * Number(ingredientes?.find(i => i.id === newIngredient.ingrediente_id)?.custo_unitario || 0)).toFixed(2).replace('.', ',')}
                                    </p>
                                )}
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModal(false)}
                                    className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-cobalt-600 text-white font-medium hover:bg-cobalt-700 rounded-lg transition-colors"
                                >
                                    Adicionar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
