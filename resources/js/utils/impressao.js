export const imprimirCupom = (tipo = 'conferencia', pedido, mesa, empresa, config) => {
    const { 
        subtotal, 
        taxaServico = 0,
        couvert = 0,
        desconto = 0, 
        total, 
        formaPagamento, 
        valorRecebido, 
        troco,
        dividirConta,
        pessoas,
        valorDividido 
    } = config;
    
    const printWindow = window.open('', '_blank');
    const dataAtual = new Date().toLocaleDateString('pt-BR');
    const horaAtual = new Date().toLocaleTimeString('pt-BR');
    const empresaNome = empresa?.nome || 'RESTPRO';
    
    let itensHtml = '';
    (pedido?.itens || []).forEach(item => {
        if (item.cancelado_em) return;
        const valorTotal = parseFloat(item.valor_total).toFixed(2);
        itensHtml += `
            <div class="item">
                <div class="item-linha">
                    <span class="item-qtd">${item.quantidade}x</span>
                    <span class="item-nome">${item.item?.nome}</span>
                    <span class="item-total">R$ ${valorTotal}</span>
                </div>
            </div>
        `;
    });

    const ehComprovante = tipo === 'comprovante';
    const titulo = ehComprovante ? 'COMPROVANTE DE PAGAMENTO' : 'EXTRATO DE CONFERÊNCIA';

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>${titulo}</title>
            <style>
                @page { size: 80mm auto; margin: 0; }
                * { box-sizing: border-box; margin: 0; padding: 0; }
                body { 
                    font-family: 'Courier New', Courier, monospace; 
                    width: 80mm; 
                    padding: 8mm 5mm; 
                    background: #fff; 
                    color: #000;
                    line-height: 1.3;
                    font-size: 13px;
                }
                .center { text-align: center; }
                .right { text-align: right; }
                .bold { font-weight: bold; }
                .text-lg { font-size: 16px; }
                .text-xl { font-size: 20px; }
                
                /* Cabeçalho */
                .header { margin-bottom: 10px; }
                .empresa-nome {
                    font-size: 22px;
                    font-weight: 900;
                    text-transform: uppercase;
                    margin-bottom: 2px;
                    letter-spacing: 1px;
                }
                .empresa-info { font-size: 11px; color: #333; }
                
                .divisor {
                    border-top: 1px dashed #000;
                    margin: 10px 0;
                }
                .divisor-duplo {
                    border-top: 3px double #000;
                    margin: 10px 0;
                }
                
                /* Info */
                .info-secao { margin-bottom: 10px; }
                .info-linha {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 2px;
                    font-size: 12px;
                }
                
                .alerta-nao-fiscal {
                    text-align: center;
                    font-weight: bold;
                    margin: 15px 0;
                    font-size: 14px;
                    border: 1px solid #000;
                    padding: 5px;
                }
                
                /* Itens */
                .itens-lista { margin: 10px 0; }
                .item { margin-bottom: 5px; }
                .item-linha { display: flex; justify-content: space-between; }
                .item-qtd { width: 15%; }
                .item-nome { width: 55%; font-weight: bold; }
                .item-total { width: 30%; text-align: right; }
                
                /* Totais */
                .totais { margin-top: 15px; }
                .total-linha {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 5px;
                }
                .total-destaque {
                    font-size: 18px;
                    font-weight: 900;
                    margin-top: 8px;
                    padding-top: 8px;
                    border-top: 1px solid #000;
                }
                
                /* Split */
                .split-info {
                    background: #eee;
                    padding: 5px;
                    margin-top: 10px;
                    text-align: center;
                    border-radius: 4px;
                }
                
                /* Pagamento */
                .pagamento-secao { margin-top: 15px; }
                
                /* QR Code / Marketing */
                .marketing {
                    margin-top: 25px;
                    text-align: center;
                }
                .qr-placeholder {
                    width: 30mm;
                    height: 30mm;
                    border: 2px solid #000;
                    margin: 10px auto;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 10px;
                    font-weight: bold;
                }
                
                /* Rodapé */
                .footer {
                    text-align: center;
                    margin-top: 30px;
                    padding-bottom: 15mm;
                }
                .footer-msg { font-size: 16px; font-weight: bold; margin-bottom: 5px; }
                .footer-sys { font-size: 10px; opacity: 0.7; }
            </style>
        </head>
        <body>
            <div class="header center">
                <div class="empresa-nome">${empresaNome}</div>
                <div class="empresa-info">
                    ${empresa?.endereco || 'Endereço não cadastrado'}<br>
                    CNPJ: ${empresa?.cnpj || '00.000.000/0001-00'} · Tel: ${empresa?.telefone || '(00) 0000-0000'}
                </div>
            </div>
            
            <div class="divisor-duplo"></div>
            
            <div class="info-secao">
                <div class="center bold text-lg" style="margin-bottom: 5px;">
                    MESA ${mesa?.numero_mesa || pedido.mesa?.numero_mesa || 'BALCÃO'}
                </div>
                <div class="info-linha">
                    <span>Pedido:</span>
                    <span>#${pedido?.numero || pedido?.id?.slice?.(-8) || pedido?.id}</span>
                </div>
                <div class="info-linha">
                    <span>Data/Hora:</span>
                    <span>${dataAtual} ${horaAtual}</span>
                </div>
                <div class="info-linha">
                    <span>Atendente:</span>
                    <span>${pedido?.garcom?.name || 'Caixa'}</span>
                </div>
                <div class="info-linha">
                    <span>Comanda:</span>
                    <span>${pedido.comanda_nome || (pedido.comanda_numero ? 'Comanda ' + pedido.comanda_numero : '-')}</span>
                </div>
            </div>
            
            <div class="alerta-nao-fiscal">
                *** NÃO É DOCUMENTO FISCAL ***<br>
                ${titulo}
            </div>
            
            <div class="divisor"></div>
            
            <div class="itens-lista">
                <div class="item-linha bold" style="margin-bottom: 8px; border-bottom: 1px solid #eee;">
                    <span class="item-qtd">QTD</span>
                    <span class="item-nome">DESCRIÇÃO</span>
                    <span class="item-total">VALOR</span>
                </div>
                ${itensHtml}
            </div>
            
            <div class="divisor"></div>
            
            <div class="totais">
                <div class="total-linha">
                    <span>Subtotal:</span>
                    <span>R$ ${subtotal.toFixed(2)}</span>
                </div>
                ${taxaServico > 0 ? `
                <div class="total-linha">
                    <span>Taxa de Serviço:</span>
                    <span>R$ ${taxaServico.toFixed(2)}</span>
                </div>` : ''}
                ${couvert > 0 ? `
                <div class="total-linha">
                    <span>Couvert Artístico:</span>
                    <span>R$ ${couvert.toFixed(2)}</span>
                </div>` : ''}
                ${desconto > 0 ? `
                <div class="total-linha" style="font-weight: bold;">
                    <span>Desconto:</span>
                    <span>-R$ ${desconto.toFixed(2)}</span>
                </div>` : ''}
                
                <div class="total-linha total-destaque">
                    <span>TOTAL ${ehComprovante ? 'PAGO' : 'A PAGAR'}:</span>
                    <span>R$ ${total.toFixed(2)}</span>
                </div>

                ${dividirConta && pessoas > 1 ? `
                <div class="split-info">
                    <div class="bold">CONTA DIVIDIDA</div>
                    <div>${pessoas} pessoas x R$ ${valorDividido.toFixed(2)}</div>
                </div>
                ` : ''}
            </div>
            
            ${ehComprovante ? `
            <div class="pagamento-secao">
                <div class="divisor"></div>
                <div class="total-linha bold">
                    <span>FORMA DE PAGAMENTO:</span>
                    <span style="text-transform: uppercase;">${formaPagamento?.replace(/_/g, ' ') || 'N/A'}</span>
                </div>
                ${formaPagamento === 'dinheiro' ? `
                <div class="total-linha">
                    <span>Valor Recebido:</span>
                    <span>R$ ${parseFloat(valorRecebido || 0).toFixed(2)}</span>
                </div>
                <div class="total-linha bold text-lg">
                    <span>TROCO:</span>
                    <span>R$ ${troco.toFixed(2)}</span>
                </div>
                ` : ''}
            </div>
            ` : ''}


            <div class="footer">
                <div class="divisor"></div>
                <div class="footer-msg">OBRIGADO E VOLTE SEMPRE!</div>
                <div class="footer-sys">RestPro - Soluções Inteligentes</div>
            </div>
        </body>
        </html>
    `);
    printWindow.document.close();
    setTimeout(() => { 
        printWindow.print(); 
        printWindow.close(); 
    }, 150);
};
