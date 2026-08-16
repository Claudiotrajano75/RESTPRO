import { useState, useEffect, useRef } from 'react';
import SuperAdminLayout from '@/Layouts/SuperAdminLayout';
import { Head, usePage, useForm, router } from '@inertiajs/react';
import {
    Settings,
    Globe,
    Shield,
    Mail,
    Save,
    CheckCircle,
    XCircle,
    X,
    ChevronDown,
    ChevronRight,
    Link as LinkIcon,
    Palette,
    Upload,
    Trash2,
} from 'lucide-react';

export default function ConfiguracoesGerais({ auth, configuracoes, grupos }) {
    const [flashVisible, setFlashVisible] = useState(true);
    const [grupoAberto, setGrupoAberto] = useState('geral');
    const [uploading, setUploading] = useState(null); // 'logo' | 'favicon' | null
    const logoInputRef = useRef(null);
    const faviconInputRef = useRef(null);
    const { flash } = usePage().props;

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setFlashVisible(true);
        }
    }, [flash]);

    const { data, setData, post, processing, errors } = useForm({
        configuracoes: {},
    });

    useEffect(() => {
        const configsFlat = {};
        Object.keys(configuracoes).forEach((grupo) => {
            configuracoes[grupo].forEach((config) => {
                configsFlat[config.chave] = config.valor;
            });
        });
        setData('configuracoes', configsFlat);
    }, []);

    function handleChange(chave, valor) {
        setData('configuracoes', {
            ...data.configuracoes,
            [chave]: valor,
        });
    }

    function handleSubmit(e) {
        e.preventDefault();

        const configsCompletas = { ...data.configuracoes };
        Object.keys(configuracoes).forEach((grupo) => {
            configuracoes[grupo].forEach((config) => {
                if (config.tipo === 'boolean' && !(config.chave in configsCompletas)) {
                    configsCompletas[config.chave] = false;
                }
            });
        });

        setData('configuracoes', configsCompletas);

        post(route('superadmin.configuracoes.update'), {
            preserveScroll: true,
            onSuccess: () => setFlashVisible(true),
        });
    }

    function handleUploadImagem(tipo, file) {
        if (!file) return;
        setUploading(tipo);

        const formData = new FormData();
        formData.append('arquivo', file);
        formData.append('tipo', tipo);

        router.post(route('superadmin.configuracoes.upload-imagem'), formData, {
            preserveScroll: true,
            onSuccess: () => {
                setUploading(null);
                // Recarrega página para atualizar URLs
                router.reload({ preserveScroll: true });
            },
            onError: () => {
                setUploading(null);
            },
        });
    }

    function handleRemoverImagem(tipo) {
        router.delete(route('superadmin.configuracoes.remover-imagem'), {
            data: { tipo },
            preserveScroll: true,
            onSuccess: () => router.reload({ preserveScroll: true }),
        });
    }

    const grupoIcon = (grupo) => {
        const icons = {
            geral: Globe,
            email: Mail,
            seguranca: Shield,
            branding: Palette,
            integracao: LinkIcon,
        };
        return icons[grupo] || Settings;
    };

    const grupoColor = (grupo) => {
        const colors = {
            geral: 'from-blue-500 to-blue-600',
            email: 'from-emerald-500 to-emerald-600',
            seguranca: 'from-red-500 to-rose-600',
            branding: 'from-purple-500 to-purple-600',
            integracao: 'from-amber-500 to-amber-600',
        };
        return colors[grupo] || 'from-gray-500 to-gray-600';
    };

    const grupoBadgeColor = (grupo) => {
        const colors = {
            geral: 'bg-blue-100 text-blue-700 border-blue-200',
            email: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            seguranca: 'bg-red-100 text-red-700 border-red-200',
            branding: 'bg-purple-100 text-purple-700 border-purple-200',
            integracao: 'bg-amber-100 text-amber-700 border-amber-200',
        };
        return colors[grupo] || 'bg-gray-100 text-gray-700 border-gray-200';
    };

    function getImageUrl(chave) {
        // Busca a url completa do config (vem com valor_url do backend)
        for (const grupo of Object.values(configuracoes)) {
            for (const config of grupo) {
                if (config.chave === chave && config.valor_url) {
                    return config.valor_url;
                }
            }
        }
        return null;
    }

    function renderInput(config) {
        const valor = data.configuracoes[config.chave] ?? '';
        const chave = config.chave;

        switch (config.tipo) {
            case 'boolean':
                return (
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input
                            type="checkbox"
                            checked={valor === true || valor === 'true'}
                            onChange={(e) => handleChange(chave, e.target.checked)}
                            className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cobalt-600" />
                    </label>
                );

            case 'number':
                return (
                    <input
                        type="number"
                        value={valor}
                        onChange={(e) => handleChange(chave, e.target.value)}
                        className="w-full max-w-[120px] px-3 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-cobalt-500/20 focus:border-cobalt-500 transition-all"
                    />
                );

            default:
                // Color picker (hex values)
                if (typeof valor === 'string' && (valor.startsWith('#') || chave.includes('cor_'))) {
                    return (
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={valor || '#000000'}
                                onChange={(e) => handleChange(chave, e.target.value)}
                                className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer p-0.5"
                            />
                            <input
                                type="text"
                                value={valor}
                                onChange={(e) => handleChange(chave, e.target.value)}
                                className="w-28 px-3 py-2 rounded-lg border border-gray-200 text-sm font-mono focus:ring-2 focus:ring-cobalt-500/20 focus:border-cobalt-500 transition-all"
                                placeholder="#hex"
                                maxLength={7}
                            />
                        </div>
                    );
                }

                // Logo/Favicon upload
                if (chave === 'branding_logo') {
                    const imageUrl = getImageUrl('branding_logo');
                    return (
                        <div className="flex items-center gap-3">
                            {imageUrl ? (
                                <div className="relative group">
                                    <img
                                        src={imageUrl}
                                        alt="Logo"
                                        className="h-12 rounded-lg border border-gray-200 bg-white p-1"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoverImagem('logo')}
                                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-red-600"
                                        title="Remover logo"
                                    >
                                        <Trash2 className="w-3 h-3" />
                                    </button>
                                </div>
                            ) : (
                                <div className="h-12 w-24 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center text-xs text-gray-400 bg-gray-50">
                                    Sem logo
                                </div>
                            )}
                            <input
                                ref={logoInputRef}
                                type="file"
                                accept="image/png,image/jpg,image/jpeg,image/webp,image/svg+xml"
                                className="hidden"
                                onChange={(e) => handleUploadImagem('logo', e.target.files[0])}
                            />
                            <button
                                type="button"
                                onClick={() => logoInputRef.current?.click()}
                                disabled={uploading === 'logo'}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-50"
                            >
                                {uploading === 'logo' ? (
                                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                    </svg>
                                ) : (
                                    <Upload className="w-3.5 h-3.5" />
                                )}
                                {uploading === 'logo' ? 'Enviando...' : 'Alterar'}
                            </button>
                        </div>
                    );
                }

                if (chave === 'branding_favicon') {
                    const imageUrl = getImageUrl('branding_favicon');
                    return (
                        <div className="flex items-center gap-3">
                            {imageUrl ? (
                                <div className="relative group">
                                    <img
                                        src={imageUrl}
                                        alt="Favicon"
                                        className="h-8 w-8 rounded-lg border border-gray-200 bg-white p-0.5 object-contain"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoverImagem('favicon')}
                                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-red-600"
                                        title="Remover favicon"
                                    >
                                        <Trash2 className="w-2.5 h-2.5" />
                                    </button>
                                </div>
                            ) : (
                                <div className="h-8 w-8 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center text-xs text-gray-400 bg-gray-50">
                                    ?
                                </div>
                            )}
                            <input
                                ref={faviconInputRef}
                                type="file"
                                accept="image/png,image/x-icon,image/svg+xml"
                                className="hidden"
                                onChange={(e) => handleUploadImagem('favicon', e.target.files[0])}
                            />
                            <button
                                type="button"
                                onClick={() => faviconInputRef.current?.click()}
                                disabled={uploading === 'favicon'}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-50"
                            >
                                {uploading === 'favicon' ? (
                                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                    </svg>
                                ) : (
                                    <Upload className="w-3.5 h-3.5" />
                                )}
                                {uploading === 'favicon' ? 'Enviando...' : 'Alterar'}
                            </button>
                        </div>
                    );
                }

                // CSS customizado - textarea
                if (chave === 'branding_css_customizado') {
                    return (
                        <textarea
                            value={valor}
                            onChange={(e) => handleChange(chave, e.target.value)}
                            rows={4}
                            className="w-64 px-3 py-2 rounded-lg border border-gray-200 text-sm font-mono text-xs focus:ring-2 focus:ring-cobalt-500/20 focus:border-cobalt-500 transition-all resize-y"
                            placeholder="/* CSS customizado aqui */"
                        />
                    );
                }

                // String padrão
                return (
                    <input
                        type="text"
                        value={valor}
                        onChange={(e) => handleChange(chave, e.target.value)}
                        className="w-full max-w-xs px-3 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-cobalt-500/20 focus:border-cobalt-500 transition-all"
                        placeholder={config.descricao || ''}
                    />
                );
        }
    }

    return (
        <SuperAdminLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-100 rounded-lg">
                        <Settings className="w-5 h-5 text-slate-600" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800">Configurações da Plataforma</h2>
                        <p className="text-sm text-gray-500">Gerencie as configurações globais do RestPro</p>
                    </div>
                </div>
            }
        >
            <Head title="Configurações - Super Admin" />

            {flashVisible && flash?.success && (
                <div className="mb-6 flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 px-5 py-4 rounded-xl shadow-sm animate-fade-in">
                    <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span className="flex-1 text-sm font-medium">{flash.success}</span>
                    <button onClick={() => setFlashVisible(false)} className="text-emerald-400 hover:text-emerald-600 transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
            {flashVisible && flash?.error && (
                <div className="mb-6 flex items-center gap-3 bg-red-50 border border-red-200 text-red-800 px-5 py-4 rounded-xl shadow-sm animate-fade-in">
                    <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                    <span className="flex-1 text-sm font-medium">{flash.error}</span>
                    <button onClick={() => setFlashVisible(false)} className="text-red-400 hover:text-red-600 transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="space-y-5">
                    {Object.keys(grupos).map((grupoKey) => {
                        const configsDoGrupo = configuracoes[grupoKey] || [];
                        if (configsDoGrupo.length === 0) return null;
                        const Icon = grupoIcon(grupoKey);
                        const isOpen = grupoAberto === grupoKey;

                        return (
                            <div
                                key={grupoKey}
                                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-200"
                            >
                                <button
                                    type="button"
                                    onClick={() => setGrupoAberto(isOpen ? null : grupoKey)}
                                    className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50/50 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg bg-gradient-to-br ${grupoColor(grupoKey)} text-white shadow-sm`}>
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <div className="text-left">
                                            <h3 className="font-semibold text-gray-800">{grupos[grupoKey]}</h3>
                                            <p className="text-xs text-gray-400">{configsDoGrupo.length} configuração{configsDoGrupo.length !== 1 ? 'ões' : ''}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${grupoBadgeColor(grupoKey)}`}>
                                            {grupoKey === 'geral' || grupoKey === 'seguranca' || grupoKey === 'branding' ? 'Ativo' : 'Em breve'}
                                        </span>
                                        {isOpen ? (
                                            <ChevronDown className="w-5 h-5 text-gray-400" />
                                        ) : (
                                            <ChevronRight className="w-5 h-5 text-gray-400" />
                                        )}
                                    </div>
                                </button>

                                {isOpen && (
                                    <div className="px-6 pb-5 border-t border-gray-100">
                                        <div className="divide-y divide-gray-50">
                                            {configsDoGrupo.map((config) => (
                                                <div key={config.id} className="py-4 flex items-start justify-between gap-4">
                                                    <div className="flex-1 min-w-0">
                                                        <label className="block text-sm font-medium text-gray-700">
                                                            {config.descricao || config.chave}
                                                        </label>
                                                        <p className="text-xs text-gray-400 mt-0.5 font-mono">
                                                            {config.chave}
                                                        </p>
                                                    </div>
                                                    <div className="shrink-0">
                                                        {renderInput(config)}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="mt-8 flex justify-end">
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white
                            bg-gradient-to-r from-cobalt-600 to-blue-600
                            hover:from-cobalt-700 hover:to-blue-700
                            active:scale-95
                            transition-all duration-200
                            disabled:opacity-60 disabled:cursor-not-allowed
                            shadow-sm hover:shadow-md"
                    >
                        {processing ? (
                            <span className="flex items-center gap-2">
                                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                </svg>
                                Salvando...
                            </span>
                        ) : (
                            <span className="flex items-center gap-2">
                                <Save className="w-4 h-4" />
                                Salvar Configurações
                            </span>
                        )}
                    </button>
                </div>
            </form>

            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(-8px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in { animation: fade-in 0.25s ease-out; }
            `}</style>
        </SuperAdminLayout>
    );
}
