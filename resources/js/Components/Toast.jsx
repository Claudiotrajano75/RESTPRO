import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { clsx } from 'clsx';

// ─── Tipos ───────────────────────────────────────────────────────────────

const TYPES = {
    success: {
        icon: CheckCircle,
        bg: 'bg-emerald-50 dark:bg-emerald-950/80',
        border: 'border-emerald-200 dark:border-emerald-800',
        text: 'text-emerald-800 dark:text-emerald-200',
        iconColor: 'text-emerald-500 dark:text-emerald-400',
        progress: 'bg-emerald-400 dark:bg-emerald-500',
    },
    error: {
        icon: AlertCircle,
        bg: 'bg-red-50 dark:bg-red-950/80',
        border: 'border-red-200 dark:border-red-800',
        text: 'text-red-800 dark:text-red-200',
        iconColor: 'text-red-500 dark:text-red-400',
        progress: 'bg-red-400 dark:bg-red-500',
    },
    warning: {
        icon: AlertTriangle,
        bg: 'bg-amber-50 dark:bg-amber-950/80',
        border: 'border-amber-200 dark:border-amber-800',
        text: 'text-amber-800 dark:text-amber-200',
        iconColor: 'text-amber-500 dark:text-amber-400',
        progress: 'bg-amber-400 dark:bg-amber-500',
    },
    info: {
        icon: Info,
        bg: 'bg-blue-50 dark:bg-blue-950/80',
        border: 'border-blue-200 dark:border-blue-800',
        text: 'text-blue-800 dark:text-blue-200',
        iconColor: 'text-blue-500 dark:text-blue-400',
        progress: 'bg-blue-400 dark:bg-blue-500',
    },
};

const DEFAULT_DURATION = {
    success: 4000,
    error: 8000,
    warning: 5000,
    info: 4000,
};

// ─── Context ──────────────────────────────────────────────────────────────

const ToastContext = createContext(null);

let nextId = 0;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback(({ type = 'info', title, message, duration }) => {
        const id = ++nextId;
        const toastDuration = duration ?? DEFAULT_DURATION[type] ?? 4000;

        setToasts((prev) => [...prev, { id, type, title, message, duration: toastDuration, createdAt: Date.now() }]);
        return id;
    }, []);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const toast = useCallback((message, options = {}) => {
        if (typeof options === 'string') {
            // Conveniência: toast(msg, 'success')
            return addToast({ message, type: options });
        }
        const { type = 'info', title, duration } = options;
        return addToast({ message, type, title, duration });
    }, [addToast]);

    const success = useCallback((message, options = {}) => {
        const title = options?.title;
        const duration = options?.duration;
        return addToast({ message, type: 'success', title, duration });
    }, [addToast]);

    const error = useCallback((message, options = {}) => {
        const title = options?.title;
        const duration = options?.duration;
        return addToast({ message, type: 'error', title, duration });
    }, [addToast]);

    const warning = useCallback((message, options = {}) => {
        const title = options?.title;
        const duration = options?.duration;
        return addToast({ message, type: 'warning', title, duration });
    }, [addToast]);

    const info = useCallback((message, options = {}) => {
        const title = options?.title;
        const duration = options?.duration;
        return addToast({ message, type: 'info', title, duration });
    }, [addToast]);

    return (
        <ToastContext.Provider value={{ toasts, addToast, removeToast, toast, success, error, warning, info }}>
            {children}
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        throw new Error('useToast deve ser usado dentro de um <ToastProvider>');
    }
    return ctx;
}

// ─── Toast Item individual ────────────────────────────────────────────────

function ToastItem({ toast, onRemove }) {
    const typeConfig = TYPES[toast.type] || TYPES.info;
    const Icon = typeConfig.icon;
    const [isExiting, setIsExiting] = useState(false);
    const timerRef = useRef(null);
    const progressRef = useRef(null);

    const handleClose = useCallback(() => {
        setIsExiting(true);
        setTimeout(() => onRemove(toast.id), 300);
    }, [toast.id, onRemove]);

    useEffect(() => {
        if (toast.duration > 0) {
            timerRef.current = setTimeout(handleClose, toast.duration);
        }
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [toast.duration, handleClose]);

    // Animação da barra de progresso
    useEffect(() => {
        if (toast.duration <= 0) return;

        const start = Date.now();
        let rafId;

        const animate = () => {
            const elapsed = Date.now() - start;
            const pct = Math.max(0, 100 - (elapsed / toast.duration) * 100);
            if (progressRef.current) {
                progressRef.current.style.width = `${pct}%`;
            }
            if (pct > 0) {
                rafId = requestAnimationFrame(animate);
            }
        };

        rafId = requestAnimationFrame(animate);

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [toast.duration]);

    return (
        <div
            role="alert"
            className={twMerge(
                clsx(
                    'relative flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg backdrop-blur-sm',
                    'min-w-[280px] sm:min-w-[320px] max-w-[calc(100vw-2rem)] sm:max-w-[420px] pointer-events-auto',
                    'transition-all duration-300 ease-out',
                    typeConfig.bg,
                    typeConfig.border,
                    isExiting ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100',
                ),
            )}
        >
            {/* Ícone */}
            <div className={twMerge('shrink-0 mt-0.5', typeConfig.iconColor)}>
                <Icon className="w-5 h-5" aria-hidden="true" />
            </div>

            {/* Conteúdo */}
            <div className="flex-1 min-w-0">
                {toast.title && (
                    <p className={twMerge('font-semibold text-sm leading-tight', typeConfig.text)}>
                        {toast.title}
                    </p>
                )}
                <p className={twMerge('text-sm leading-relaxed', typeConfig.text)}>
                    {toast.message}
                </p>
            </div>

            {/* Botão fechar */}
            <button
                onClick={handleClose}
                className={twMerge(
                    'shrink-0 rounded-lg p-1 transition-colors duration-150',
                    'hover:bg-black/5 dark:hover:bg-white/10',
                    'focus:outline-none focus:ring-2 focus:ring-offset-2',
                    typeConfig.text,
                )}
                aria-label="Fechar"
            >
                <X className="w-4 h-4" />
            </button>

            {/* Barra de progresso */}
            {toast.duration > 0 && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/5 dark:bg-white/5 rounded-b-xl overflow-hidden">
                    <div
                        ref={progressRef}
                        className={twMerge('h-full transition-none rounded-b-xl', typeConfig.progress)}
                        style={{ width: '100%' }}
                    />
                </div>
            )}
        </div>
    );
}

// ─── Container de Toasts ──────────────────────────────────────────────────

function ToastContainerInner() {
    const { toasts, removeToast } = useToast();

    if (toasts.length === 0) return null;

    return (
        <div
            id="toast-container"
            className="fixed bottom-4 right-4 z-[9999] flex flex-col-reverse gap-2 pointer-events-none"
            aria-live="polite"
            aria-label="Notificações"
        >
            {toasts.map((t) => (
                <ToastItem key={t.id} toast={t} onRemove={removeToast} />
            ))}
        </div>
    );
}

// ─── Flash detector — lê flash messages do Inertia ────────────────────────

function FlashMessageDetector() {
    const { props, url } = usePage();
    const { success, error, info, warning } = useToast();
    const lastUrlRef = useRef(null);

    const flash = props.flash || {};

    useEffect(() => {
        // Só processa flash messages se a URL mudou (navegação real)
        // Isso impede que o mesmo flash seja disparado múltiplas vezes
        // se o componente re-renderizar por outros motivos.
        if (url === lastUrlRef.current) return;
        lastUrlRef.current = url;

        const entries = [
            { key: 'success', value: flash.success, fn: success },
            { key: 'error', value: flash.error, fn: error },
            { key: 'info', value: flash.info, fn: info },
            { key: 'warning', value: flash.warning, fn: warning },
        ];

        entries.forEach(({ value, fn }) => {
            if (value) {
                fn(value);
            }
        });
    }, [url]); // eslint-disable-line react-hooks/exhaustive-deps

    return null;
}

// ─── Componente público ───────────────────────────────────────────────────

export default function ToastContainer() {
    return (
        <>
            <FlashMessageDetector />
            <ToastContainerInner />
        </>
    );
}
