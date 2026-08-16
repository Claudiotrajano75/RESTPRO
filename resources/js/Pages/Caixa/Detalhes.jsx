import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { 
    ArrowLeft, Calendar, User, DollarSign, 
    TrendingUp, TrendingDown, Clock, AlertCircle, 
    FileText, Download, Printer, ShoppingBag, CreditCard, Laptop
} from 'lucide-react';

export default function Detalhes({ caixa }) {
    const { auth, empresa } = usePage().props;
    const formatMoney = (val) => {
        const v = parseFloat(val) || 0;
        return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    };

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleString('pt-BR');
    };

    const totalVendas = (parseFloat(caixa.vendas_dinheiro) || 0) + 
                       (parseFloat(caixa.vendas_pix) || 0) + 
                       (parseFloat(caixa.vendas_cartao) || 0) + 
                       (parseFloat(caixa.vendas_voucher) || 0);

    const quebraSobra = parseFloat(caixa.diferenca) || 0;

    const handleImprimirTermica = () => {
        const printWindow = window.open('', '_blank');
        const empresaNome = empresa?.nome || 'RESTPRO';
        
        const css = `
            @page { size: 80mm auto; margin: 0; }
            * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Courier New', Courier, monospace; }
            body { width: 80mm; padding: 5mm; background: #fff; color: #000; font-size: 13px; line-height: 1.3; }
            .center { text-align: center; }
            .bold { font-weight: bold; }
            .title { font-size: 16px; font-weight: bold; margin-bottom: 5px; }
            .divisor { border-top: 1px dashed #000; margin: 8px 0; }
            .linha { display: flex; justify-content: space-between; margin-bottom: 3px; }
            .subtitulo { font-weight: bold; margin: 10px 0 5px 0; text-transform: uppercase; font-size: 12px; border-bottom: 1px dotted #000; padding-bottom: 2px; }
        `;

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Fechamento Caixa #${caixa.id}</title>
                <style>${css}</style>
            </head>
            <body>
                <div class="center">
                    <div class="title">${empresaNome}</div>
                    <div class="bold">EXTRATO DE CAIXA #${caixa.id}</div>
                    <div>${caixa.status === 'fechado' ? 'CAIXA FECHADO' : 'CAIXA ABERTO'}</div>
                </div>
                
                <div class="divisor"></div>
                
                <div class="subtitulo">Abertura</div>
                <div class="linha"><span>Data:</span> <span>${formatDate(caixa.created_at)}</span></div>
                <div class="linha"><span>Operador:</span> <span>${caixa.usuario?.name || '-'}</span></div>
                
                ${caixa.status === 'fechado' ? `
                <div class="subtitulo">Fechamento</div>
                <div class="linha"><span>Data:</span> <span>${formatDate(caixa.fechamento_at)}</span></div>
                <div class="linha"><span>Operador:</span> <span>${caixa.fechamento?.usuario?.name || caixa.usuario?.name}</span></div>
                ` : ''}
                
                <div class="divisor"></div>
                <div class="subtitulo">Movimentações</div>
                
                <div class="linha"><span>Saldo Inicial:</span> <span>${formatMoney(caixa.saldo_inicial)}</span></div>
                <div class="linha"><span>Suprimentos (+):</span> <span>${formatMoney(caixa.suprimentos || 0)}</span></div>
                <div class="linha"><span>Sangrias (-):</span> <span style="color:red">${formatMoney(caixa.sangrias || 0)}</span></div>
                
                <div class="divisor"></div>
                <div class="subtitulo">Vendas por Modalidade</div>
                
                <div class="linha"><span>Dinheiro:</span> <span>${formatMoney(caixa.vendas_dinheiro)}</span></div>
                <div class="linha"><span>PIX:</span> <span>${formatMoney(caixa.vendas_pix)}</span></div>
                <div class="linha"><span>Cartão:</span> <span>${formatMoney(caixa.vendas_cartao)}</span></div>
                <div class="linha"><span>Outros:</span> <span>${formatMoney(caixa.vendas_voucher)}</span></div>
                
                <div class="divisor"></div>
                
                <div class="linha bold"><span>TOTAL VENDAS:</span> <span>${formatMoney(totalVendas)}</span></div>
                <div class="linha bold" style="font-size: 15px; margin-top: 5px; border-top: 1px dashed #000; padding-top: 5px;">
                    <span>SALDO FINAL:</span> <span>${formatMoney(caixa.saldo_final)}</span>
                </div>
                
                ${caixa.status === 'fechado' ? `
                <div class="linha" style="margin-top: 10px;">
                    <span>Diferença apurada:</span> 
                    <span style="font-weight: bold; color: ${quebraSobra < 0 ? 'red' : 'black'}">${formatMoney(quebraSobra)}</span>
                </div>
                ` : ''}
                
                <div class="divisor"></div>
                <div class="center" style="font-size: 10px; margin-top: 15px; padding-bottom: 10mm;">
                    Impresso em: ${new Date().toLocaleString('pt-BR')}<br>
                    RestPro - Sistema de Gestão
                </div>
            </body>
            </html>
        `;
        
        printWindow.document.write(html);
        printWindow.document.close();
        setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
    };

    return (
        <DashboardLayout user={auth?.user}>
            <Head title={`Caixa #${caixa.id} - Detalhes`} />
            <style>{`
                @media print {
                    @page { size: A4; margin: 10mm; }
                    body { background: white !important; }
                    nav, aside, .print\\:hidden { display: none !important; }
                    main { padding: 0 !important; margin: 0 !important; }
                    .shadow-sm { box-shadow: none !important; border: 1px solid #e5e7eb !important; }
                    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                }
            `}</style>

            <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link
                        href={route('caixa.index')}
                        className="p-2 bg-white border rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            Detalhes do Caixa #{caixa.id}
                            <span className="text-sm font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                {caixa.status === 'fechado' ? 'Fechado' : 'Aberto'}
                            </span>
                        </h2>
                        <p className="text-gray-500 text-sm flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(caixa.data).toLocaleDateString('pt-BR')}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 print:hidden">
                    <button 
                        onClick={handleImprimirTermica}
                        className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                    >
                        <Printer className="w-4 h-4" />
                        Imprimir
                    </button>
                    <button 
                        onClick={() => window.print()}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        Exportar PDF
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Card Operadores */}
                <div className="bg-white p-6 rounded-xl border shadow-sm">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4 flex items-center gap-2">
                        <User className="w-4 h-4" /> Operadores
                    </h3>
                    <div className="space-y-3">
                        <div>
                            <p className="text-xs text-gray-400">Aberto por:</p>
                            <p className="font-medium text-gray-800">{caixa.usuario?.name || 'Sistema'}</p>
                            <p className="text-xs text-gray-500">{formatDate(caixa.created_at)}</p>
                        </div>
                        {caixa.fechamento_at && (
                            <div className="pt-3 border-t">
                                <p className="text-xs text-gray-400">Fechado por:</p>
                                <p className="font-medium text-gray-800">{caixa.fechamento?.usuario?.name || caixa.usuario?.name}</p>
                                <p className="text-xs text-gray-500">{formatDate(caixa.fechamento_at)}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Card Resumo Financeiro */}
                <div className="bg-white p-6 rounded-xl border shadow-sm">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4 flex items-center gap-2">
                        <DollarSign className="w-4 h-4" /> Resumo Financeiro
                    </h3>
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Saldo Inicial:</span>
                            <span className="font-medium">{formatMoney(caixa.saldo_inicial)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Total de Vendas:</span>
                            <span className="font-medium text-green-600">{formatMoney(totalVendas)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Suprimentos (+):</span>
                            <span className="font-medium text-blue-600">{formatMoney(caixa.suprimentos)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Sangrias (-):</span>
                            <span className="font-medium text-red-600">{formatMoney(caixa.sangrias)}</span>
                        </div>
                        <div className="pt-2 mt-2 border-t flex justify-between font-bold text-gray-800">
                            <span>Saldo Final:</span>
                            <span>{formatMoney(caixa.saldo_final)}</span>
                        </div>
                    </div>
                </div>

                {/* Card Quebra/Sobra */}
                <div className={`p-6 rounded-xl border shadow-sm ${quebraSobra === 0 ? 'bg-gray-50 border-gray-200' : quebraSobra > 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4 flex items-center gap-2">
                        <AlertCircle className={`w-4 h-4 ${quebraSobra === 0 ? 'text-gray-400' : quebraSobra > 0 ? 'text-green-500' : 'text-red-500'}`} />
                        Status de Fechamento
                    </h3>
                    <div className="text-center py-2">
                        <p className="text-xs text-gray-500 mb-1">Diferença de Caixa</p>
                        <p className={`text-3xl font-black ${quebraSobra === 0 ? 'text-gray-600' : quebraSobra > 0 ? 'text-green-700' : 'text-red-700'}`}>
                            {quebraSobra > 0 ? '+' : ''}{formatMoney(quebraSobra)}
                        </p>
                        <p className={`text-xs mt-2 font-medium ${quebraSobra === 0 ? 'text-gray-400' : quebraSobra > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {quebraSobra === 0 ? 'Caixa fechado exatamente' : quebraSobra > 0 ? 'Houve sobra no caixa' : 'Houve quebra (falta dinheiro)'}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Vendas por Modalidade */}
                <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                    <div className="p-4 border-b bg-gray-50">
                        <h3 className="font-bold text-gray-700">Vendas por Modalidade</h3>
                    </div>
                    <div className="p-6">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                    <DollarSign className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">Dinheiro</p>
                                    <div className="w-full bg-gray-100 h-2 rounded-full mt-1">
                                        <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(caixa.vendas_dinheiro / totalVendas) * 100 || 0}%` }}></div>
                                    </div>
                                </div>
                                <span className="font-bold">{formatMoney(caixa.vendas_dinheiro)}</span>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">
                                    <Laptop className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">PIX</p>
                                    <div className="w-full bg-gray-100 h-2 rounded-full mt-1">
                                        <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${(caixa.vendas_pix / totalVendas) * 100 || 0}%` }}></div>
                                    </div>
                                </div>
                                <span className="font-bold">{formatMoney(caixa.vendas_pix)}</span>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                    <CreditCard className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">Cartão (Crédito/Débito)</p>
                                    <div className="w-full bg-gray-100 h-2 rounded-full mt-1">
                                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(caixa.vendas_cartao / totalVendas) * 100 || 0}%` }}></div>
                                    </div>
                                </div>
                                <span className="font-bold">{formatMoney(caixa.vendas_cartao)}</span>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">
                                    <ShoppingBag className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">Voucher/Outros</p>
                                    <div className="w-full bg-gray-100 h-2 rounded-full mt-1">
                                        <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${(caixa.vendas_voucher / totalVendas) * 100 || 0}%` }}></div>
                                    </div>
                                </div>
                                <span className="font-bold">{formatMoney(caixa.vendas_voucher)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Movimentações do Período */}
                <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                    <div className="p-4 border-b bg-gray-50">
                        <h3 className="font-bold text-gray-700">Movimentações Extras</h3>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 sticky top-0 border-b">
                                <tr>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Hora</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Tipo</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Motivo</th>
                                    <th className="text-right px-4 py-3 font-medium text-gray-500">Valor</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {caixa.movimentos?.filter(m => m.tipo !== 'venda').map((mov) => (
                                    <tr key={mov.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{new Date(mov.created_at).toLocaleTimeString('pt-BR')}</td>
                                        <td className="px-4 py-3 capitalize">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                mov.tipo === 'suprimento' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                                {mov.tipo}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">{mov.motivo || '-'}</td>
                                        <td className={`px-4 py-3 text-right font-bold ${mov.tipo === 'suprimento' ? 'text-green-600' : 'text-red-600'}`}>
                                            {mov.tipo === 'suprimento' ? '+' : '-'}{formatMoney(mov.valor)}
                                        </td>
                                    </tr>
                                ))}
                                {(!caixa.movimentos || caixa.movimentos.filter(m => m.tipo !== 'venda').length === 0) && (
                                    <tr>
                                        <td colSpan="4" className="px-4 py-8 text-center text-gray-400">Nenhuma movimentação extra registrada.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Observações de Fechamento */}
            {caixa.observacoes && (
                <div className="mt-8 bg-amber-50 border border-amber-100 rounded-xl p-6">
                    <h3 className="font-bold text-amber-800 mb-2 flex items-center gap-2">
                        <FileText className="w-5 h-5" /> Observações de Fechamento
                    </h3>
                    <p className="text-amber-700 text-sm whitespace-pre-wrap">{caixa.observacoes}</p>
                </div>
            )}
        </DashboardLayout>
    );
}
