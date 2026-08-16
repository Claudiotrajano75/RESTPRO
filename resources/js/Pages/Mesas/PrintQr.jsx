import React, { useEffect } from 'react';
import { Head } from '@inertiajs/react';

export default function PrintQr({ mesas, empresa }) {
    useEffect(() => {
        // Tentar imprimir automaticamente assim que a página carregar
        setTimeout(() => {
            window.print();
        }, 1000);
    }, []);

    const empresaInfo = Array.isArray(empresa) ? empresa[0] : empresa;
    const empresaNome = empresaInfo?.nome || 'Restaurante';

    return (
        <div className="bg-white min-h-screen text-black">
            <Head title="Imprimir QR Codes" />

            {/* Print Styles */}
            <style dangerouslySetInnerHTML={{__html: `
                @media print {
                    @page { margin: 1cm; size: A4; }
                    body { background: white; -webkit-print-color-adjust: exact; }
                    .no-print { display: none !important; }
                    .page-break { page-break-inside: avoid; margin-bottom: 2cm; }
                }
            `}} />

            {/* Controle Flutuante (Não Impresso) */}
            <div className="no-print fixed top-4 right-4 flex gap-4 bg-white shadow-lg p-4 rounded-xl border border-gray-200 z-50">
                <button 
                    onClick={() => window.close()} 
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
                >
                    Fechar
                </button>
                <button 
                    onClick={() => window.print()} 
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
                >
                    Imprimir Novamente
                </button>
            </div>

            {/* Área de Impressão */}
            <div className="p-8 max-w-[21cm] mx-auto">
                <div className="grid grid-cols-2 gap-8">
                    {mesas.map(mesa => (
                        <div key={mesa.id} className="page-break flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-2xl relative">
                            
                            {/* Header do Card */}
                            <div className="text-center mb-6">
                                <h2 className="text-2xl font-bold text-gray-800 uppercase tracking-widest">{empresaNome}</h2>
                                <p className="text-sm text-gray-500 mt-1 uppercase font-medium tracking-widest">Cardápio Digital</p>
                            </div>

                            {/* QR Code SVG */}
                            <div className="bg-white p-2 rounded-xl border-4 border-gray-800 shadow-sm mb-6">
                                {mesa.qr_svg ? (
                                    <img 
                                        src={mesa.qr_svg} 
                                        alt={`QR Code Mesa ${mesa.numero_mesa}`} 
                                        className="w-48 h-48"
                                    />
                                ) : (
                                    <div className="w-48 h-48 flex items-center justify-center bg-gray-100 text-gray-400 text-sm text-center p-4">
                                        QR Code não gerado para esta mesa.
                                    </div>
                                )}
                            </div>

                            {/* Instrução */}
                            <div className="text-center mb-6">
                                <p className="font-medium text-gray-600">Aponte a câmera do seu celular<br/>para fazer o seu pedido.</p>
                            </div>

                            {/* Rodapé / Número da Mesa */}
                            <div className="w-full bg-gray-800 text-white text-center py-4 rounded-xl">
                                <h1 className="text-4xl font-black tracking-widest">MESA {mesa.numero_mesa}</h1>
                            </div>

                            {/* Linha de corte indicativa suave (opcional) */}
                            <div className="absolute -inset-2 border border-gray-100 rounded-3xl -z-10"></div>
                        </div>
                    ))}
                </div>
                {mesas.length === 0 && (
                    <div className="text-center text-gray-500 mt-20">
                        Nenhuma mesa selecionada para impressão.
                    </div>
                )}
            </div>
        </div>
    );
}
