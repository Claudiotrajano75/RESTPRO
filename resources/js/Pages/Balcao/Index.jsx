import { useState } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { X, ShoppingCart, Plus, Minus, Trash2, QrCode, CreditCard, Banknote, Printer, Check, Home } from 'lucide-react';
import ComandaPrintModal from '@/Components/ComandaPrintModal';

export default function BalcaoIndex({ auth, cardapio, categorias, ultimoPedido }) {
    const [printModalOpen, setPrintModalOpen] = useState(false);
    const [busca, setBusca] = useState('');
    const [categoriaAtiva, setCategoriaAtiva] = useState('Todos');
    const [carrinho, setCarrinho] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formaPagamento, setFormaPagamento] = useState('pix');
    const [taxaHabilitada, setTaxaHabilitada] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const produtosFiltrados = cardapio?.filter(item => {
        const matchBusca = item.nome.toLowerCase().includes(busca.toLowerCase());
        const nomeCategoria = item.categoria?.nome || item.categoria || '';
        const matchCategoria = categoriaAtiva === 'Todos' || nomeCategoria === categoriaAtiva;
        return matchBusca && matchCategoria;
    }) || [];

    const subtotal = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
    const taxaServico = taxaHabilitada ? subtotal * 0.10 : 0;
    const total = subtotal + taxaServico;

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

    const confirmarVenda = () => {
        setShowConfirm(true);
    };

    const finalizarVenda = () => {
        setLoading(true);
        setShowConfirm(false);
        
        router.post(route('balcao.finalizar'), {
            itens: carrinho,
            forma_pagamento: formaPagamento,
            taxa_servico: taxaServico,
        }, {
            onSuccess: () => {
                setLoading(false);
                setCarrinho([]);
            }
        });
    };

    const formasPagamento = [
        { id: 'pix', label: 'PIX', icon: QrCode },
        { id: 'cartao_credito', label: 'Crédito', icon: CreditCard },
        { id: 'cartao_debito', label: 'Débito', icon: CreditCard },
        { id: 'dinheiro', label: 'Dinheiro', icon: Banknote },
    ];

    return (
        <div className="h-screen bg-gray-100 flex flex-col">
            <Head title="Balcão - Venda Rápida" />

            {/* Header */}
            <div className="bg-white border-b px-4 py-2 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <Link href="/dashboard" className="p-1 hover:bg-gray-100 rounded" title="Voltar ao Painel">
                        <Home className="w-4 h-4 text-gray-600" />
                    </Link>
                    <h1 className="font-bold text-lg">BALCÃO</h1>
                    <button
                        onClick={() => setPrintModalOpen(true)}
                        className="px-2 py-1 bg-gray-800 text-white text-xs rounded flex items-center gap-1"
                    >
                        <Printer className="w-3 h-3" />
                        Comandas
                    </button>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500">{carrinho.length} itens</span>
                    <span className="font-bold text-green-600">R$ {total.toFixed(2)}</span>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* Produtos - Esquerda */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Busca e Categorias */}
                    <div className="bg-white border-b p-3 shrink-0">
                        <input
                            type="text"
                            placeholder="Buscar produto..."
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                            className="w-full px-3 py-1.5 border rounded-lg text-sm mb-2"
                        />
                        <div className="flex gap-2 overflow-x-auto">
                            <button
                                onClick={() => setCategoriaAtiva('Todos')}
                                className={`px-3 py-1 rounded-full text-xs ${categoriaAtiva === 'Todos' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}
                            >
                                Todos
                            </button>
                            {categorias?.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => setCategoriaAtiva(cat.nome)}
                                    className={`px-3 py-1 rounded-full text-xs ${categoriaAtiva === cat.nome ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}
                                >
                                    {cat.nome}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Grid de Produtos com scroll */}
                    <div className="flex-1 overflow-y-auto p-3">
                        <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
                            {produtosFiltrados.map(produto => (
                                <button
                                    key={produto.id}
                                    onClick={() => adicionarItem(produto)}
                                    className="relative bg-white p-2 rounded-lg border hover:border-blue-400 transition-all flex flex-col items-center"
                                >
                                    {produto.imagem ? (
                                        <img 
                                            src={`/${produto.imagem}`} 
                                            alt={produto.nome}
                                            className="w-10 h-10 object-cover rounded-full mb-1"
                                        />
                                    ) : (
                                        <div className="text-xl mb-1">🍽️</div>
                                    )}
                                    {produto.tipo === 'combo' && (
                                        <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                                            COMBO
                                        </span>
                                    )}
                                    <div className="font-medium text-xs text-center truncate w-full">{produto.nome}</div>
                                    <div className="text-blue-600 font-bold text-sm">R$ {parseFloat(produto.preco).toFixed(2)}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Carrinho - Direita */}
                <div className="w-72 bg-white border-l flex flex-col shrink-0">
                    <div className="p-3 border-b font-bold text-center">CARRINHO</div>

                    {/* Itens do Carrinho */}
                    <div className="flex-1 overflow-y-auto p-2">
                        {carrinho.length === 0 ? (
                            <div className="text-center text-gray-400 py-8 text-sm">Nenhum item</div>
                        ) : (
                            <div className="space-y-2">
                                {carrinho.map(item => (
                                    <div key={item.item_id} className="flex items-center gap-1 bg-gray-50 p-2 rounded">
                                        <span className="font-bold text-lg w-6">{item.quantidade}x</span>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-xs truncate">{item.nome}</div>
                                        </div>
                                        <button onClick={() => atualizarQuantidade(item.item_id, -1)} className="w-5 h-5 bg-gray-200 rounded text-xs">-</button>
                                        <button onClick={() => atualizarQuantidade(item.item_id, 1)} className="w-5 h-5 bg-gray-200 rounded text-xs">+</button>
                                        <button onClick={() => removerItem(item.item_id)} className="text-red-500"><Trash2 className="w-3 h-3" /></button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Totais */}
                    <div className="border-t p-2 text-sm">
                        <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span>R$ {subtotal.toFixed(2)}</span>
                        </div>
                        {taxaServico > 0 && (
                            <div className="flex justify-between text-gray-500 text-xs">
                                <span>Taxa 10%</span>
                                <span>R$ {taxaServico.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="flex justify-between font-bold text-lg mt-1">
                            <span>Total</span>
                            <span className="text-green-600">R$ {total.toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Botões Pagamento */}
                    <div className="border-t p-2 space-y-2">
                        <div className="grid grid-cols-4 gap-1">
                            {formasPagamento.map(forma => {
                                const Icon = forma.icon;
                                return (
                                    <button
                                        key={forma.id}
                                        onClick={() => setFormaPagamento(forma.id)}
                                        className={`py-1.5 rounded text-xs flex flex-col items-center ${
                                            formaPagamento === forma.id ? 'bg-blue-500 text-white' : 'bg-gray-100'
                                        }`}
                                    >
                                        <Icon className="w-3 h-3" />
                                        {forma.label}
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            onClick={confirmarVenda}
                            disabled={loading || carrinho.length === 0}
                            className="w-full py-2 bg-green-500 text-white font-bold rounded-lg text-sm disabled:opacity-50"
                        >
                            {loading ? 'Processando...' : 'Finalizar Venda'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal de Confirmação */}
            {showConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white rounded-xl shadow-xl w-80 p-4">
                        <div className="text-center mb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                <Check className="w-6 h-6 text-green-600" />
                            </div>
                            <h3 className="font-bold text-lg">Confirmar Venda</h3>
                        </div>
                        
                        <div className="bg-gray-50 rounded-lg p-3 mb-4">
                            <div className="flex justify-between text-sm">
                                <span>Itens:</span>
                                <span>{carrinho.length}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span>Forma:</span>
                                <span className="font-medium">{formaPagamento.toUpperCase()}</span>
                            </div>
                            <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t">
                                <span>Total:</span>
                                <span className="text-green-600">R$ {total.toFixed(2)}</span>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="flex-1 py-2 border rounded-lg font-medium"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={finalizarVenda}
                                disabled={loading}
                                className="flex-1 py-2 bg-green-500 text-white font-bold rounded-lg disabled:opacity-50"
                            >
                                Confirmar
                            </button>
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
        </div>
    );
}