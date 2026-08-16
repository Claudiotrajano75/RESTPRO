import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, Link } from '@inertiajs/react';
import { Copy, Clock, CheckCircle, ArrowLeft } from 'lucide-react';
import { useState } from 'react';

export default function Checkout({ auth, plano, pixCode, qrCode, valor, expiracao, assinaturaId }) {
    const [copied, setCopied] = useState(false);

    const copyPixCode = () => {
        navigator.clipboard.writeText(pixCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <DashboardLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-4">
                    <Link
                        href={route('assinatura.index')}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </Link>
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800">Pagamento</h2>
                        <p className="text-sm text-gray-500">Assinatura {plano.nome}</p>
                    </div>
                </div>
            }
        >
            <Head title="Pagamento - Assinatura" />

            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-xl shadow-sm p-8">
                    <div className="text-center mb-8">
                        <h3 className="font-bold text-2xl text-gray-800 mb-2">
                            R$ {Number(valor).toFixed(2)}
                        </h3>
                        <p className="text-gray-500">Plano {plano.nome} - Mensal</p>
                    </div>

                    {/* QR Code Real usando API pública */}
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-48 h-48 bg-white p-2 rounded-xl border shadow-sm flex items-center justify-center mb-4">
                            <img 
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(pixCode)}`}
                                alt="QR Code PIX"
                                className="w-full h-full object-contain"
                            />
                        </div>
                        <p className="text-sm text-gray-500 mb-4">
                            Escaneie o QR Code com o aplicativo do seu banco
                        </p>
                    </div>

                    {/* Código PIX */}
                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Código PIX</p>
                        <div className="flex items-center gap-3">
                            <code className="flex-1 text-sm bg-white px-3 py-2 rounded border break-all">
                                {pixCode}
                            </code>
                            <button
                                onClick={copyPixCode}
                                className="flex items-center gap-2 px-4 py-2 bg-cobalt-600 text-white rounded-lg hover:bg-cobalt-700 transition-colors"
                            >
                                {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                {copied ? 'Copiado!' : 'Copiar'}
                            </button>
                        </div>
                    </div>

                    {/* Expiração */}
                    <div className="flex items-center justify-center gap-2 text-sm text-orange-600 mb-8">
                        <Clock className="w-4 h-4" />
                        <span>Expira em: {new Date(expiracao).toLocaleString('pt-BR')}</span>
                    </div>

                    {/* Botão de confirmação (simulação) */}
                    <div className="border-t pt-6">
                        <p className="text-sm text-gray-500 text-center mb-4">
                            Após realizar o pagamento, clique no botão abaixo para confirmar:
                        </p>
                        <Link
                            href={route('assinatura.confirmar')}
                            method="post"
                            data={{ assinatura_id: assinaturaId }}
                            as="button"
                            className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 transition-colors font-semibold"
                        >
                            <CheckCircle className="w-5 h-5" />
                            Já realizei o pagamento
                        </Link>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
