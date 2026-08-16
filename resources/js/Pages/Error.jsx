import { Link } from '@inertiajs/react';

export default function Error({ status, message, details }) {
    const errorMessages = {
        404: {
            title: 'Página Não Encontrada',
            description: 'A página que você está procurando não existe ou foi movida.',
        },
        422: {
            title: 'Erro de Validação',
            description: details || 'Os dados enviados são inválidos.',
        },
        500: {
            title: 'Erro no Servidor',
            description: 'Algo deu errado. Por favor, tente novamente mais tarde.',
        },
    };

    const error = errorMessages[status] || errorMessages[500];

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
                <div className="mb-6">
                    <span className="inline-block px-4 py-2 bg-red-100 text-red-600 rounded-full text-2xl font-bold">
                        {status}
                    </span>
                </div>
                
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    {message || error.title}
                </h1>
                
                <p className="text-gray-600 mb-6">
                    {details || error.description}
                </p>

                <div className="flex flex-col gap-3">
                    <Link
                        href={window.location.pathname.startsWith('/superadmin') ? '/superadmin/dashboard' : '/dashboard'}
                        className="w-full bg-cobalt-500 text-white py-3 px-4 rounded-lg hover:bg-cobalt-600 transition-colors font-medium"
                    >
                        Voltar ao Dashboard
                    </Link>
                    
                    <button
                        onClick={() => window.history.back()}
                        className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                    >
                        Voltar à Página Anterior
                    </button>
                </div>
            </div>
        </div>
    );
}
