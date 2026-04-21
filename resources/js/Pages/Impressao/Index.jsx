import React, { useState, useEffect, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { Printer, Usb, Wifi, CheckCircle, XCircle, Loader2, FileText } from 'lucide-react';

const ESC = 0x1B;
const GS = 0x1D;

const comandos = {
    init: [ESC, 0x40],
    alinhamentoEsquerda: [ESC, 0x61, 0x00],
    alinhamentoCentro: [ESC, 0x61, 0x01],
    alinhamentoDireita: [ESC, 0x61, 0x02],
    negritoOn: [ESC, 0x45, 0x01],
    negritoOff: [ESC, 0x45, 0x00],
    fonteTabela: [ESC, 0x21, 0x00],
    corteTotal: [GS, 0x56, 0x00],
    linhaBranco: [0x0A],
    beep: [ESC, 0x42, 0x05, 0x09],
};

function convertToUint8Array(comandos) {
    const array = [];
    comandos.forEach(cmd => {
        if (Array.isArray(cmd)) {
            cmd.forEach(b => array.push(b));
        } else {
            array.push(cmd);
        }
    });
    return new Uint8Array(array);
}

function textToUnicode(text) {
    const bytes = [];
    for (let i = 0; i < text.length; i++) {
        const charCode = text.charCodeAt(i);
        bytes.push(charCode >> 8, charCode & 0xFF);
    }
    return bytes;
}

function formatarComanda(dados) {
    const commands = [];
    
    commands.push(comandos.init);
    commands.push(comandos.negritoOn);
    commands.push(comandos.alinhamentoCentro);
    commands.push(textToUnicode('RESTAURANTE'));
    commands.push(comandos.linhaBranco);
    commands.push(comandos.negritoOff);
    commands.push(textToUnicode('------------------------'));
    commands.push(comandos.linhaBranco);
    commands.push(comandos.alinhamentoEsquerda);
    commands.push(textToUnicode(`Mesa: ${dados.mesa || '-'}`));
    commands.push(textToUnicode(`Garçom: ${dados.garcom || '-'}`));
    commands.push(textToUnicode(`Data: ${dados.data}`));
    commands.push(comandos.linhaBranco);
    commands.push(textToUnicode('------------------------'));
    commands.push(comandos.linhaBranco);
    
    commands.push(comandos.negritoOn);
    commands.push(textToUnicode('ITENS:'));
    commands.push(comandos.negritoOff);
    commands.push(comandos.linhaBranco);
    
    dados.itens.forEach(item => {
        const linha = `${item.quantidade}x ${item.nome}`;
        commands.push(textToUnicode(linha));
        if (item.observacoes) {
            commands.push(textToUnicode(`   - ${item.observacoes}`));
        }
        commands.push(comandos.linhaBranco);
    });
    
    commands.push(comandos.linhaBranco);
    commands.push(textToUnicode('------------------------'));
    commands.push(comandos.linhaBranco);
    commands.push(textToUnicode(`TOTAL: R$ ${dados.total.toFixed(2)}`));
    commands.push(comandos.linhaBranco);
    commands.push(comandos.linhaBranco);
    commands.push(comandos.corteTotal);
    commands.push(comandos.beep);
    
    return convertToUint8Array(commands);
}

export default function ImpressaoIndex({ auth }) {
    const [dispositivo, setDispositivo] = useState(null);
    const [conectando, setConectando] = useState(false);
    const [status, setStatus] = useState('desconectado');
    const [mensagem, setMensagem] = useState('');
    const [logs, setLogs] = useState([]);
    
    const deviceRef = useRef(null);
    
    const adicionarLog = (texto) => {
        const time = new Date().toLocaleTimeString('pt-BR');
        setLogs(prev => [...prev.slice(-9), `${time} - ${texto}`]);
    };
    
    const conectarImpressora = async () => {
        setConectando(true);
        setMensagem('');
        
        try {
            const device = await navigator.usb.requestDevice({
                filters: [
                    { vendorId: 0x04B8 },
                    { vendorId: 0x0519 },
                    { vendorId: 0x0483 },
                    { vendorId: 0x0471 },
                    { vendorId: 0x1A86 },
                    { vendorId: 0x0DDD },
                    { vendorId: 0x0525 },
                ],
            });
            
            if (!device) {
                throw new Error('Nenhuma impressora encontrada');
            }
            
            await device.open();
            
            if (device.configuration === null) {
                await device.selectConfiguration(1);
            }
            
            await device.claimInterface(0);
            
            deviceRef.current = device;
            setDispositivo(device);
            setStatus('conectado');
            adicionarLog(`Conectado: ${device.productName}`);
            setMensagem(`Impressora conectada: ${device.productName}`);
            
        } catch (error) {
            setStatus('erro');
            adicionarLog(`Erro: ${error.message}`);
            setMensagem(error.message || 'Erro ao conectar impressora');
        } finally {
            setConectando(false);
        }
    };
    
    const desconectar = async () => {
        if (deviceRef.current) {
            try {
                await deviceRef.current.releaseInterface(0);
                deviceRef.current.close();
            } catch (e) {}
        }
        deviceRef.current = null;
        setDispositivo(null);
        setStatus('desconectado');
        adicionarLog('Desconectado');
        setMensagem('');
    };
    
    const imprimirTexto = async (texto) => {
        if (!deviceRef.current) {
            adicionarLog('Erro: impressora não conectada');
            return;
        }
        
        try {
            const encoder = new TextEncoder();
            const dados = encoder.encode(texto + '\n');
            
            await deviceRef.current.transferOut(1, dados);
            adicionarLog('Impresso com sucesso');
        } catch (error) {
            adicionarLog(`Erro: ${error.message}`);
        }
    };
    
    const testarImpressora = async () => {
        await imprimirTexto('\n\n=== TESTE DE IMPRESSAO ===\n\nRestPro - Sistema de Restaurante\nImpressora USB OK!\n\n\n');
    };
    
    useEffect(() => {
        return () => {
            if (deviceRef.current) {
                deviceRef.current.close().catch(() => {});
            }
        };
    }, []);
    
    const getStatusColor = () => {
        switch (status) {
            case 'conectado': return 'text-green-600';
            case 'erro': return 'text-red-600';
            default: return 'text-gray-400';
        }
    };
    
    return (
        <DashboardLayout>
            <Head title="Impressão USB" />
            
            <div className="p-6">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">Impressão Thermal USB</h1>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <Printer className="w-5 h-5" />
                            Conexão USB
                        </h2>
                        
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`w-3 h-3 rounded-full ${status === 'conectado' ? 'bg-green-500' : status === 'erro' ? 'bg-red-500' : 'bg-gray-300'}`} />
                            <span className={`font-medium ${getStatusColor()}`}>
                                {status === 'conectado' ? 'Conectada' : status === 'erro' ? 'Erro' : 'Desconectada'}
                            </span>
                        </div>
                        
                        {mensagem && (
                            <div className={`p-3 rounded-lg mb-4 ${status === 'conectado' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                {mensagem}
                            </div>
                        )}
                        
                        {status === 'conectado' ? (
                            <div className="space-y-3">
                                <button
                                    onClick={testarImpressora}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    <CheckCircle className="w-4 h-4" />
                                    Testar Impressora
                                </button>
                                
                                <button
                                    onClick={desconectar}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                                >
                                    <XCircle className="w-4 h-4" />
                                    Desconectar
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={conectarImpressora}
                                disabled={conectando}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                            >
                                {conectando ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Conectando...
                                    </>
                                ) : (
                                    <>
                                        <Usb className="w-4 h-4" />
                                        Conectar Impressora
                                    </>
                                )}
                            </button>
                        )}
                        
                        <div className="mt-4 text-sm text-gray-500">
                            <p className="font-medium mb-2">Impressoras compatíveis:</p>
                            <ul className="list-disc list-inside space-y-1">
                                <li>Epson TM-T20/TM-T88</li>
                                <li>Elgin i9, Epson TM-P80</li>
                                <li>Daruma DR700</li>
                                <li> outras compatíveis ESC/POS</li>
                            </ul>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <FileText className="w-5 h-5" />
                            Logs
                        </h2>
                        
                        <div className="bg-gray-50 rounded-lg p-4 h-64 overflow-y-auto font-mono text-xs">
                            {logs.length === 0 ? (
                                <p className="text-gray-400">Aguardando日志...</p>
                            ) : (
                                logs.map((log, i) => (
                                    <div key={i} className="mb-1">{log}</div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
                    <h3 className="font-medium text-yellow-800 mb-2">Como usar:</h3>
                    <ol className="list-decimal list-inside text-sm text-yellow-700 space-y-1">
                        <li>Conecte a impressora thermal na porta USB</li>
                        <li>Clique em "Conectar Impressora" e selecione o dispositivo</li>
                        <li>Após conectar, clique em "Testar" para verificar se está funcionando</li>
                        <li>Na tela do PDV/Fechamento, terá opção de imprimir via USB</li>
                    </ol>
                </div>
            </div>
        </DashboardLayout>
    );
}