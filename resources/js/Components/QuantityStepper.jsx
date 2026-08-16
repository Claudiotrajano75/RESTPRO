import { Minus, Plus } from 'lucide-react';

export default function QuantityStepper({ value, onChange, min = 1, max = 99 }) {
    const decrementar = () => onChange(Math.max(min, value - 1));
    const incrementar = () => onChange(Math.min(max, value + 1));

    return (
        <div className="flex items-center gap-4">
            <button
                type="button"
                onClick={decrementar}
                disabled={value <= min}
                className="w-12 h-12 bg-slate-100 hover:bg-violet-100 text-slate-600 hover:text-violet-600 rounded-xl flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Diminuir quantidade"
            >
                <Minus className="w-6 h-6" />
            </button>
            <span className="text-3xl font-black text-slate-800 w-14 text-center select-none">
                {value}
            </span>
            <button
                type="button"
                onClick={incrementar}
                disabled={value >= max}
                className="w-12 h-12 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl flex items-center justify-center transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Aumentar quantidade"
            >
                <Plus className="w-6 h-6" />
            </button>
        </div>
    );
}
