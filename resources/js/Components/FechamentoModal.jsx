import { useState, useEffect } from 'react';
import { X, ShoppingCart, CreditCard, Banknote, QrCode, Users, Percent, Check, AlertCircle, Tag, MinusCircle, Printer, CheckCircle2 } from 'lucide-react';
import { router, usePage } from '@inertiajs/react';
import { imprimirCupom } from '../utils/impressao';
import axios from 'axios';

export default function FechamentoModal({ isOpen, onClose, pedido, mesa, onFechado }) {
    const [formaPagamento, setFormaPagamento] = useState('pix');
    const [valorRecebido, setValorRecebido] = useState('');
    const { empresa } = usePage().props;

    const [taxaHabilitada, setTaxaHabilitada] = useState(empresa?.taxa_servico_ativa_padrao ?? true);
    const [couvertHabilitado, setCouvertHabilitado] = useState(empresa?.couvert_ativo ?? false);
    const [dividirConta, setDividirConta] = useState(false);
    const [pessoas, setPessoas] = useState(2);
    const [loading, setLoading] = useState(false);
    const [descontoTipo, setDescontoTipo] = useState(null);
    const [descontoValor, setDescontoValor] = useState('');
    const [contaEncerrada, setContaEncerrada] = useState(false);
    const [comandasRestantes, setComandasRestantes] = useState(0);
    


    if (!isOpen || !pedido) return null;

    const itens = pedido.itens || [];
    const subtotal = itens.reduce((sum, item) => {
        if (item.cancelado_em) return sum;
        return sum + parseFloat(item.valor_total || 0);
    }, 0);
    
    const percTaxa = parseFloat(empresa?.taxa_servico ?? 10) / 100;
    const taxaServico = taxaHabilitada ? subtotal * percTaxa : 0;
    
    const couvertValor = parseFloat(empresa?.couvert_valor ?? 0);
    const couvert = couvertHabilitado ? couvertValor : 0;
    
    let desconto = 0;
    if (descontoTipo === 'porcentagem' && descontoValor) {
        desconto = subtotal * (parseFloat(descontoValor) / 100);
    } else if (descontoTipo === 'valor' && descontoValor) {
        desconto = parseFloat(descontoValor);
    }
    
    const total = subtotal + taxaServico + couvert - desconto;
    const valorDividido = dividirConta ? total / pessoas : total;

    const valorNumerico = parseFloat(valorRecebido) || 0;
    const troco = valorNumerico > total ? valorNumerico - total : 0;

    const handleFecharConta = () => {
        setLoading(true);

        const data = {
            forma_pagamento: formaPagamento,
            valor: dividirConta ? valorDividido : total,
            valor_recebido: formaPagamento === 'dinheiro' ? parseFloat(valorRecebido) || 0 : dividirConta ? valorDividido : total,
            troco: formaPagamento === 'dinheiro' ? troco : 0,
            taxa_servico: taxaServico,
            couvert: couvert,
            desconto: desconto,
            fechar_conta: 'true',
        };

        axios.post(`/pdv/${pedido.id}/pagamento`, data)
            .then((response) => {
                setLoading(false);
                setContaEncerrada(true);
                if (response.data && response.data.comandas_restantes !== undefined) {
                    setComandasRestantes(response.data.comandas_restantes);
                }
            })
            .catch((error) => {
                console.error('Erro ao fechar:', error);
                setLoading(false);
                alert('Erro ao processar pagamento.');
            });
    };

    const handleVoltarParaMesas = () => {
        if (comandasRestantes > 0) {
            router.visit(`/pdv/${mesa.id}`);
        } else {
            router.visit('/mesas');
        }
    };

    const handleImprimirESair = async () => {
        // Tenta imprimir na impressora de rede (igual à conferência)
        try {
            const resp = await fetch(route('impressao.conta'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content },
                body: JSON.stringify({ pedido_id: pedido.id, tipo: 'comprovante' }),
            });
            const data = await resp.json();

            if (!data.sucesso) {
                // Sem impressora de rede — abre janela do navegador como fallback
                imprimirCupom('comprovante', pedido, mesa, empresa, {
                    subtotal,
                    taxaServico: taxaHabilitada ? taxaServico : 0,
                    couvert: couvertHabilitado ? couvert : 0,
                    desconto,
                    total,
                    formaPagamento,
                    valorRecebido,
                    troco: formaPagamento === 'dinheiro' ? troco : 0,
                    dividirConta,
                    pessoas,
                    valorDividido
                });
            }
        } catch (e) {
            // Erro de rede — fallback para janela do navegador
            imprimirCupom('comprovante', pedido, mesa, empresa, {
                subtotal,
                taxaServico: taxaHabilitada ? taxaServico : 0,
                couvert: couvertHabilitado ? couvert : 0,
                desconto,
                total,
                formaPagamento,
                valorRecebido,
                troco: formaPagamento === 'dinheiro' ? troco : 0,
                dividirConta,
                pessoas,
                valorDividido
            });
        }

        if (comandasRestantes > 0) {
            router.visit(`/pdv/${mesa.id}`);
        } else {
            router.visit('/mesas');
        }
    };


    const limparDesconto = () => {
        setDescontoTipo(null);
        setDescontoValor('');
    };

    const formasPagamento = [
        { id: 'pix', label: 'PIX', icon: QrCode, cor: 'bg-green-500' },
        { id: 'cartao_credito', label: 'Crédito', icon: CreditCard, cor: 'bg-blue-500' },
        { id: 'cartao_debito', label: 'Débito', icon: CreditCard, cor: 'bg-purple-500' },
        { id: 'dinheiro', label: 'Dinheiro', icon: Banknote, cor: 'bg-amber-500' },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={!contaEncerrada ? onClose : undefined} />

            <div className="relative bg-white w-full max-w-lg rounded-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="bg-gray-800 text-white px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Check className="w-5 h-5" />
                        <div>
                            <h2 className="font-bold">Fechar Conta</h2>
                            <p className="text-xs text-gray-300">Mesa {mesa?.numero_mesa || pedido.mesa?.numero_mesa || '-'}</p>
                        </div>
                    </div>
                    {!contaEncerrada && (
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg">
                            <X className="w-5 h-5" />
                        </button>
                    )}
                </div>

                {contaEncerrada ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-50">
                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                            <CheckCircle2 className="w-10 h-10" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">Conta Encerrada!</h3>
                        <p className="text-gray-500 mb-8 text-center">O pagamento foi registrado e a mesa liberada com sucesso.</p>

                        <button
                            onClick={handleImprimirESair}
                            className="w-full py-4 bg-gray-800 text-white font-bold rounded-xl hover:bg-gray-700 transition-all flex items-center justify-center gap-2 mb-3 shadow-lg"
                        >
                            <Printer className="w-5 h-5" />
                            Imprimir Comprovante
                        </button>

                        <button
                            onClick={handleVoltarParaMesas}
                            className="w-full py-3 bg-white text-gray-600 font-bold rounded-xl border-2 border-gray-200 hover:bg-gray-50 transition-all"
                        >
                            Não Imprimir (Voltar para Mesas)
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="px-3 py-2 bg-gray-50 border-b flex gap-2 overflow-x-auto">
                            {formasPagamento.map((forma) => {
                                const Icon = forma.icon;
                                return (
                                    <button
                                        key={forma.id}
                                        onClick={() => setFormaPagamento(forma.id)}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
                                            formaPagamento === forma.id
                                                ? `${forma.cor} text-white`
                                                : 'bg-white text-gray-700 hover:bg-gray-200'
                                        }`}
                                    >
                                        <Icon className="w-3.5 h-3.5" />
                                        {forma.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex-1 overflow-y-auto p-3 space-y-3">
                            <div className="text-xs text-gray-500 mb-1">{itens.length} itens no pedido</div>

                            <div className="bg-white rounded-xl p-3 border border-gray-200">
                                <div className="flex items-center justify-between text-sm mb-2">
                                    <span className="text-gray-600">Subtotal</span>
                                    <span className="font-semibold">R$ {subtotal.toFixed(2)}</span>
                                </div>

                                <div className="flex items-center justify-between text-sm mb-2">
                                    <div className="flex items-center gap-1.5">
                                        <Percent className="w-3.5 h-3.5 text-gray-500" />
                                        <span className="text-gray-600 text-xs">Taxa {empresa?.taxa_servico ?? 10}%</span>
                                    </div>
                                    <button
                                        onClick={() => setTaxaHabilitada(!taxaHabilitada)}
                                        className={`w-10 h-5 rounded-full transition-colors relative ${taxaHabilitada ? 'bg-green-500' : 'bg-gray-300'}`}
                                    >
                                        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${taxaHabilitada ? 'left-5' : 'left-0.5'}`} />
                                    </button>
                                </div>

                                {empresa?.couvert_ativo && (
                                    <div className="flex items-center justify-between text-sm mb-2">
                                        <div className="flex items-center gap-1.5">
                                            <Users className="w-3.5 h-3.5 text-gray-500" />
                                            <span className="text-gray-600 text-xs">Couvert (R$ {couvertValor.toFixed(2)})</span>
                                        </div>
                                        <button
                                            onClick={() => setCouvertHabilitado(!couvertHabilitado)}
                                            className={`w-10 h-5 rounded-full transition-colors relative ${couvertHabilitado ? 'bg-green-500' : 'bg-gray-300'}`}
                                        >
                                            <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${couvertHabilitado ? 'left-5' : 'left-0.5'}`} />
                                        </button>
                                    </div>
                                )}

                                {desconto > 0 && (
                                    <div className="flex items-center justify-between text-sm mb-2 text-red-600">
                                        <div className="flex items-center gap-1.5">
                                            <Tag className="w-3.5 h-3.5" />
                                            <span className="text-xs">Desconto</span>
                                        </div>
                                        <span className="font-medium">-R$ {desconto.toFixed(2)}</span>
                                    </div>
                                )}

                                <div className="border-t pt-2 flex items-center justify-between">
                                    <span className="font-bold">Total</span>
                                    <span className="text-xl font-bold text-green-600">R$ {total.toFixed(2)}</span>
                                </div>
                            </div>

                            {!desconto && (
                                <button
                                    onClick={() => setDescontoTipo(descontoTipo ? null : 'porcentagem')}
                                    className="w-full py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg border border-dashed border-gray-300 flex items-center justify-center gap-2"
                                >
                                    <Tag className="w-4 h-4" />
                                    Aplicar Desconto
                                </button>
                            )}

                            {descontoTipo && (
                                <div className="bg-red-50 rounded-xl p-3 border border-red-200">
                                    <div className="flex items-center gap-2 mb-2">
                                        <button
                                            onClick={() => setDescontoTipo('porcentagem')}
                                            className={`flex-1 py-1.5 rounded-lg text-sm font-medium ${
                                                descontoTipo === 'porcentagem' ? 'bg-red-500 text-white' : 'bg-white text-gray-700'
                                            }`}
                                        >
                                            %
                                        </button>
                                        <button
                                            onClick={() => setDescontoTipo('valor')}
                                            className={`flex-1 py-1.5 rounded-lg text-sm font-medium ${
                                                descontoTipo === 'valor' ? 'bg-red-500 text-white' : 'bg-white text-gray-700'
                                            }`}
                                        >
                                            R$
                                        </button>
                                        <button onClick={limparDesconto} className="p-1.5 text-gray-500 hover:text-red-500">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <input
                                        type="number"
                                        value={descontoValor}
                                        onChange={(e) => setDescontoValor(e.target.value)}
                                        placeholder={descontoTipo === 'porcentagem' ? '0' : '0.00'}
                                        className="w-full px-3 py-2 rounded-lg border border-gray-200 text-center font-semibold"
                                    />
                                    <div className="text-xs text-center text-gray-500 mt-1">
                                        {descontoTipo === 'porcentagem' ? 'porcento' : 'reais'}
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={() => setDividirConta(!dividirConta)}
                                className={`w-full py-2 rounded-lg text-sm font-medium transition-all ${
                                    dividirConta ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                <Users className="w-4 h-4 inline mr-1" />
                                Dividir por pessoa ({pessoas}x)
                            </button>

                            {dividirConta && (
                                <div className="flex items-center justify-between bg-indigo-50 rounded-xl p-3">
                                    <button
                                        onClick={() => setPessoas(Math.max(2, pessoas - 1))}
                                        className="w-8 h-8 rounded-full bg-indigo-200 hover:bg-indigo-300 font-bold"
                                    >
                                        -
                                    </button>
                                    <div className="text-center">
                                        <div className="text-xs text-indigo-600">Por pessoa</div>
                                        <div className="font-bold text-lg">R$ {valorDividido.toFixed(2)}</div>
                                    </div>
                                    <button
                                        onClick={() => setPessoas(pessoas + 1)}
                                        className="w-8 h-8 rounded-full bg-indigo-200 hover:bg-indigo-300 font-bold"
                                    >
                                        +
                                    </button>
                                </div>
                            )}

                            {formaPagamento === 'dinheiro' && (
                                <div className="bg-amber-50 rounded-xl p-3 border border-amber-200">
                                    <label className="block text-xs font-medium text-amber-800 mb-1">Valor Recebido</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-600 font-semibold">R$</span>
                                        <input
                                            type="number"
                                            value={valorRecebido}
                                            onChange={(e) => setValorRecebido(e.target.value)}
                                            placeholder="0,00"
                                            className="w-full pl-10 pr-3 py-2 rounded-lg border-2 border-amber-200 focus:border-amber-500 font-semibold"
                                        />
                                    </div>
                                    {troco > 0 && (
                                        <div className="mt-2 flex items-center justify-between bg-amber-100 rounded-lg p-2">
                                            <span className="text-xs text-amber-800">Troco:</span>
                                            <span className="font-bold text-amber-700">R$ {troco.toFixed(2)}</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="p-3 bg-gray-50 border-t flex gap-2">
                            <button
                                onClick={handleFecharConta}
                                disabled={loading || total <= 0}
                                className="flex-1 py-3 bg-green-500 text-white font-bold rounded-xl hover:bg-green-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <Check className="w-5 h-5" />
                                        Fechar - R$ {total.toFixed(2)}
                                    </>
                                )}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}