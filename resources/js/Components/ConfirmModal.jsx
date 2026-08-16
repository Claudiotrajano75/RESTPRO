import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { X, AlertTriangle, AlertCircle, Info, Trash2 } from 'lucide-react';

// ─── Variantes ───────────────────────────────────────────────────────────

const VARIANTS = {
    danger: {
        icon: Trash2,
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600',
        titleColor: 'text-red-800',
        confirmBg: 'bg-red-600 hover:bg-red-700',
        confirmFocus: 'focus:ring-red-500',
        border: 'border-red-100',
    },
    warning: {
        icon: AlertTriangle,
        iconBg: 'bg-amber-100',
        iconColor: 'text-amber-600',
        titleColor: 'text-amber-800',
        confirmBg: 'bg-amber-600 hover:bg-amber-700',
        confirmFocus: 'focus:ring-amber-500',
        border: 'border-amber-100',
    },
    info: {
        icon: AlertCircle,
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        titleColor: 'text-blue-800',
        confirmBg: 'bg-cobalt-600 hover:bg-cobalt-700',
        confirmFocus: 'focus:ring-cobalt-500',
        border: 'border-blue-100',
    },
};

// ─── Context ──────────────────────────────────────────────────────────────

const ConfirmContext = createContext(null);

let nextId = 0;

export function ConfirmProvider({ children }) {
    const [modal, setModal] = useState(null);

    const showConfirm = useCallback((options = {}) => {
        return new Promise((resolve) => {
            const id = ++nextId;
            setModal({
                id,
                title: options.title || 'Confirmação',
                message: options.message || 'Tem certeza que deseja realizar esta ação?',
                confirmText: options.confirmText || 'Confirmar',
                cancelText: options.cancelText || 'Cancelar',
                variant: options.variant || 'danger',
                onConfirm: () => {
                    setModal(null);
                    resolve(true);
                },
                onCancel: () => {
                    setModal(null);
                    resolve(false);
                },
            });
        });
    }, []);

    const closeModal = useCallback(() => {
        if (modal) {
            modal.onCancel();
        }
    }, [modal]);

    return (
        <ConfirmContext.Provider value={{ showConfirm }}>
            {children}
            {modal && <ConfirmDialog modal={modal} onClose={closeModal} />}
        </ConfirmContext.Provider>
    );
}

export function useConfirm() {
    const ctx = useContext(ConfirmContext);
    if (!ctx) {
        throw new Error('useConfirm deve ser usado dentro de um <ConfirmProvider>');
    }
    return ctx.showConfirm;
}

// ─── Modal Dialog ─────────────────────────────────────────────────────────

function ConfirmDialog({ modal, onClose }) {
    const variant = VARIANTS[modal.variant] || VARIANTS.danger;
    const Icon = variant.icon;

    // Escape key via document listener para funcionar independente de foco
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleEscape);
        // Previne scroll do body quando o modal está aberto
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = prevOverflow;
        };
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
        >
            <div
                className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200"
                ref={confirmRef}
            >
                {/* Icon + Title */}
                <div className="p-6 text-center">
                    <div className={`w-16 h-16 ${variant.iconBg} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                        <Icon className={`w-8 h-8 ${variant.iconColor}`} />
                    </div>
                    <h3
                        id="confirm-title"
                        className={`text-xl font-bold ${variant.titleColor} mb-2`}
                    >
                        {modal.title}
                    </h3>
                    <p className="text-gray-500 text-sm leading-relaxed">
                        {modal.message}
                    </p>
                </div>

                {/* Actions */}
                <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3">
                    <button
                        onClick={modal.onCancel}
                        className="flex-1 px-4 py-3 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-[0.98] order-2 sm:order-1"
                    >
                        {modal.cancelText}
                    </button>
                    <button
                        onClick={modal.onConfirm}
                        className={`flex-1 px-4 py-3 text-white font-semibold rounded-xl transition-all shadow-lg active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-offset-2 order-1 sm:order-2 ${variant.confirmBg} ${variant.confirmFocus}`}
                        autoFocus
                    >
                        {modal.confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmProvider;
