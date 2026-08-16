import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, Home } from 'lucide-react';

export default function Invalido({ mensagem }) {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <Head title="QR Code Inválido" />
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-sm w-full">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="w-10 h-10 text-red-500" />
                </div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">Ops!</h1>
                <p className="text-gray-500 mb-6">{mensagem || 'QR Code inválido ou expirado.'}</p>
                <p className="text-sm text-gray-400 mb-4">
                    Peça para o garçom verificar o QR Code da mesa ou escaneie novamente.
                </p>
            </div>
        </div>
    );
}
