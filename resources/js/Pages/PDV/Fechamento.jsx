import React, { useState, useEffect } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { 
    ArrowLeft, 
    Printer, 
    CreditCard, 
    Banknote, 
    QrCode, 
    Users, 
    CheckCircle2,
    Receipt,
    SplitSquareHorizontal,
    X,
    AlertTriangle,
    TrendingUp,
    TrendingDown,
    Package
} from 'lucide-react';

export default function Fechamento({ 
    pedido, 
    atendimento, 
    subtotal, 
    taxaServico, 
    totalComTaxa,
    verificacaoEstoque,
    lucroEstimado,
    itensBaixoEstoque 
}) {
    const { flash } = usePage().props;
    const [paymentMethod, setPaymentMethod] = useState('pix');
    const [amountReceived, setAmountReceived] = useState('');
    const [splitType, setSplitType] = useState(null);
    const [splitPeople, setSplitPeople] = useState(2);
    const [selectedItems, setSelectedItems] = useState([]);
    const [showSplitModal, setShowSplitModal] = useState(false);
    const [step, setStep] = useState(1);

    if (!pedido) {
        return (
            <div className="min-h-screen bg-gray-100 p-6 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-600">Pedido não encontrado.</p>
                    <a href="/mesas" className="text-blue-600 hover:underline mt-2 inline-block">Voltar às mesas</a>
                </div>
            </div>
        );
    }

    const itens = pedido.itens || [];
    const mesa = pedido.mesa || {};
    const subtotalNum = parseFloat(subtotal) || 0;
    const taxaServicoNum = parseFloat(taxaServico) || 0;
    const totalComTaxaNum = parseFloat(totalComTaxa) || 0;
    const troco = amountReceived ? Math.max(0, parseFloat(amountReceived) - totalComTaxaNum) : 0;
    
    const podeVender = verificacaoEstoque?.pode_vender ?? true;
    const itensInsuficientes = verificacaoEstoque?.itens_insuficientes || [];
    const itensSemFicha = verificacaoEstoque?.itens_sem_ficha || [];
    const lucro = lucroEstimado || { venda: 0, custo: 0, lucro: 0, margem: 0 };
    const baixoEstoque = itensBaixoEstoque || [];

    const handlePayment = () => {
        const valor = totalComTaxaNum;
        
        router.post(route('pdv.pagamento', pedido.id), {
            forma_pagamento: paymentMethod,
            valor: valor,
            taxa_servico: taxaServicoNum,
            troco: troco,
            observacoes: '',
            fechar_conta: 'true',
        });
    };

    const handleSplitBill = () => {
        if (splitType === 'pessoas') {
            router.post(route('pdv.pagamento', pedido.id), {
                forma_pagamento: paymentMethod,
                valor: totalComTaxaNum / splitPeople,
                observacoes: `Divisão por ${splitPeople} pessoa(s)`,
            });
        } else if (splitType === 'itens' && selectedItems.length > 0) {
            const selectedTotal = itens
                .filter(item => selectedItems.includes(item.id))
                .reduce((sum, item) => sum + parseFloat(item.valor_total), 0);
            const proportion = subtotalNum > 0 ? totalComTaxaNum / subtotalNum : 1;
            const valueWithTax = selectedTotal * proportion;

            router.post(route('pdv.pagamento', pedido.id), {
                forma_pagamento: paymentMethod,
                valor: valueWithTax,
                taxa_servico: 0, // Tax is already included in valueWithTax calculation
                observacoes: `Itens selecionados: ${selectedItems.join(', ')}`,
                fechar_conta: 'true',
            });
        }
        setShowSplitModal(false);
    };

    const toggleItemSelection = (itemId) => {
        if (selectedItems.includes(itemId)) {
            setSelectedItems(selectedItems.filter(id => id !== itemId));
        } else {
            setSelectedItems([...selectedItems, itemId]);
        }
    };

    const paymentMethods = [
        { id: 'dinheiro', label: 'Dinheiro', icon: Banknote, color: 'bg-green-500' },
        { id: 'pix', label: 'PIX', icon: QrCode, color: 'bg-purple-500' },
        { id: 'cartao_credito', label: 'Crédito', icon: CreditCard, color: 'bg-blue-500' },
        { id: 'cartao_debito', label: 'Débito', icon: CreditCard, color: 'bg-indigo-500' },
    ];

    const printComanda = () => {
        const printWindow = window.open('', '_blank');
        const dataAtual = new Date().toLocaleDateString('pt-BR');
        const horaAtual = new Date().toLocaleTimeString('pt-BR');
        const empresaNome = usePage().props.empresa?.nome || 'RESTPRO';
        
        let itensHtml = '';
        itens.forEach(item => {
            const precoUnitario = parseFloat(item.preco_unitario).toFixed(2);
            const valorTotal = parseFloat(item.valor_total).toFixed(2);
            itensHtml += `
                <div class="item">
                    <div class="item-linha">
                        <span class="item-qtd">${item.quantidade}x</span>
                        <span class="item-nome">${item.item?.nome}</span>
                        <span class="item-total">${valorTotal}</span>
                    </div>
                </div>
            `;
        });

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Comprovante - Mesa ${mesa.numero_mesa || 'Balcão'}</title>
                <style>
                    @page { size: 80mm auto; margin: 0; }
                    * { box-sizing: border-box; margin: 0; padding: 0; }
                    body { 
                        font-family: 'Courier New', Courier, monospace; 
                        width: 80mm; 
                        padding: 5mm; 
                        background: #fff; 
                        color: #000;
                        line-height: 1.2;
                        font-size: 13px;
                    }
                    .center { text-align: center; }
                    .right { text-align: right; }
                    .bold { font-weight: bold; }
                    
                    /* Cabeçalho */
                    .empresa-nome {
                        font-size: 18px;
                        font-weight: bold;
                        text-transform: uppercase;
                        margin-bottom: 5px;
                    }
                    .divisor {
                        border-top: 1px dashed #000;
                        margin: 8px 0;
                    }
                    
                    /* Info */
                    .info-linha {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 3px;
                    }
                    .alerta-nao-fiscal {
                        text-align: center;
                        font-weight: bold;
                        margin: 10px 0;
                        font-size: 12px;
                    }
                    
                    /* Itens */
                    .item {
                        margin-bottom: 4px;
                    }
                    .item-linha {
                        display: flex;
                        justify-content: space-between;
                    }
                    .item-qtd {
                        width: 15%;
                    }
                    .item-nome {
                        width: 60%;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }
                    .item-total {
                        width: 25%;
                        text-align: right;
                    }
                    
                    /* Totais */
                    .totais {
                        margin-top: 10px;
                    }
                    .total-linha {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 4px;
                    }
                    .total-destaque {
                        font-size: 16px;
                        font-weight: bold;
                        margin-top: 5px;
                        padding-top: 5px;
                        border-top: 1px solid #000;
                    }
                    
                    /* Pagamento (Simulado) */
                    .pagamento-info {
                        margin-top: 10px;
                    }
                    
                    /* Rodapé */
                    .footer {
                        text-align: center;
                        margin-top: 20px;
                        padding-bottom: 15mm;
                    }
                    .footer-msg {
                        font-weight: bold;
                        margin-bottom: 5px;
                    }
                    .footer-sys {
                        font-size: 10px;
                    }
                </style>
            </head>
            <body>
                <div class="center">
                    <div class="empresa-nome">${empresaNome}</div>
                    <div>CNPJ: 00.000.000/0001-00</div>
                </div>
                
                <div class="divisor"></div>
                
                <div class="center bold">
                    MESA ${mesa.numero_mesa || 'BALCÃO'}
                </div>
                <div class="info-linha">
                    <span>Impresso em:</span>
                    <span>${dataAtual} ${horaAtual}</span>
                </div>
                <div class="info-linha">
                    <span>Atendente:</span>
                    <span>${atendimento?.garcom?.name || 'Caixa'}</span>
                </div>
                
                <div class="alerta-nao-fiscal">
                    *** NAO E DOCUMENTO FISCAL ***
                </div>
                
                <div class="divisor"></div>
                
                <div class="item-linha bold" style="margin-bottom: 5px;">
                    <span class="item-qtd">QTD</span>
                    <span class="item-nome">ITEM</span>
                    <span class="item-total">TOTAL</span>
                </div>
                
                ${itensHtml}
                
                <div class="divisor"></div>
                
                <div class="totais">
                    <div class="total-linha">
                        <span>Subtotal:</span>
                        <span>${subtotalNum.toFixed(2)}</span>
                    </div>
                    <div class="total-linha">
                        <span>Taxa de Serviço (10%):</span>
                        <span>${taxaServicoNum.toFixed(2)}</span>
                    </div>
                    <div class="total-linha total-destaque">
                        <span>TOTAL A PAGAR:</span>
                        <span>${totalComTaxaNum.toFixed(2)}</span>
                    </div>
                </div>
                
                ${troco > 0 && paymentMethod === 'dinheiro' ? `
                <div class="divisor"></div>
                <div class="pagamento-info">
                    <div class="total-linha">
                        <span>Valor Recebido:</span>
                        <span>${parseFloat(amountReceived).toFixed(2)}</span>
                    </div>
                    <div class="total-linha bold">
                        <span>TROCO:</span>
                        <span>${troco.toFixed(2)}</span>
                    </div>
                </div>
                ` : ''}

                <div class="divisor"></div>
                
                <div class="footer">
                    <div class="footer-msg">OBRIGADO E VOLTE SEMPRE!</div>
                    <div class="footer-sys">RestPro - Sistema de Gestão</div>
                </div>
            </body>
            </html>
        `);
        printWindow.document.close();
        setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6 font-sans">
            <Head title={`Fechamento - Mesa ${mesa.numero_mesa || 'N/A'}`} />

            <div className="max-w-4xl mx-auto">
                {/* Flash Messages */}
                {flash.success && (
                    <div className="mb-4 p-4 bg-emerald-100 border-l-4 border-emerald-500 text-emerald-700 rounded shadow-sm flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
                        <CheckCircle2 className="w-5 h-5" />
                        <p className="font-medium">{flash.success}</p>
                    </div>
                )}
                {flash.error && (
                    <div className="mb-4 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 rounded shadow-sm flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
                        <AlertTriangle className="w-5 h-5" />
                        <p className="font-medium">{flash.error}</p>
                    </div>
                )}
                {flash.warning && (
                    <div className="mb-4 p-4 bg-amber-100 border-l-4 border-amber-500 text-amber-700 rounded shadow-sm flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
                        <AlertTriangle className="w-5 h-5" />
                        <p className="font-medium">{flash.warning}</p>
                    </div>
                )}
                <div className="flex items-center justify-between mb-6">
                    <button 
                        onClick={() => router.visit(route('pdv.show', mesa.id))}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>Voltar ao PDV</span>
                    </button>
                    <button
                        onClick={printComanda}
                        className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
                    >
                        <Printer className="w-4 h-4" />
                        Imprimir Comanda
                    </button>
                </div>

                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold">Fechamento de Conta</h1>
                                <p className="text-gray-300 mt-1">
                                Mesa {mesa.numero_mesa || 'N/A'}
                                {atendimento && <span className="ml-2">• Garçom: {atendimento.garcom?.name}</span>}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-400">Total a Pagar</p>
                                <p className="text-3xl font-bold text-emerald-400">
                                    R$ {totalComTaxaNum.toFixed(2)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6">
                        <div className="flex gap-2 mb-6">
                            <button
                                onClick={() => setStep(1)}
                                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                                    step === 1 ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                <div className="flex items-center justify-center gap-2">
                                    <Receipt className="w-5 h-5" />
                                    Resumo
                                </div>
                            </button>
                            <button
                                onClick={() => setStep(2)}
                                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                                    step === 2 ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                <div className="flex items-center justify-center gap-2">
                                    <CreditCard className="w-5 h-5" />
                                    Pagamento
                                </div>
                            </button>
                            <button
                                onClick={() => { setStep(3); setShowSplitModal(true); }}
                                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                                    step === 3 ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                <div className="flex items-center justify-center gap-2">
                                    <SplitSquareHorizontal className="w-5 h-5" />
                                    Dividir
                                </div>
                            </button>
                        </div>

                        {!podeVender && (
                            <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                                <div className="flex items-start gap-3">
                                    <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
                                    <div>
                                        <p className="font-semibold text-amber-700">Aviso: Estoque Insuficiente</p>
                                        <p className="text-sm text-amber-600 mt-1">
                                            Os seguintes ingredientes ficarão com estoque negativo:
                                        </p>
                                        <ul className="mt-2 space-y-1">
                                            {itensInsuficientes.map((item, idx) => (
                                                <li key={idx} className="text-sm text-amber-600">
                                                    • {item.ingrediente} ({item.disponivel}/{item.necessario} {item.unidade})
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}

                        {itensSemFicha.length > 0 && (
                            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                                <div className="flex items-start gap-3">
                                    <Package className="w-5 h-5 text-yellow-500 mt-0.5" />
                                    <div>
                                        <p className="font-semibold text-yellow-700">Produtos sem Ficha Técnica</p>
                                        <p className="text-sm text-yellow-600 mt-1">
                                            Os seguintes produtos não têm ingredientes cadastrados na ficha técnica:
                                        </p>
                                        <ul className="mt-2 space-y-1">
                                            {itensSemFicha.map((produto, idx) => (
                                                <li key={idx} className="text-sm text-yellow-600">
                                                    • {produto}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 1 && (
                            <div>
                                <h3 className="font-bold text-gray-800 mb-4">Resumo da Comanda</h3>
                                <div className="space-y-2 mb-6">
                                    {itens.length === 0 ? (
                                        <p className="text-gray-500 text-center py-4">Nenhum item na comanda</p>
                                    ) : itens.map(item => (
                                        <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-100">
                                            <div className="flex items-center gap-3">
                                                <span className="bg-gray-100 text-gray-800 font-bold px-2 py-1 rounded text-sm">
                                                    {item.quantidade}x
                                                </span>
                                                <div>
                                                    <p className="font-medium text-gray-800">{item.item.nome}</p>
                                                    <p className="text-sm text-gray-500">R$ {parseFloat(item.preco_unitario).toFixed(2)} cada</p>
                                                </div>
                                            </div>
                                            <span className="font-semibold text-gray-800">
                                                R$ {parseFloat(item.valor_total).toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Subtotal</span>
                                        <span>R$ {subtotalNum.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Taxa de Serviço (10%)</span>
                                        <span>R$ {taxaServicoNum.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-lg text-gray-800 pt-2 border-t border-gray-200">
                                        <span>Total</span>
                                        <span className="text-emerald-600">R$ {totalComTaxaNum.toFixed(2)}</span>
                                    </div>
                                </div>

                                {lucro.lucro > 0 && (
                                    <div className="mt-4 bg-emerald-50 rounded-xl p-4 border border-emerald-200">
                                        <div className="flex items-center gap-2 mb-2">
                                            <TrendingUp className="w-4 h-4 text-emerald-600" />
                                            <span className="font-semibold text-emerald-700">Lucro Estimado</span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4 text-sm">
                                            <div>
                                                <p className="text-emerald-600">Venda</p>
                                                <p className="font-bold text-emerald-700">R$ {parseFloat(lucro.venda || 0).toFixed(2)}</p>
                                            </div>
                                            <div>
                                                <p className="text-red-500">Custo</p>
                                                <p className="font-bold text-red-600">R$ {parseFloat(lucro.custo || 0).toFixed(2)}</p>
                                            </div>
                                            <div>
                                                <p className="text-emerald-600">Lucro</p>
                                                <p className="font-bold text-emerald-700">R$ {parseFloat(lucro.lucro || 0).toFixed(2)}</p>
                                            </div>
                                        </div>
                                        <div className="mt-2 pt-2 border-t border-emerald-200">
                                            <p className="text-sm text-emerald-600">
                                                Margem: <span className="font-bold">{lucro.margem || 0}%</span>
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {baixoEstoque.length > 0 && (
                                    <div className="mt-4 bg-orange-50 rounded-xl p-4 border border-orange-200">
                                        <div className="flex items-center gap-2 mb-2">
                                            <AlertTriangle className="w-4 h-4 text-orange-500" />
                                            <span className="font-semibold text-orange-700">Ingredientes com Estoque Baixo</span>
                                        </div>
                                        <ul className="text-sm text-orange-600 space-y-1">
                                            {baixoEstoque.slice(0, 5).map((item, idx) => (
                                                <li key={idx} className="flex justify-between">
                                                    <span>{item.nome}</span>
                                                    <span className="font-medium">{parseFloat(item.quantidade_atual).toFixed(2)} {item.unidade_medida}</span>
                                                </li>
                                            ))}
                                        </ul>
                                        {baixoEstoque.length > 5 && (
                                            <p className="text-xs text-orange-500 mt-2">+ {baixoEstoque.length - 5} mais...</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {step === 2 && (
                            <div>
                                <h3 className="font-bold text-gray-800 mb-4">Forma de Pagamento</h3>
                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    {paymentMethods.map(method => (
                                        <button
                                            key={method.id}
                                            onClick={() => setPaymentMethod(method.id)}
                                            className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                                                paymentMethod === method.id
                                                    ? 'border-gray-800 bg-gray-50'
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        >
                                            <div className={`w-12 h-12 ${method.color} rounded-full flex items-center justify-center`}>
                                                <method.icon className="w-6 h-6 text-white" />
                                            </div>
                                            <span className="font-medium text-gray-800">{method.label}</span>
                                            {paymentMethod === method.id && (
                                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                            )}
                                        </button>
                                    ))}
                                </div>

                                {paymentMethod === 'dinheiro' && (
                                    <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Valor Recebido (R$)
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={amountReceived}
                                            onChange={(e) => setAmountReceived(e.target.value)}
                                            placeholder="0.00"
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-800 focus:border-transparent"
                                        />
                                        {troco > 0 && (
                                            <div className="mt-3 p-3 bg-emerald-50 rounded-lg flex justify-between items-center">
                                                <span className="text-emerald-700 font-medium">Troco:</span>
                                                <span className="text-emerald-700 font-bold text-xl">R$ {troco.toFixed(2)}</span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <button
                                    onClick={handlePayment}
                                    className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-lg rounded-xl transition-colors flex items-center justify-center gap-2"
                                >
                                    <CheckCircle2 className="w-6 h-6" />
                                    Confirmar Pagamento - R$ {totalComTaxaNum.toFixed(2)}
                                </button>
                            </div>
                        )}

                        {step === 3 && (
                            <div>
                                <h3 className="font-bold text-gray-800 mb-4">Dividir Conta</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                    <button
                                        onClick={() => { setSplitType('pessoas'); setShowSplitModal(true); }}
                                        className="p-6 rounded-xl border-2 border-gray-200 hover:border-gray-800 transition-colors flex flex-col items-center gap-3"
                                    >
                                        <Users className="w-12 h-12 text-gray-600" />
                                        <span className="font-bold text-lg text-gray-800">Dividir por Pessoas</span>
                                        <span className="text-sm text-gray-500">Divida igualmente entre todos</span>
                                    </button>
                                    <button
                                        onClick={() => { setSplitType('itens'); setShowSplitModal(true); }}
                                        className="p-6 rounded-xl border-2 border-gray-200 hover:border-gray-800 transition-colors flex flex-col items-center gap-3"
                                    >
                                        <SplitSquareHorizontal className="w-12 h-12 text-gray-600" />
                                        <span className="font-bold text-lg text-gray-800">Dividir por Itens</span>
                                        <span className="text-sm text-gray-500">Cada pessoa paga o que consumiu</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {showSplitModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-hidden">
                        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-gray-800">
                                {splitType === 'pessoas' ? 'Dividir por Pessoas' : 'Selecionar Itens'}
                            </h3>
                            <button onClick={() => setShowSplitModal(false)} className="p-2 hover:bg-gray-100 rounded-full">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto max-h-[60vh]">
                            {splitType === 'pessoas' && (
                                <div>
                                    <p className="text-gray-600 mb-4">Quantas pessoas vão dividir a conta?</p>
                                    <div className="flex items-center justify-center gap-4 mb-6">
                                        <button
                                            onClick={() => setSplitPeople(Math.max(2, splitPeople - 1))}
                                            className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-full font-bold text-xl"
                                        >
                                            -
                                        </button>
                                        <span className="text-4xl font-bold text-gray-800 w-20 text-center">
                                            {splitPeople}
                                        </span>
                                        <button
                                            onClick={() => setSplitPeople(Math.min(20, splitPeople + 1))}
                                            className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-full font-bold text-xl"
                                        >
                                            +
                                        </button>
                                    </div>
                                    <div className="bg-emerald-50 rounded-xl p-4 text-center">
                                        <p className="text-sm text-emerald-600 mb-1">Valor por pessoa</p>
                                        <p className="text-3xl font-bold text-emerald-700">
                                            R$ {(totalComTaxaNum / splitPeople).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {splitType === 'itens' && (
                                <div>
                                    <p className="text-gray-600 mb-4">Selecione os itens para esta pessoa:</p>
                                    <div className="space-y-2">
                                {itens.map(item => (
                                            <button
                                                key={item.id}
                                                onClick={() => toggleItemSelection(item.id)}
                                                className={`w-full p-3 rounded-xl border-2 flex items-center justify-between transition-colors ${
                                                    selectedItems.includes(item.id)
                                                        ? 'border-emerald-500 bg-emerald-50'
                                                        : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                                        selectedItems.includes(item.id)
                                                            ? 'border-emerald-500 bg-emerald-500'
                                                            : 'border-gray-300'
                                                    }`}>
                                                        {selectedItems.includes(item.id) && (
                                                            <CheckCircle2 className="w-4 h-4 text-white" />
                                                        )}
                                                    </div>
                                                    <span className="font-medium">{item.item.nome}</span>
                                                    <span className="text-sm text-gray-500">({item.quantidade}x)</span>
                                                </div>
                                                <span className="font-semibold">
                                                    R$ {parseFloat(item.valor_total).toFixed(2)}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                    {selectedItems.length > 0 && (
                                        <div className="mt-4 bg-emerald-50 rounded-xl p-4 text-center">
                                            <p className="text-sm text-emerald-600 mb-1">Valor total selecionado</p>
                                            <p className="text-2xl font-bold text-emerald-700">
                                                R$ {(
                                                    itens
                                                        .filter(item => selectedItems.includes(item.id))
                                                        .reduce((sum, item) => sum + parseFloat(item.valor_total), 0) *
                                                    (subtotalNum > 0 ? totalComTaxaNum / subtotalNum : 1)
                                                ).toFixed(2)}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            <h4 className="font-bold text-gray-800 mt-6 mb-3">Forma de Pagamento</h4>
                            <div className="grid grid-cols-2 gap-2">
                                {paymentMethods.slice(0, 2).map(method => (
                                    <button
                                        key={method.id}
                                        onClick={() => setPaymentMethod(method.id)}
                                        className={`p-3 rounded-lg border-2 transition-colors flex items-center justify-center gap-2 ${
                                            paymentMethod === method.id
                                                ? 'border-gray-800 bg-gray-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <method.icon className="w-4 h-4" />
                                        <span className="text-sm font-medium">{method.label}</span>
                                    </button>
                                ))}
                                {paymentMethods.slice(2).map(method => (
                                    <button
                                        key={method.id}
                                        onClick={() => setPaymentMethod(method.id)}
                                        className={`p-3 rounded-lg border-2 transition-colors flex items-center justify-center gap-2 ${
                                            paymentMethod === method.id
                                                ? 'border-gray-800 bg-gray-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        <method.icon className="w-4 h-4" />
                                        <span className="text-sm font-medium">{method.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-200 bg-gray-50">
                            <button
                                onClick={handleSplitBill}
                                disabled={splitType === 'itens' && selectedItems.length === 0}
                                className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 ${
                                    splitType === 'itens' && selectedItems.length === 0
                                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                                }`}
                            >
                                <CheckCircle2 className="w-5 h-5" />
                                Registrar Pagamento
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                @media print {
                    button, a { display: none !important; }
                    .bg-gradient-to-r { background: #1f2937 !important; }
                    .shadow-lg { box-shadow: none !important; }
                }
            `}</style>
        </div>
    );
}
