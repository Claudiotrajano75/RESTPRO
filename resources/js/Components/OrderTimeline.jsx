import { useState, useEffect } from 'react';
import { Clock, ChefHat, CheckCircle, Send, UtensilsCrossed } from 'lucide-react';

const STATUS_STEPS = [
    { key: 'pendente',  label: 'Recebido',    icon: Send,           color: 'text-yellow-500',   bg: 'bg-yellow-100' },
    { key: 'em_preparo', label: 'Preparando', icon: ChefHat,        color: 'text-blue-500',     bg: 'bg-blue-100' },
    { key: 'pronto',    label: 'Pronto',      icon: CheckCircle,    color: 'text-green-500',    bg: 'bg-green-100' },
    { key: 'servido',   label: 'Entregue',    icon: UtensilsCrossed, color: 'text-gray-500',     bg: 'bg-gray-100' },
];

const STATUS_ORDER = ['pendente', 'em_preparo', 'pronto', 'servido'];

/**
 * Mapa de status_kds de cada item → status geral do pedido.
 * O status geral é o "mais atrasado" entre os itens.
 */
function getPedidoStatus(itens) {
    if (!itens || itens.length === 0) return 'pendente';

    // Mostra o status mais "atrasado" entre os itens (excluindo cancelados).
    // Se algum item ainda está pendente, o pedido todo mostra pendente.
    let minIdx = STATUS_ORDER.length;
    for (const item of itens) {
        if (item.cancelado_em) continue;
        const idx = STATUS_ORDER.indexOf(item.status_kds);
        if (idx >= 0 && idx < minIdx) minIdx = idx;
    }

    return minIdx < STATUS_ORDER.length ? STATUS_ORDER[minIdx] : 'pendente';
}

/**
 * Conta quantos itens estão em cada status.
 */
function getStatusCounts(itens) {
    const counts = {};
    STATUS_ORDER.forEach(s => counts[s] = 0);
    if (!itens) return counts;
    for (const item of itens) {
        if (item.cancelado_em) continue;
        if (counts[item.status_kds] !== undefined) {
            counts[item.status_kds]++;
        }
    }
    return counts;
}

/**
 * Timeline animada do status do pedido.
 * Mostra os passos (Recebido → Preparando → Pronto → Entregue) com
 * animações de pulso e transições suaves conforme o status avança.
 */
export default function OrderTimeline({ itens = [], onStatusChange }) {
    const [animatingStep, setAnimatingStep] = useState(null);
    const [prevStatus, setPrevStatus] = useState(null);

    const pedidoStatus = getPedidoStatus(itens);
    const currentIdx = STATUS_ORDER.indexOf(pedidoStatus);
    const counts = getStatusCounts(itens);

    // Detecta mudança de status e anima
    useEffect(() => {
        if (prevStatus !== null && prevStatus !== pedidoStatus) {
            const newIdx = STATUS_ORDER.indexOf(pedidoStatus);
            setAnimatingStep(newIdx);
            const timer = setTimeout(() => setAnimatingStep(null), 1500);
            if (onStatusChange) {
                onStatusChange(pedidoStatus, prevStatus);
            }
            return () => clearTimeout(timer);
        }
        setPrevStatus(pedidoStatus);
    }, [pedidoStatus]);

    // Se não tem itens, não mostra timeline
    if (!itens || itens.length === 0) return null;

    return (
        <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-cobalt-600" />
                Acompanhamento do Pedido
            </h3>

            {/* Barra de progresso horizontal */}
            <div className="relative mb-6">
                {/* Linha de fundo */}
                <div className="absolute top-4 left-0 right-0 h-1 bg-gray-200 rounded-full" />
                {/* Linha de progresso */}
                <div
                    className="absolute top-4 left-0 h-1 bg-cobalt-500 rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${Math.max(0, currentIdx) * 33.33}%` }}
                />

                {/* Steps */}
                <div className="relative flex justify-between">
                    {STATUS_STEPS.map((step, idx) => {
                        const StepIcon = step.icon;
                        const isActive = idx <= currentIdx;
                        const isCurrent = idx === currentIdx;
                        const isAnimating = animatingStep === idx;

                        return (
                            <div key={step.key} className="flex flex-col items-center">
                                <div
                                    className={`
                                        relative w-9 h-9 rounded-full flex items-center justify-center
                                        transition-all duration-500 ease-out z-10
                                        ${isActive ? step.bg + ' ' + step.color : 'bg-gray-100 text-gray-300'}
                                        ${isAnimating ? 'ring-4 ring-cobalt-200 scale-110' : ''}
                                        ${isCurrent && !isAnimating && currentIdx < STATUS_ORDER.length - 1 ? 'animate-pulse' : ''}
                                    `}
                                >
                                    <StepIcon className="w-5 h-5" />
                                </div>
                                <span
                                    className={`
                                        mt-1.5 text-[10px] font-semibold text-center leading-tight
                                        transition-colors duration-300
                                        ${isActive ? 'text-gray-700' : 'text-gray-300'}
                                        ${isAnimating ? 'font-bold text-cobalt-600' : ''}
                                    `}
                                >
                                    {step.label}
                                </span>
                                {counts[step.key] > 0 && (
                                    <span
                                        className={`
                                            mt-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full
                                            ${isActive ? step.bg + ' ' + step.color : 'bg-gray-50 text-gray-300'}
                                        `}
                                    >
                                        {counts[step.key]} item(ns)
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Se todos os itens foram servidos, mostra mensagem de conclusão */}
            {currentIdx === STATUS_ORDER.length - 1 && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                    <CheckCircle className="w-6 h-6 text-green-500 mx-auto mb-1" />
                    <p className="text-sm font-bold text-green-700">Pedido Entregue!</p>
                    <p className="text-xs text-green-600">Bom apetite! 🍽️</p>
                </div>
            )}
        </div>
    );
}
