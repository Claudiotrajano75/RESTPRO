import { useState, useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { twMerge } from 'tailwind-merge';
import { clsx } from 'clsx';

// ─── Hook de transição Inertia ───────────────────────────────────────────

export function usePageLoading() {
    const [isLoading, setIsLoading] = useState(false);
    const timeoutRef = useRef(null);

    useEffect(() => {
        const start = () => {
            // Limpa timeout anterior para evitar race condition
            // se o usuário navegar múltiplas vezes rapidamente
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            // Pequeno delay para evitar flash em navegações rápidas
            // Só mostra o skeleton se a navegação demorar > 150ms
            timeoutRef.current = setTimeout(() => setIsLoading(true), 150);
        };

        const finish = () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
            setIsLoading(false);
        };

        const removeStart = router.on('start', start);
        const removeFinish = router.on('finish', finish);

        return () => {
            removeStart();
            removeFinish();
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    return isLoading;
}

// ─── Skeleton base ────────────────────────────────────────────────────────

export function Skeleton({ className, ...props }) {
    return (
        <div
            className={twMerge(
                clsx(
                    'animate-pulse rounded-md bg-gray-200 dark:bg-gray-700',
                    className,
                ),
            )}
            {...props}
        />
    );
}

// ─── Texto ────────────────────────────────────────────────────────────────

export function SkeletonText({ lines = 3, className }) {
    return (
        <div className={twMerge('space-y-2', className)}>
            {Array.from({ length: lines }).map((_, i) => (
                <Skeleton
                    key={i}
                    className={clsx('h-3', {
                        'w-full': i === 0,
                        'w-11/12': i === 1,
                        'w-3/4': i === 2,
                        'w-5/6': i >= 3 && i % 2 === 0,
                        'w-2/3': i >= 3 && i % 2 === 1,
                    })}
                />
            ))}
        </div>
    );
}

// ─── Card ─────────────────────────────────────────────────────────────────

export function SkeletonCard({ className, hasImage = true }) {
    return (
        <div
            className={twMerge(
                clsx(
                    'bg-white rounded-xl border border-gray-100 overflow-hidden',
                    className,
                ),
            )}
        >
            {hasImage && (
                <Skeleton className="aspect-square w-full rounded-none" />
            )}
            <div className="p-4 space-y-3">
                <Skeleton className="h-4 w-20 rounded-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <div className="flex items-center justify-between pt-2">
                    <Skeleton className="h-6 w-24" />
                    <div className="flex gap-1">
                        <Skeleton className="h-8 w-8 rounded-lg" />
                        <Skeleton className="h-8 w-8 rounded-lg" />
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Grid de Cards ────────────────────────────────────────────────────────

export function SkeletonCardGrid({ count = 8, columns = 'auto', hasImage = true }) {
    const cols = {
        1: 'grid-cols-1',
        2: 'grid-cols-1 sm:grid-cols-2',
        3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
        4: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
        5: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
    };

    return (
        <div className={twMerge('grid gap-4', cols[columns] || cols[4])}>
            {Array.from({ length: count }).map((_, i) => (
                <SkeletonCard key={i} hasImage={hasImage} />
            ))}
        </div>
    );
}

// ─── Tabela ───────────────────────────────────────────────────────────────

export function SkeletonTable({ rows = 5, columns = 4, className }) {
    return (
        <div className={twMerge('bg-white rounded-xl border border-gray-100 overflow-hidden', className)}>
            {/* Header */}
            <div className="border-b border-gray-100 px-6 py-4">
                <div className="flex gap-6">
                    {Array.from({ length: columns }).map((_, i) => (
                        <Skeleton
                            key={i}
                            className={clsx('h-4', {
                                'w-32': i === 0,
                                'w-24': i === 1,
                                'w-20': i === 2,
                                'w-16': i >= 3,
                            })}
                        />
                    ))}
                </div>
            </div>

            {/* Rows */}
            <div className="divide-y divide-gray-50">
                {Array.from({ length: rows }).map((_, rowIdx) => (
                    <div key={rowIdx} className="px-6 py-4">
                        <div className="flex gap-6 items-center">
                            {Array.from({ length: columns }).map((_, colIdx) => (
                                <Skeleton
                                    key={colIdx}
                                    className={clsx('h-4', {
                                        'w-48': colIdx === 0,
                                        'w-32': colIdx === 1,
                                        'w-24': colIdx === 2,
                                        'w-20': colIdx === 3,
                                        'w-16': colIdx >= 4,
                                    })}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Stats Card ───────────────────────────────────────────────────────────

export function SkeletonStatCard({ className }) {
    return (
        <div className={twMerge('bg-white p-5 rounded-2xl border border-gray-100', className)}>
            <Skeleton className="h-3 w-20 mb-3" />
            <Skeleton className="h-8 w-32" />
        </div>
    );
}

export function SkeletonStatsGrid({ count = 4 }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: count }).map((_, i) => (
                <SkeletonStatCard key={i} />
            ))}
        </div>
    );
}

// ─── Badge / Tag ──────────────────────────────────────────────────────────

export function SkeletonBadge({ className }) {
    return <Skeleton className={twMerge('h-6 w-20 rounded-full', className)} />;
}

// ─── Gráfico / Bar Chart ──────────────────────────────────────────────────

export function SkeletonChart({ className }) {
    return (
        <div className={twMerge('bg-white rounded-3xl border border-gray-100 p-6', className)}>
            <Skeleton className="h-5 w-40 mb-6" />
            <div className="flex items-end gap-3 h-40">
                {Array.from({ length: 7 }).map((_, i) => (
                    <Skeleton
                        key={i}
                        className={clsx('flex-1 rounded-t-md', {
                            'h-24': i === 0,
                            'h-32': i === 1,
                            'h-20': i === 2,
                            'h-36': i === 3,
                            'h-28': i === 4,
                            'h-16': i === 5,
                            'h-30': i === 6,
                        })}
                    />
                ))}
            </div>
        </div>
    );
}

// ─── Página completa ──────────────────────────────────────────────────────

export function SkeletonPage({ name }) {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Skeleton className="h-12 w-12 rounded-xl" />
                    <div>
                        <Skeleton className="h-6 w-48 mb-2" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                </div>
                <Skeleton className="h-10 w-36 rounded-lg" />
            </div>

            {/* Stats Grid */}
            <SkeletonStatsGrid />

            {/* Content - alternates based on page name */}
            {name === 'produtos' || name === 'itens' ? (
                <SkeletonCardGrid count={10} columns={5} />
            ) : name === 'categorias' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="bg-white rounded-xl border border-gray-100 p-4">
                            <div className="flex items-center gap-3">
                                <Skeleton className="h-12 w-12 rounded-xl" />
                                <div className="flex-1">
                                    <Skeleton className="h-5 w-32 mb-2" />
                                    <Skeleton className="h-3 w-20" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <SkeletonTable rows={6} columns={5} />
            )}
        </div>
    );
}

// ─── Overlay de transição de página ────────────────────────────────────────

export function PageLoader() {
    const isLoading = usePageLoading();

    if (!isLoading) return null;

    return (
        <div className="fixed inset-0 z-[9998] bg-white/60 dark:bg-gray-950/60 backdrop-blur-[1px] flex items-start justify-center pt-[30vh] transition-opacity duration-200">
            <div className="flex flex-col items-center gap-4">
                <div className="relative w-12 h-12">
                    <div className="absolute inset-0 rounded-full border-[3px] border-gray-100 dark:border-gray-800" />
                    <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-cobalt-500 animate-spin" />
                </div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 animate-pulse">
                    Carregando...
                </p>
            </div>
        </div>
    );
}


