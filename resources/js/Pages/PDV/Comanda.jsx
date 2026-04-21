import React from 'react';
import { Head } from '@inertiajs/react';

export default function Comanda({ pedido, atendimento, subtotal, taxaServico, totalComTaxa }) {
    const dataAtual = new Date().toLocaleDateString('pt-BR');
    const horaAtual = new Date().toLocaleTimeString('pt-BR');

    return (
        <div className="p-4 max-w-[300px] mx-auto bg-white font-mono text-sm">
            <Head title="Comanda" />

            <div className="text-center border-b border-dashed border-gray-400 pb-4 mb-4">
                <h1 className="text-lg font-bold">GASTRO</h1>
                <p className="text-xs text-gray-500">Sistema de Restaurante</p>
                <p className="text-xs text-gray-500 mt-1">CNPJ: 00.000.000/0001-00</p>
            </div>

            <div className="border-b border-dashed border-gray-400 pb-4 mb-4">
                <p className="font-bold">COMANDA</p>
                <div className="flex justify-between mt-2">
                    <span>Mesa:</span>
                    <span className="font-bold">{pedido.mesa.numero_mesa}</span>
                </div>
                <div className="flex justify-between">
                    <span>Data:</span>
                    <span>{dataAtual}</span>
                </div>
                <div className="flex justify-between">
                    <span>Hora:</span>
                    <span>{horaAtual}</span>
                </div>
                {atendimento && (
                    <div className="flex justify-between">
                        <span>Garçom:</span>
                        <span>{atendimento.garcom?.name || 'N/A'}</span>
                    </div>
                )}
            </div>

            <div className="border-b border-dashed border-gray-400 pb-4 mb-4">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-gray-300">
                            <th className="text-left py-1">Qtd</th>
                            <th className="text-left py-1">Descrição</th>
                            <th className="text-right py-1">Valor</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pedido.itens.map(item => (
                            <tr key={item.id} className="border-b border-gray-100">
                                <td className="py-1">{item.quantidade}x</td>
                                <td className="py-1 px-2">{item.item.nome}</td>
                                <td className="text-right py-1">R$ {parseFloat(item.valor_total).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="border-b border-dashed border-gray-400 pb-4 mb-4">
                <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>R$ {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Taxa Serviço (10%):</span>
                    <span>R$ {taxaServico.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-base mt-2 pt-2 border-t border-gray-400">
                    <span>TOTAL:</span>
                    <span>R$ {totalComTaxa.toFixed(2)}</span>
                </div>
            </div>

            <div className="text-center">
                <p className="text-xs text-gray-500">------------------------------</p>
                <p className="text-sm font-bold">OBRIGADO PELA PREFERÊNCIA!</p>
                <p className="text-xs text-gray-500 mt-2">Volte sempre!</p>
                <p className="text-xs text-gray-400 mt-4">Powered by RestPro</p>
            </div>

            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .p-4, .p-4 * {
                        visibility: visible;
                    }
                    .p-4 {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 80mm;
                    }
                }
            `}</style>
        </div>
    );
}
