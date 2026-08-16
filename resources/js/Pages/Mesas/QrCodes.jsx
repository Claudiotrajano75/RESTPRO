import React, { useState } from 'react';
import { useConfirm } from '@/Components/ConfirmModal';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { QrCode, Printer, CheckSquare, Square, RefreshCw, Eye } from 'lucide-react';

export default function QrCodes({ auth, mesas }) {
    const [selecionadas, setSelecionadas] = useState([]);
    
    const todasAtivasSelecionadas = selecionadas.length > 0 && 
        selecionadas.length === mesas.filter(m => m.qr_ativo).length;

    const toggleSelecao = (id) => {
        if (selecionadas.includes(id)) {
            setSelecionadas(selecionadas.filter(mId => mId !== id));
        } else {
            setSelecionadas([...selecionadas, id]);
        }
    };

    const toggleTodas = () => {
        if (todasAtivasSelecionadas) {
            setSelecionadas([]);
        } else {
            setSelecionadas(mesas.filter(m => m.qr_ativo).map(m => m.id));
        }
    };

    const imprimirLote = () => {
        if (selecionadas.length === 0) return alert('Selecione pelo menos uma mesa para imprimir.');
        
        // Abrir em nova aba
        const url = route('mesas.qrcode.imprimir-lote') + '?mesas=' + selecionadas.join(',');
        window.open(url, '_blank');
    };

    const confirmQr = useConfirm();

    const gerarTodos = async () => {
        const ok = await confirmQr({
            title: 'Gerar QR Codes',
            message: 'Deseja gerar links de QR Code para todas as mesas que ainda não possuem?',
            confirmText: 'Gerar',
            variant: 'info',
        });
        if (!ok) return;
        const mesasSemQr = mesas.filter(m => !m.codigo_qr);
        if (mesasSemQr.length === 0) return alert('Todas as mesas já possuem QR Code gerado.');
        alert('Funcionalidade em desenvolvimento para lote. Use o botão de "Gerar" nas mesas da tela principal.');
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight flex items-center gap-2">
                    <QrCode className="w-6 h-6 text-indigo-600" />
                    Gerenciador de QR Codes
                </h2>
            }
        >
            <Head title="Gerenciar QR Codes" />

            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">Impressão de Cardápios</h3>
                            <p className="text-gray-500 text-sm mt-1">Selecione as mesas que deseja imprimir o QRCode para os displays.</p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={gerarTodos}
                                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors shadow-sm font-medium text-sm"
                            >
                                <RefreshCw className="w-4 h-4" />
                                <span className="hidden sm:inline">Gerar Faltantes</span>
                            </button>
                            <button
                                onClick={imprimirLote}
                                disabled={selecionadas.length === 0}
                                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm font-medium text-sm ${
                                    selecionadas.length > 0 
                                        ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                }`}
                            >
                                <Printer className="w-4 h-4" />
                                <span>Imprimir Selecionados ({selecionadas.length})</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="p-4 w-12">
                                        <button onClick={toggleTodas} className="text-gray-400 hover:text-indigo-600">
                                            {todasAtivasSelecionadas ? (
                                                <CheckSquare className="w-5 h-5 text-indigo-600" />
                                            ) : (
                                                <Square className="w-5 h-5" />
                                            )}
                                        </button>
                                    </th>
                                    <th className="p-4 font-semibold text-gray-600">Mesa</th>
                                    <th className="p-4 font-semibold text-gray-600">Status QR</th>
                                    <th className="p-4 font-semibold text-gray-600">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {mesas.map((mesa) => {
                                    const isSelected = selecionadas.includes(mesa.id);
                                    const hasQr = !!mesa.codigo_qr;
                                    const isActive = mesa.qr_ativo;

                                    return (
                                        <tr key={mesa.id} className={`hover:bg-gray-50 transition-colors ${isSelected ? 'bg-indigo-50/30' : ''}`}>
                                            <td className="p-4">
                                                <button 
                                                    onClick={() => isActive && toggleSelecao(mesa.id)}
                                                    disabled={!isActive}
                                                    className={`${isActive ? 'text-gray-400 hover:text-indigo-600' : 'text-gray-200 cursor-not-allowed'}`}
                                                >
                                                    {isSelected ? (
                                                        <CheckSquare className="w-5 h-5 text-indigo-600" />
                                                    ) : (
                                                        <Square className="w-5 h-5" />
                                                    )}
                                                </button>
                                            </td>
                                            <td className="p-4 font-medium text-gray-800">
                                                Mesa {mesa.numero_mesa}
                                            </td>
                                            <td className="p-4">
                                                {!hasQr ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                        Não Gerado
                                                    </span>
                                                ) : !isActive ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                        Desativado
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        Pronto para Impressão
                                                    </span>
                                                )}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex gap-2">
                                                    {hasQr && (
                                                        <a
                                                            href={route('cardapio.qr', mesa.codigo_qr)}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                            title="Visualizar Cardápio"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </a>
                                                    )}
                                                    <button
                                                        onClick={() => window.open(route('mesas.qrcode.imprimir-lote') + '?mesas=' + mesa.id, '_blank')}
                                                        disabled={!isActive}
                                                        className={`p-2 rounded-lg transition-colors ${
                                                            isActive 
                                                                ? 'text-gray-500 hover:text-indigo-600 hover:bg-indigo-50' 
                                                                : 'text-gray-300 cursor-not-allowed'
                                                        }`}
                                                        title="Imprimir Individual"
                                                    >
                                                        <Printer className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {mesas.length === 0 && (
                            <div className="p-8 text-center text-gray-500">
                                Nenhuma mesa cadastrada ainda.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
