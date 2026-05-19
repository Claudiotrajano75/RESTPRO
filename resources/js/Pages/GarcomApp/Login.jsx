import { Head, usePage, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { UtensilsCrossed, User, ArrowRight, Building2, ChevronDown } from 'lucide-react';

const STORAGE_KEY = 'restpro_garcom_empresa_slug';

export default function Login({ empresas = [], empresa_slug }) {
    const { props } = usePage();
    const flash = props.flash || {};

    // Tenta na ordem: prop vinda do servidor (?empresa= ou sessao)
    // -> localStorage (lembra a ultima empresa nesse aparelho).
    const slugInicial =
        empresa_slug ||
        (typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : '') ||
        (empresas.length === 1 ? empresas[0].slug : '');

    const [empresa, setEmpresa] = useState(slugInicial);
    const [codigo, setCodigo] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Mostra o flash error vindo do backend (back()->with('error', '...'))
    // que e como o GarcomLoginController reporta credenciais invalidas.
    // Dependencia [flash] (nao [flash.error]) para que tentativas repetidas
    // com a MESMA mensagem ainda disparem o efeito (cada request Inertia
    // gera um objeto flash novo).
    useEffect(() => {
        if (flash.error) {
            setError(flash.error);
            setLoading(false);
        }
    }, [flash]);

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const slug = (empresa || '').trim().toLowerCase();

        router.post(route('garcom.login.post'), {
            empresa_slug: slug,
            codigo: (codigo || '').trim(),
        }, {
            onFinish: () => setLoading(false),
            onSuccess: (page) => {
                // O backend pode redirecionar de volta para o login com
                // flash error (credenciais invalidas) — isso vem no onSuccess
                // tambem porque o Inertia trata 302 como sucesso. O useEffect
                // acima cuida de exibir.
                const erroVindoDoFlash = page.props?.flash?.error;
                if (! erroVindoDoFlash && typeof window !== 'undefined') {
                    window.localStorage.setItem(STORAGE_KEY, slug);
                }
            },
            onError: () => {
                setError('Empresa ou código inválidos! Verifique com o administrador.');
            }
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 flex items-center justify-center p-4">
            <Head title="Login Garçom" />

            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 rounded-3xl backdrop-blur-sm mb-4 shadow-2xl">
                        <UtensilsCrossed className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-3xl font-black text-white">App Garçom</h1>
                    <p className="text-purple-200 mt-2">Faça login para começar</p>
                </div>

                <div className="bg-white rounded-3xl shadow-2xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Empresa
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Building2 className="w-5 h-5 text-gray-400" />
                                </div>
                                <select
                                    value={empresa}
                                    onChange={(e) => setEmpresa(e.target.value)}
                                    className="w-full pl-12 pr-10 py-3 text-base border-2 border-gray-200 rounded-2xl focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition-all appearance-none bg-white"
                                    autoFocus={!slugInicial}
                                >
                                    <option value="" disabled>Selecione a empresa</option>
                                    {empresas.map((emp) => (
                                        <option key={emp.slug} value={emp.slug}>
                                            {emp.nome}
                                        </option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                                    <ChevronDown className="w-5 h-5 text-gray-400" />
                                </div>
                            </div>
                            {empresas.length === 0 && (
                                <p className="text-xs text-red-500 mt-1">
                                    Nenhuma empresa disponível. Contate o administrador.
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Seu Código de Acesso
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <User className="w-5 h-5 text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    value={codigo}
                                    onChange={(e) => setCodigo(e.target.value)}
                                    placeholder="Digite seu código"
                                    className="w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-200 rounded-2xl focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition-all text-center tracking-widest font-mono"
                                    autoFocus={!!slugInicial}
                                    inputMode="numeric"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm text-center">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading || !codigo || !empresa}
                            className="w-full bg-gradient-to-r from-violet-500 to-purple-500 text-white font-bold py-4 rounded-2xl hover:from-violet-600 hover:to-purple-600 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <span className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></span>
                            ) : (
                                <>
                                    Entrar
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center text-sm text-gray-500 mt-6">
                        Solicite seu código ao administrador do sistema
                    </p>
                </div>
            </div>
        </div>
    );
}
