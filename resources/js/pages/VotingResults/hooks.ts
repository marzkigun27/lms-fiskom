import { useEffect, useState, useSyncExternalStore } from 'react';

function subscribeReducedMotion(callback: () => void): () => void {
    if (
        typeof window === 'undefined' ||
        typeof window.matchMedia !== 'function'
    ) {
        return () => {};
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    mediaQuery.addEventListener('change', callback);

    return () => {
        mediaQuery.removeEventListener('change', callback);
    };
}

function getReducedMotionSnapshot(): boolean {
    if (
        typeof window === 'undefined' ||
        typeof window.matchMedia !== 'function'
    ) {
        return false;
    }

    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getServerReducedMotionSnapshot(): boolean {
    return false;
}

export function usePrefersReducedMotion(): boolean {
    return useSyncExternalStore(
        subscribeReducedMotion,
        getReducedMotionSnapshot,
        getServerReducedMotionSnapshot,
    );
}

export function useAnimatedNumber(
    target: number,
    options: {
        durationMs?: number;
        decimals?: number;
        reducedMotion?: boolean;
        active?: boolean;
    } = {},
): number {
    const {
        durationMs = 1100,
        decimals = 0,
        reducedMotion = false,
        active = true,
    } = options;

    const [animatedValue, setAnimatedValue] = useState<number>(() =>
        reducedMotion ? target : 0,
    );

    useEffect(() => {
        if (!active || reducedMotion || target === 0) {
            return;
        }

        let frameId = 0;
        let startTime: number | null = null;
        const factor = 10 ** decimals;

        const step = (timestamp: number) => {
            if (startTime === null) {
                startTime = timestamp;
            }

            const elapsed = timestamp - startTime;
            const progress = Math.min(1, elapsed / durationMs);
            const eased = 1 - (1 - progress) ** 4;
            const current = Math.round(target * eased * factor) / factor;

            setAnimatedValue(current);

            if (progress < 1) {
                frameId = window.requestAnimationFrame(step);
            }
        };

        frameId = window.requestAnimationFrame(step);

        return () => {
            window.cancelAnimationFrame(frameId);
        };
    }, [active, decimals, durationMs, reducedMotion, target]);

    if (!active) {
        return 0;
    }

    if (reducedMotion || target === 0) {
        return target;
    }

    return animatedValue;
}

export function formatPercentage(value: number): string {
    return Number.isInteger(value) ? `${value}%` : `${value.toFixed(1)}%`;
}
