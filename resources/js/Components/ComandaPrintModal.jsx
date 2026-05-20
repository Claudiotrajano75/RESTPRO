import { Flame, Wine, Pizza, QrCode, Clock, MapPin } from 'lucide-react';

export default function ComandaPrintModal({ isOpen, onClose, pedido, mesa }) {
    if (!isOpen || !pedido) return null;

    const agruparPorSetor = () => {
        const grupos = {};

        pedido.itens?.forEach(item => {
            // Setor unificado: usa item.item.setor (tabela cardapio_itens) ou
            // o setor gravado no proprio pedido_item como fallback. O campo
            // setor_impressao foi removido — agora ha um unico campo setor.
            const setor = item.item?.setor || item.setor || 'Cozinha';

            if (!grupos[setor]) {
                grupos[setor] = [];
            }
            grupos[setor].push(item);
        });

        return grupos;
    };

    const grupos = agruparPorSetor();
    const dataAtual = new Date();
    const horaFormatada = dataAtual.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const dataFormatada = dataAtual.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

    const getIconSetor = (setorNome) => {
        switch (setorNome.toLowerCase()) {
            case 'cozinha': return <Flame className="w-5 h-5" />;
            case 'bar': return <Wine className="w-5 h-5" />;
            case 'pizzaria': return <Pizza className="w-5 h-5" />;
            default: return <Flame className="w-5 h-5" />;
        }
    };

    const getCorSetor = (setorNome) => {
        switch (setorNome.toLowerCase()) {
            case 'cozinha': return { bg: '#DC2626', light: '#FEF2F2', text: '#991B1B' };
            case 'bar': return { bg: '#2563EB', light: '#EFF6FF', text: '#1E40AF' };
            case 'pizzaria': return { bg: '#D97706', light: '#FFFBEB', text: '#92400E' };
            default: return { bg: '#4B5563', light: '#F9FAFB', text: '#1F2937' };
        }
    };

    const handleImprimir = (setor) => {
        const itensSetor = grupos[setor] || [];
        const printWindow = window.open('', '_blank');
        
        let itensHtml = '';
        itensSetor.forEach(item => {
            let obsHtml = '';
            if (item.observacoes) {
                obsHtml = `
                    <div class="obs-container">
                        <span class="obs-icon">↳</span>
                        <span class="obs-text"><strong>OBS:</strong> ${item.observacoes}</span>
                    </div>
                `;
            }
            
            itensHtml += `
                <div class="item">
                    <div class="item-header">
                        <div class="item-qtd">[ ${item.quantidade}x ]</div>
                        <div class="item-nome">${item.item?.nome}</div>
                    </div>
                    ${obsHtml}
                </div>
            `;
        });

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Comanda - ${setor}</title>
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
                    }
                    /* Cabeçalho */
                    .setor-header {
                        background: #000;
                        color: #fff;
                        text-align: center;
                        font-size: 20px;
                        font-weight: bold;
                        padding: 8px 0;
                        text-transform: uppercase;
                        margin-bottom: 5px;
                        border-radius: 4px;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    .restaurante-nome {
                        text-align: center;
                        font-size: 14px;
                        font-weight: bold;
                        margin-bottom: 5px;
                    }
                    .divisor {
                        border-top: 2px dashed #000;
                        margin: 10px 0;
                    }
                    /* Info do Pedido */
                    .info-box {
                        text-align: center;
                        margin-bottom: 10px;
                    }
                    .mesa-destaque {
                        font-size: 24px;
                        font-weight: bold;
                        margin-bottom: 3px;
                    }
                    .data-hora, .garcom {
                        font-size: 13px;
                    }
                    
                    /* Itens */
                    .itens-container {
                        margin-top: 10px;
                    }
                    .item {
                        margin-bottom: 15px;
                    }
                    .item-header {
                        display: flex;
                        align-items: flex-start;
                        gap: 10px;
                    }
                    .item-qtd {
                        font-size: 20px;
                        font-weight: bold;
                        white-space: nowrap;
                    }
                    .item-nome {
                        font-size: 18px;
                        font-weight: bold;
                        padding-top: 2px;
                    }
                    .obs-container {
                        display: flex;
                        gap: 6px;
                        margin-top: 4px;
                        padding-left: 20px;
                    }
                    .obs-icon {
                        font-size: 16px;
                        font-weight: bold;
                    }
                    .obs-text {
                        font-size: 15px;
                        font-weight: normal;
                        font-style: italic;
                    }
                    
                    /* Rodapé */
                    .footer {
                        text-align: center;
                        margin-top: 15px;
                        font-size: 12px;
                        padding-bottom: 15mm; /* Margem extra para a guilhotina não cortar o texto */
                    }
                    .pedido-id {
                        font-weight: bold;
                        font-size: 14px;
                    }
                </style>
            </head>
            <body>
                <div class="setor-header">${setor}</div>
                <div class="restaurante-nome">RESTPRO</div>
                
                <div class="divisor"></div>
                
                <div class="info-box">
                    <div class="mesa-destaque">MESA ${mesa?.numero_mesa || 'BALCÃO'}</div>
                    <div class="garcom">Op/Garçom: ${pedido?.garcom?.name || 'Balcão'}</div>
                    <div class="data-hora">Impresso: ${dataFormatada} às ${horaFormatada}</div>
                </div>

                <div class="divisor"></div>

                <div class="itens-container">
                    ${itensHtml}
                </div>

                <div class="divisor"></div>

                <div class="footer">
                    <div class="pedido-id">Pedido #${String(pedido?.id).slice(-6).toUpperCase()}</div>
                    <div>*** Fim da Impressão ***</div>
                </div>
            </body>
            </html>
        `);
        printWindow.document.close();
        setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
    };

    const handleImprimirTodas = () => {
        Object.keys(grupos).forEach((setor, index) => setTimeout(() => handleImprimir(setor), index * 300));
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="bg-gray-800 text-white px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                            <QrCode className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">COMANDAS</h2>
                            <p className="text-xs text-gray-300">Clique na comanda para imprimir</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <p className="font-bold">Mesa {mesa?.numero_mesa}</p>
                            <p className="text-xs text-gray-300">{dataFormatada} {horaFormatada}</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="p-4 bg-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span>{horaFormatada}</span>
                            <span className="mx-2">•</span>
                            <MapPin className="w-4 h-4" />
                            <span>Mesa {mesa?.numero_mesa}</span>
                            <span className="mx-2">•</span>
                            <span>{pedido.itens?.length || 0} itens</span>
                        </div>
                        <button
                            onClick={handleImprimirTodas}
                            className="px-4 py-2 bg-gray-800 text-white rounded-lg text-sm font-medium hover:bg-gray-700"
                        >
                            Imprimir Todas
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.entries(grupos).map(([setor, itens]) => {
                            const cores = getCorSetor(setor);
                            return (
                                <div 
                                    key={setor}
                                    id={`comanda-${setor.replace(/\s+/g, '-')}`}
                                    className="bg-white rounded-xl overflow-hidden border-2 shadow-lg cursor-pointer hover:shadow-xl transition-shadow"
                                    style={{ borderColor: cores.bg }}
                                    onClick={() => handleImprimir(setor)}
                                >
                                    <div 
                                        className="px-4 py-3 flex items-center justify-center gap-2"
                                        style={{ backgroundColor: cores.bg, color: 'white' }}
                                    >
                                        {getIconSetor(setor)}
                                        <span className="font-bold text-lg">{setor.toUpperCase()}</span>
                                    </div>
                                    
                                    <div className="p-4">
                                        <div className="text-center border-b-2 border-dashed pb-3 mb-3" style={{ borderColor: cores.bg }}>
                                            <p className="font-bold text-lg" style={{ color: cores.text }}>RESTPRO</p>
                                            <p className="text-xs text-gray-500">Mesa {mesa?.numero_mesa} • {horaFormatada}</p>
                                        </div>

                                        <div className="space-y-2">
                                            {itens.map((item, idx) => (
                                                <div 
                                                    key={idx} 
                                                    className="flex items-start gap-3 p-3 rounded-lg"
                                                    style={{ backgroundColor: cores.light }}
                                                >
                                                    <span className="text-2xl font-bold" style={{ color: cores.text }}>
                                                        {item.quantidade}x
                                                    </span>
                                                    <div className="flex-1">
                                                        <p className="font-bold text-sm" style={{ color: cores.text }}>
                                                            {item.item?.nome}
                                                        </p>
                                                        {item.observacoes && (
                                                            <p 
                                                                className="text-xs font-bold mt-1 px-2 py-1 rounded"
                                                                style={{ backgroundColor: cores.bg, color: 'white' }}
                                                            >
                                                                ⚠ {item.observacoes}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="border-t-2 border-dashed mt-3 pt-3 text-center">
                                            <p className="text-xs font-mono font-bold" style={{ color: cores.text }}>
                                                #{pedido.id?.slice(-6).toUpperCase()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {Object.keys(grupos).length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            <QrCode className="w-16 h-16 mx-auto mb-4 opacity-50" />
                            <p>Nenhum item no pedido</p>
                        </div>
                    )}
                </div>

                <div className="px-4 py-3 bg-gray-50 border-t flex justify-between items-center text-sm text-gray-500">
                    <span>Papel Térmico 80mm</span>
                    <button onClick={onClose} className="px-4 py-1.5 bg-gray-200 rounded-lg hover:bg-gray-300">
                        Fechar
                    </button>
                </div>
            </div>
        </div>
    );
}