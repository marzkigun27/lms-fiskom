import React from 'react';
import type { CategoryVisualTheme, VotingCategoryResult } from './types';

export const CATEGORY_THEMES: CategoryVisualTheme[] = [
    {
        key: 'solar-crown',
        label: 'Crown Spotlight',
        icon: 'workspace_premium',
        motionVariant: 'spotlight-drop',
        backdropGradient: 'from-[#1c0912] via-[#3d1124] to-[#12060c]',
        accentBg: 'bg-[#ffe156]',
        accentText: 'text-black',
        secondaryAccentBg: 'bg-[#ff85a1]',
        secondaryAccentText: 'text-black',
        barGradient: 'from-[#ffe156] via-[#ffb703] to-[#ff85a1]',
        glowColor: 'rgba(255, 225, 86, 0.35)',
        confettiColors: ['#FFE156', '#FF85A1', '#FFFFFF', '#FFB703', '#B2F2BB'],
        introTagline:
            'Puncak dedikasi, keteladanan, dan inspirasi di laboratorium.',
        revealTagline: 'STANDING OVATION UNTUK SANG JUARA UTAMA!',
    },
    {
        key: 'emerald-bloom',
        label: 'Warmth & Empathy',
        icon: 'favorite',
        motionVariant: 'elastic-rise',
        backdropGradient: 'from-[#041f1a] via-[#0b3b30] to-[#031310]',
        accentBg: 'bg-[#7bf1a8]',
        accentText: 'text-black',
        secondaryAccentBg: 'bg-[#e2ff66]',
        secondaryAccentText: 'text-black',
        barGradient: 'from-[#7bf1a8] via-[#2ec4b6] to-[#e2ff66]',
        glowColor: 'rgba(123, 241, 168, 0.35)',
        confettiColors: ['#7BF1A8', '#E2FF66', '#2EC4B6', '#FFFFFF', '#FFD166'],
        introTagline:
            'Energi positif yang selalu membuat suasana praktikum terasa hangat.',
        revealTagline: 'SENYUM DAN KESABARAN YANG PALING DIKENANG!',
    },
    {
        key: 'cosmic-superstar',
        label: 'Crowd Favorite',
        icon: 'auto_awesome',
        motionVariant: 'vinyl-spin',
        backdropGradient: 'from-[#190836] via-[#341166] to-[#0c041c]',
        accentBg: 'bg-[#ff85b3]',
        accentText: 'text-black',
        secondaryAccentBg: 'bg-[#5ce1e6]',
        secondaryAccentText: 'text-black',
        barGradient: 'from-[#ff85b3] via-[#c77dff] to-[#5ce1e6]',
        glowColor: 'rgba(255, 133, 179, 0.38)',
        confettiColors: ['#FF85B3', '#5CE1E6', '#C77DFF', '#FFE156', '#FFFFFF'],
        introTagline:
            'Sosok yang kehadirannya selalu paling dinantikan di setiap sesi.',
        revealTagline: 'PILIHAN HATI PARA PRAKTIKAN JATUH KEPADA...',
    },
    {
        key: 'quantum-prism',
        label: 'Master Explainer',
        icon: 'psychology',
        motionVariant: 'quantum-decode',
        backdropGradient: 'from-[#04152d] via-[#0b2f61] to-[#020b18]',
        accentBg: 'bg-[#5ce1e6]',
        accentText: 'text-black',
        secondaryAccentBg: 'bg-[#ffa94d]',
        secondaryAccentText: 'text-black',
        barGradient: 'from-[#5ce1e6] via-[#4dabf7] to-[#ffa94d]',
        glowColor: 'rgba(92, 225, 230, 0.35)',
        confettiColors: ['#5CE1E6', '#FFA94D', '#74C0FC', '#FFFFFF', '#B2F2BB'],
        introTagline:
            'Penjelasan paling jernih yang mengubah konsep rumit menjadi masuk akal.',
        revealTagline: 'SANG ARSITEK PEMAHAMAN LABORATORIUM!',
    },
    {
        key: 'sunset-blaze',
        label: 'High Voltage',
        icon: 'bolt',
        motionVariant: 'comet-slide',
        backdropGradient: 'from-[#260b06] via-[#52180d] to-[#160503]',
        accentBg: 'bg-[#ff9248]',
        accentText: 'text-black',
        secondaryAccentBg: 'bg-[#fff066]',
        secondaryAccentText: 'text-black',
        barGradient: 'from-[#ff9248] via-[#ff595e] to-[#fff066]',
        glowColor: 'rgba(255, 146, 72, 0.35)',
        confettiColors: ['#FF9248', '#FFF066', '#FF595E', '#FFFFFF', '#8AC926'],
        introTagline:
            'Karakter kuat dan standar tinggi yang membentuk disiplin luar biasa.',
        revealTagline: 'ENERGI TAK TERBENDUNG DI RUANG PRAKTIKUM!',
    },
    {
        key: 'velvet-nova',
        label: 'Spark of Joy',
        icon: 'celebration',
        motionVariant: 'prism-flip',
        backdropGradient: 'from-[#220926] via-[#46124d] to-[#120414]',
        accentBg: 'bg-[#d0bfff]',
        accentText: 'text-black',
        secondaryAccentBg: 'bg-[#96f2d7]',
        secondaryAccentText: 'text-black',
        barGradient: 'from-[#d0bfff] via-[#f783ac] to-[#96f2d7]',
        glowColor: 'rgba(208, 191, 255, 0.35)',
        confettiColors: ['#D0BFFF', '#96F2D7', '#F783AC', '#FFE156', '#FFFFFF'],
        introTagline:
            'Momen tak terlupakan yang memberi warna unik sepanjang semester.',
        revealTagline: 'BINTANG UTAMA KATEGORI SPESIAL INI ADALAH...',
    },
];

function matchPreferredThemeIndex(categoryName: string): number | null {
    const normalized = categoryName.toLowerCase();

    if (
        normalized.includes('terbaik') ||
        normalized.includes('utama') ||
        normalized.includes('teladan')
    ) {
        return 0;
    }

    if (
        normalized.includes('ramah') ||
        normalized.includes('sabar') ||
        normalized.includes('peduli')
    ) {
        return 1;
    }

    if (
        normalized.includes('favorit') ||
        normalized.includes('populer') ||
        normalized.includes('idola')
    ) {
        return 2;
    }

    if (
        normalized.includes('informatif') ||
        normalized.includes('jelas') ||
        normalized.includes('pintar') ||
        normalized.includes('edukatif')
    ) {
        return 3;
    }

    if (
        normalized.includes('tegas') ||
        normalized.includes('disiplin') ||
        normalized.includes('galak')
    ) {
        return 4;
    }

    if (
        normalized.includes('kocak') ||
        normalized.includes('lucu') ||
        normalized.includes('seru') ||
        normalized.includes('humoris')
    ) {
        return 5;
    }

    return null;
}

/**
 * Assigns a distinct visual & motion theme to every category without adjacent collisions.
 */
export function assignCategoryThemes(
    categories: VotingCategoryResult[],
): CategoryVisualTheme[] {
    const usedIndices = new Set<number>();

    return categories.map((category, idx) => {
        const preferred = matchPreferredThemeIndex(category.name);

        if (preferred !== null && !usedIndices.has(preferred)) {
            usedIndices.add(preferred);
            return CATEGORY_THEMES[preferred];
        }

        for (let offset = 0; offset < CATEGORY_THEMES.length; offset++) {
            const candidateIndex = (idx + offset) % CATEGORY_THEMES.length;
            if (!usedIndices.has(candidateIndex)) {
                usedIndices.add(candidateIndex);
                return CATEGORY_THEMES[candidateIndex];
            }
        }

        return CATEGORY_THEMES[idx % CATEGORY_THEMES.length];
    });
}

const TRANSITION_PHRASES: Array<{
    eyebrow: string;
    headline: string;
    subtext: string;
}> = [
    {
        eyebrow: 'NEXT SPOTLIGHT',
        headline: 'Satu Panggung Selesai, Kejutan Berikutnya Menanti!',
        subtext:
            'Suara kalian masih menyimpan cerita seru di kategori selanjutnya. Siap menebak siapa pemenangnya?',
    },
    {
        eyebrow: 'KEEP THE MOMENTUM',
        headline: 'Tepuk Tangan Belum Berhenti Di Sini!',
        subtext:
            'Setiap asisten punya keunikan tersendiri di mata praktikan. Mari kita buka amplop kategori berikutnya!',
    },
    {
        eyebrow: 'ANOTHER CHAPTER',
        headline: 'Persaingan Suara Semakin Menarik!',
        subtext:
            'Dari ratusan momen di laboratorium, inilah sosok berikutnya yang paling membekas di hati kalian.',
    },
    {
        eyebrow: 'FINAL COUNTDOWN',
        headline: 'Jangan Berkedip — Panggung Berikutnya Segera Dimulai!',
        subtext:
            'Mari lihat siapa yang berhasil mengumpulkan dukungan tertinggi pada kategori selanjutnya.',
    },
];

export function getTransitionCopy(fromIndex: number): {
    eyebrow: string;
    headline: string;
    subtext: string;
} {
    return TRANSITION_PHRASES[fromIndex % TRANSITION_PHRASES.length];
}

export function CategoryEmblemIllustration({
    themeKey,
    reducedMotion,
}: {
    themeKey: string;
    reducedMotion: boolean;
}): React.JSX.Element {
    const spinClass = reducedMotion ? '' : 'animate-[spin_18s_linear_infinite]';
    const pulseClass = reducedMotion ? '' : 'animate-pulse';

    switch (themeKey) {
        case 'solar-crown':
            return (
                <svg
                    viewBox="0 0 160 160"
                    className="h-32 w-32 drop-shadow-[6px_6px_0px_rgba(0,0,0,1)] md:h-40 md:w-40"
                    aria-hidden="true"
                >
                    <g className={`origin-center ${spinClass}`}>
                        <polygon
                            points="80,6 96,52 145,35 114,76 154,106 104,110 112,154 80,122 48,154 56,110 6,106 46,76 15,35 64,52"
                            fill="#FFE156"
                            stroke="#000000"
                            strokeWidth="5"
                        />
                    </g>
                    <circle
                        cx="80"
                        cy="82"
                        r="40"
                        fill="#FF85A1"
                        stroke="#000000"
                        strokeWidth="5"
                    />
                    <path
                        d="M54 96 L58 66 L71 79 L80 60 L89 79 L102 66 L106 96 Z"
                        fill="#FFE156"
                        stroke="#000000"
                        strokeWidth="4"
                        strokeLinejoin="round"
                    />
                </svg>
            );

        case 'emerald-bloom':
            return (
                <svg
                    viewBox="0 0 160 160"
                    className="h-32 w-32 drop-shadow-[6px_6px_0px_rgba(0,0,0,1)] md:h-40 md:w-40"
                    aria-hidden="true"
                >
                    <g className={`origin-center ${spinClass}`}>
                        <rect
                            x="26"
                            y="26"
                            width="108"
                            height="108"
                            rx="26"
                            fill="#E2FF66"
                            stroke="#000000"
                            strokeWidth="5"
                        />
                        <rect
                            x="26"
                            y="26"
                            width="108"
                            height="108"
                            rx="26"
                            transform="rotate(45 80 80)"
                            fill="#7BF1A8"
                            stroke="#000000"
                            strokeWidth="5"
                        />
                    </g>
                    <path
                        className={pulseClass}
                        d="M80 112 C80 112 50 92 50 70 C50 58 60 50 70 50 C76 50 80 54 80 58 C80 54 84 50 90 50 C100 50 110 58 110 70 C110 92 80 112 80 112 Z"
                        fill="#FFFFFF"
                        stroke="#000000"
                        strokeWidth="5"
                        strokeLinejoin="round"
                    />
                </svg>
            );

        case 'cosmic-superstar':
            return (
                <svg
                    viewBox="0 0 160 160"
                    className="h-32 w-32 drop-shadow-[6px_6px_0px_rgba(0,0,0,1)] md:h-40 md:w-40"
                    aria-hidden="true"
                >
                    <circle
                        cx="80"
                        cy="80"
                        r="64"
                        fill="#1E0B3B"
                        stroke="#000000"
                        strokeWidth="5"
                    />
                    <circle
                        cx="80"
                        cy="80"
                        r="50"
                        fill="none"
                        stroke="#5CE1E6"
                        strokeWidth="4"
                        strokeDasharray="14 10"
                        className={`origin-center ${spinClass}`}
                    />
                    <circle
                        cx="80"
                        cy="80"
                        r="36"
                        fill="#FF85B3"
                        stroke="#000000"
                        strokeWidth="5"
                    />
                    <polygon
                        points="80,52 87,70 107,71 91,83 96,102 80,91 64,102 69,83 53,71 73,70"
                        fill="#FFE156"
                        stroke="#000000"
                        strokeWidth="4"
                        strokeLinejoin="round"
                    />
                </svg>
            );

        case 'quantum-prism':
            return (
                <svg
                    viewBox="0 0 160 160"
                    className="h-32 w-32 drop-shadow-[6px_6px_0px_rgba(0,0,0,1)] md:h-40 md:w-40"
                    aria-hidden="true"
                >
                    <rect
                        x="22"
                        y="22"
                        width="116"
                        height="116"
                        rx="28"
                        fill="#5CE1E6"
                        stroke="#000000"
                        strokeWidth="5"
                    />
                    <g className={`origin-center ${spinClass}`}>
                        <ellipse
                            cx="80"
                            cy="80"
                            rx="52"
                            ry="22"
                            transform="rotate(30 80 80)"
                            fill="none"
                            stroke="#000000"
                            strokeWidth="4.5"
                        />
                        <ellipse
                            cx="80"
                            cy="80"
                            rx="52"
                            ry="22"
                            transform="rotate(-30 80 80)"
                            fill="none"
                            stroke="#000000"
                            strokeWidth="4.5"
                        />
                    </g>
                    <circle
                        cx="80"
                        cy="80"
                        r="16"
                        fill="#FFA94D"
                        stroke="#000000"
                        strokeWidth="5"
                    />
                </svg>
            );

        case 'sunset-blaze':
            return (
                <svg
                    viewBox="0 0 160 160"
                    className="h-32 w-32 drop-shadow-[6px_6px_0px_rgba(0,0,0,1)] md:h-40 md:w-40"
                    aria-hidden="true"
                >
                    <circle
                        cx="80"
                        cy="80"
                        r="62"
                        fill="#FF9248"
                        stroke="#000000"
                        strokeWidth="5"
                    />
                    <polygon
                        className={pulseClass}
                        points="90,22 46,88 78,88 68,138 116,70 84,70"
                        fill="#FFF066"
                        stroke="#000000"
                        strokeWidth="5"
                        strokeLinejoin="round"
                    />
                </svg>
            );

        default:
            return (
                <svg
                    viewBox="0 0 160 160"
                    className="h-32 w-32 drop-shadow-[6px_6px_0px_rgba(0,0,0,1)] md:h-40 md:w-40"
                    aria-hidden="true"
                >
                    <g className={`origin-center ${spinClass}`}>
                        <polygon
                            points="80,14 140,48 140,112 80,146 20,112 20,48"
                            fill="#D0BFFF"
                            stroke="#000000"
                            strokeWidth="5"
                        />
                    </g>
                    <polygon
                        points="80,36 118,104 42,104"
                        fill="#96F2D7"
                        stroke="#000000"
                        strokeWidth="5"
                        strokeLinejoin="round"
                    />
                </svg>
            );
    }
}

export function getRevealMotionClasses(
    variant: CategoryVisualTheme['motionVariant'],
    reducedMotion: boolean,
): string {
    if (reducedMotion) {
        return 'opacity-100';
    }

    switch (variant) {
        case 'spotlight-drop':
            return 'animate-in fade-in zoom-in-90 slide-in-from-top-8 duration-700';
        case 'elastic-rise':
            return 'animate-in fade-in slide-in-from-bottom-10 zoom-in-95 duration-700';
        case 'vinyl-spin':
            return 'animate-in fade-in zoom-in-75 slide-in-from-left-8 duration-700';
        case 'quantum-decode':
            return 'animate-in fade-in slide-in-from-right-10 duration-500';
        case 'comet-slide':
            return 'animate-in fade-in slide-in-from-left-12 zoom-in-95 duration-500';
        case 'prism-flip':
            return 'animate-in fade-in zoom-in-90 slide-in-from-bottom-6 duration-700';
    }
}
