import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen bg-white">
            {/* Esquerda: Imagem */}
            <div className="hidden lg:block lg:w-1/2 relative bg-cobalt-900 overflow-hidden">
                <img 
                    src="/images/restaurant_login_bg.png" 
                    alt="RestPro Background" 
                    className="absolute inset-0 w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cobalt-900/90 via-cobalt-900/40 to-transparent mix-blend-multiply"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-cobalt-900/80 via-transparent to-transparent"></div>
                
                <div className="absolute bottom-16 left-12 text-white max-w-lg z-10">
                    <h1 className="text-4xl lg:text-5xl font-bold mb-6 
                        bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-300">
                        Bem-vindo ao RestPro
                    </h1>
                    <p className="text-lg text-cobalt-100 leading-relaxed font-light">
                        O sistema definitivo para gerenciar o seu restaurante, acompanhar mesas, comandas e estoque com excelência.
                    </p>
                </div>
            </div>

            {/* Direita: Formulário */}
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 sm:p-12 lg:p-24 bg-[#F8F9FA]">
                <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
                    <div className="mb-10 flex justify-center lg:justify-start">
                        <Link href="/">
                            <div className="flex items-center gap-2">
                                <span className="font-extrabold text-4xl text-cobalt-700 tracking-tight">RestPro</span>
                            </div>
                        </Link>
                    </div>

                    <div className="bg-white/90 backdrop-blur-sm p-8 sm:p-10 rounded-3xl shadow-2xl shadow-gray-200/50 border border-white/50 relative overflow-hidden">
                        {/* Efeitos visuais do card */}
                        <div className="absolute -top-24 -right-24 w-48 h-48 bg-cobalt-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
                        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>

                        <div className="relative z-10">
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
