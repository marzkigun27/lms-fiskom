import { Head, Link } from '@inertiajs/react';
import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { usePrefersReducedMotion } from './hooks';
import {
    CategoryIntroScene,
    FinalRecapScene,
    LeaderboardScene,
    NextCategoryScene,
    WelcomeScene,
    WinnerRevealScene,
} from './scenes';
import { assignCategoryThemes, CATEGORY_THEMES } from './themes';
import type {
    CategoryVisualTheme,
    StoryScene,
    VotingCategoryResult,
    VotingResultsPageProps,
} from './types';
import { UnpublishedState } from './unpublished-state';

function buildStoryScenes(categories: VotingCategoryResult[]): StoryScene[] {
    const scenes: StoryScene[] = [
        {
            id: 'welcome',
            type: 'welcome',
            label: 'Pembuka',
        },
    ];

    categories.forEach((category, idx) => {
        scenes.push({
            id: `cat-${category.id}-intro`,
            type: 'category_intro',
            categoryIndex: idx,
            label: `${category.name} • Intro`,
        });
        scenes.push({
            id: `cat-${category.id}-winner`,
            type: 'winner_reveal',
            categoryIndex: idx,
            label: `${category.name} • Pemenang`,
        });
        scenes.push({
            id: `cat-${category.id}-leaderboard`,
            type: 'leaderboard',
            categoryIndex: idx,
            label: `${category.name} • Leaderboard`,
        });

        if (idx < categories.length - 1) {
            scenes.push({
                id: `cat-${category.id}-next`,
                type: 'next_category',
                fromCategoryIndex: idx,
                nextCategoryIndex: idx + 1,
                label: `Transisi ke ${categories[idx + 1].name}`,
            });
        }
    });

    scenes.push({
        id: 'final-recap',
        type: 'final_recap',
        label: 'Hall of Fame',
    });

    return scenes;
}

function resolveSceneTheme(
    scene: StoryScene,
    themes: CategoryVisualTheme[],
): {
    backdropGradient: string;
    activeTheme: CategoryVisualTheme;
} {
    const fallback = CATEGORY_THEMES[0];

    switch (scene.type) {
        case 'welcome':
            return {
                backdropGradient: 'from-[#150726] via-[#2b0f4c] to-[#081a30]',
                activeTheme: fallback,
            };
        case 'final_recap':
            return {
                backdropGradient: 'from-[#1a0924] via-[#341240] to-[#091e2c]',
                activeTheme: fallback,
            };
        case 'next_category': {
            const nextTheme = themes[scene.nextCategoryIndex] ?? fallback;
            return {
                backdropGradient: nextTheme.backdropGradient,
                activeTheme: nextTheme,
            };
        }
        default: {
            const theme = themes[scene.categoryIndex] ?? fallback;
            return {
                backdropGradient: theme.backdropGradient,
                activeTheme: theme,
            };
        }
    }
}

export default function VotingResultsIndex({
    is_published,
    unpublished_reason,
    period,
    summary,
    categories,
    viewer,
}: VotingResultsPageProps): React.JSX.Element {
    const systemReducedMotion = usePrefersReducedMotion();
    const [manualReduceMotion, setManualReduceMotion] = useState(false);
    const reducedMotion = systemReducedMotion || manualReduceMotion;

    const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
    const [isJumpMenuOpen, setIsJumpMenuOpen] = useState(false);
    const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });

    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);

    const categoryThemes = useMemo(
        () => assignCategoryThemes(categories),
        [categories],
    );
    const scenes = useMemo(() => buildStoryScenes(categories), [categories]);

    const safeIndex = Math.min(
        Math.max(0, currentSceneIndex),
        Math.max(0, scenes.length - 1),
    );
    const activeScene = scenes[safeIndex];

    const goToScene = useCallback(
        (targetIndex: number) => {
            const clamped = Math.min(
                Math.max(0, targetIndex),
                Math.max(0, scenes.length - 1),
            );
            setCurrentSceneIndex(clamped);
            setIsJumpMenuOpen(false);
            if (scrollContainerRef.current) {
                scrollContainerRef.current.scrollTo({
                    top: 0,
                    behavior: 'instant',
                });
            }
        },
        [scenes.length],
    );

    const goNext = useCallback(() => {
        if (safeIndex < scenes.length - 1) {
            goToScene(safeIndex + 1);
        }
    }, [goToScene, safeIndex, scenes.length]);

    const goPrev = useCallback(() => {
        if (safeIndex > 0) {
            goToScene(safeIndex - 1);
        }
    }, [goToScene, safeIndex]);

    const jumpToCategoryScene = useCallback(
        (
            categoryIndex: number,
            sceneType: 'category_intro' | 'winner_reveal' | 'leaderboard',
        ) => {
            const foundIdx = scenes.findIndex(
                (s) =>
                    s.type === sceneType &&
                    'categoryIndex' in s &&
                    s.categoryIndex === categoryIndex,
            );
            if (foundIdx !== -1) {
                goToScene(foundIdx);
            }
        },
        [goToScene, scenes],
    );

    // Keyboard navigation (ArrowLeft / ArrowRight / PageUp / PageDown / Home / End / Escape)
    useEffect(() => {
        if (!is_published || categories.length === 0) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null;
            const tagName = target?.tagName.toLowerCase();
            if (
                tagName === 'input' ||
                tagName === 'textarea' ||
                tagName === 'select'
            ) {
                return;
            }

            if (event.key === 'Escape' && isJumpMenuOpen) {
                event.preventDefault();
                setIsJumpMenuOpen(false);
                return;
            }

            if (event.key === 'ArrowRight' || event.key === 'PageDown') {
                event.preventDefault();
                goNext();
            } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
                event.preventDefault();
                goPrev();
            } else if (event.key === 'Home') {
                event.preventDefault();
                goToScene(0);
            } else if (event.key === 'End') {
                event.preventDefault();
                goToScene(scenes.length - 1);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [
        categories.length,
        goNext,
        goPrev,
        goToScene,
        isJumpMenuOpen,
        is_published,
        scenes.length,
    ]);

    if (!is_published || period === null || summary === null) {
        return (
            <UnpublishedState
                reason={unpublished_reason ?? 'no_period'}
                period={period}
                viewer={viewer}
            />
        );
    }

    if (categories.length === 0) {
        return (
            <UnpublishedState
                reason="empty_categories"
                period={period}
                viewer={viewer}
            />
        );
    }

    const { backdropGradient, activeTheme } = resolveSceneTheme(
        activeScene,
        categoryThemes,
    );

    const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
        if (event.touches.length !== 1) {
            return;
        }
        touchStartRef.current = {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY,
        };
    };

    const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
        if (!touchStartRef.current || event.changedTouches.length !== 1) {
            return;
        }

        const deltaX =
            event.changedTouches[0].clientX - touchStartRef.current.x;
        const deltaY =
            event.changedTouches[0].clientY - touchStartRef.current.y;
        touchStartRef.current = null;

        if (
            Math.abs(deltaX) > 55 &&
            Math.abs(deltaX) > Math.abs(deltaY) * 1.35
        ) {
            if (deltaX < 0) {
                goNext();
            } else {
                goPrev();
            }
        }
    };

    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        if (reducedMotion) {
            return;
        }

        const normX = (event.clientX / window.innerWidth - 0.5) * 18;
        const normY = (event.clientY / window.innerHeight - 0.5) * 18;
        setParallaxOffset({ x: normX, y: normY });
    };

    const activeCategoryBadge = (() => {
        if (
            activeScene.type === 'category_intro' ||
            activeScene.type === 'winner_reveal' ||
            activeScene.type === 'leaderboard'
        ) {
            return `Kategori ${activeScene.categoryIndex + 1}/${categories.length}: ${
                categories[activeScene.categoryIndex]?.name ?? ''
            }`;
        }
        if (activeScene.type === 'final_recap') {
            return 'Hall of Fame • Rangkuman Akhir';
        }
        if (activeScene.type === 'next_category') {
            return `Menuju Kategori ${activeScene.nextCategoryIndex + 1}/${categories.length}`;
        }
        return period.title;
    })();

    return (
        <>
            <Head title={`Voting Results • ${period.title}`} />

            <div
                onMouseMove={handleMouseMove}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className={`relative flex h-dvh w-full flex-col overflow-hidden bg-gradient-to-br ${backdropGradient} font-body text-white transition-colors duration-700 select-none sm:select-auto`}
            >
                {/* Subtle Neo-Brutalist Grid & Parallax Floating Shapes */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-15"
                    style={{
                        backgroundSize: '56px 56px',
                        backgroundImage:
                            'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
                    }}
                />
                <div
                    aria-hidden="true"
                    style={
                        reducedMotion
                            ? undefined
                            : {
                                  transform: `translate3d(${parallaxOffset.x}px, ${parallaxOffset.y}px, 0)`,
                              }
                    }
                    className={`pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full border-4 border-white/10 ${activeTheme.accentBg} opacity-15 transition-transform duration-300 ease-out`}
                />
                <div
                    aria-hidden="true"
                    style={
                        reducedMotion
                            ? undefined
                            : {
                                  transform: `translate3d(${-parallaxOffset.x}px, ${-parallaxOffset.y}px, 0) rotate(12deg)`,
                              }
                    }
                    className={`pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-[48px] border-4 border-white/10 ${activeTheme.secondaryAccentBg} opacity-15 transition-transform duration-300 ease-out`}
                />

                {/* ── TOP STORY PROGRESS BAR & CHROME ── */}
                <header className="relative z-30 shrink-0 px-3 pt-3 pb-2 sm:px-6 sm:pt-4">
                    <div className="mx-auto max-w-6xl space-y-2.5">
                        {/* Story Progress Segments */}
                        <div
                            role="progressbar"
                            aria-valuemin={1}
                            aria-valuemax={scenes.length}
                            aria-valuenow={safeIndex + 1}
                            aria-label="Story progress"
                            className="flex items-center gap-1 sm:gap-1.5"
                        >
                            {scenes.map((scene, idx) => {
                                const isCompleted = idx < safeIndex;
                                const isCurrent = idx === safeIndex;

                                return (
                                    <button
                                        key={scene.id}
                                        type="button"
                                        onClick={() => goToScene(idx)}
                                        title={scene.label}
                                        aria-label={`Lompat ke slide ${idx + 1}: ${scene.label}`}
                                        className="group flex-1 py-1.5 focus:outline-none"
                                    >
                                        <span className="block h-1.5 w-full overflow-hidden rounded-full border border-black/60 bg-white/25 sm:h-2">
                                            <span
                                                className={`block h-full rounded-full transition-all duration-300 ${
                                                    isCompleted
                                                        ? 'w-full bg-white'
                                                        : isCurrent
                                                          ? `w-full ${activeTheme.accentBg}`
                                                          : 'w-0 bg-transparent'
                                                }`}
                                            />
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Top Controls Bar */}
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setIsJumpMenuOpen((prev) => !prev)
                                    }
                                    aria-expanded={isJumpMenuOpen}
                                    className="font-label inline-flex items-center gap-1.5 truncate rounded-xl border-2 border-black bg-white/95 px-3 py-1.5 text-xs font-black text-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-colors hover:bg-[#ffe156]"
                                >
                                    <span className="material-symbols-outlined text-base">
                                        view_carousel
                                    </span>
                                    <span className="max-w-[170px] truncate sm:max-w-xs">
                                        {activeCategoryBadge}
                                    </span>
                                    <span className="material-symbols-outlined text-sm">
                                        {isJumpMenuOpen
                                            ? 'expand_less'
                                            : 'expand_more'}
                                    </span>
                                </button>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setManualReduceMotion((prev) => !prev)
                                    }
                                    aria-pressed={reducedMotion}
                                    title={
                                        reducedMotion
                                            ? 'Animasi dikurangi (Klik untuk aktifkan)'
                                            : 'Kurangi animasi (Reduced Motion)'
                                    }
                                    className="font-label hidden items-center gap-1 rounded-xl border-2 border-white/30 bg-black/40 px-2.5 py-1.5 text-[11px] font-bold text-white uppercase transition-colors hover:bg-black/60 sm:inline-flex"
                                >
                                    <span className="material-symbols-outlined text-sm">
                                        {reducedMotion
                                            ? 'motion_photos_off'
                                            : 'animation'}
                                    </span>
                                    <span>
                                        {reducedMotion
                                            ? 'Motion Off'
                                            : 'Motion On'}
                                    </span>
                                </button>

                                <Link
                                    href={viewer.dashboard_url}
                                    className="font-label inline-flex items-center gap-1.5 rounded-xl border-2 border-black bg-[#fff4f6] px-3 py-1.5 text-xs font-black text-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-colors hover:bg-[#fdbec9]"
                                >
                                    <span className="material-symbols-outlined text-base">
                                        close
                                    </span>
                                    <span className="hidden sm:inline">
                                        Dashboard
                                    </span>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Quick Jump Category / Leaderboard Popover */}
                    {isJumpMenuOpen && (
                        <div className="mx-auto mt-2 max-w-6xl">
                            <div className="max-h-[65dvh] overflow-y-auto rounded-2xl border-4 border-black bg-[#fff4f6] p-4 text-[#1a0c10] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                                <div className="mb-3 flex items-center justify-between border-b-2 border-black/15 pb-2.5">
                                    <span className="font-headline text-sm font-black uppercase">
                                        Navigasi Cepat Kategori & Leaderboard
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => goToScene(0)}
                                            className="font-label rounded-lg border-2 border-black bg-white px-2.5 py-1 text-[11px] font-black uppercase hover:bg-[#ffe156]"
                                        >
                                            Opening
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                goToScene(scenes.length - 1)
                                            }
                                            className="font-label rounded-lg border-2 border-black bg-[#b2f2bb] px-2.5 py-1 text-[11px] font-black uppercase"
                                        >
                                            Final Recap
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                                    {categories.map((cat, idx) => {
                                        const theme = categoryThemes[idx];
                                        return (
                                            <div
                                                key={cat.id}
                                                className="flex flex-col justify-between gap-2 rounded-xl border-2 border-black bg-white p-3"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-black ${theme.accentBg} text-black`}
                                                    >
                                                        <span className="material-symbols-outlined text-sm">
                                                            {theme.icon}
                                                        </span>
                                                    </span>
                                                    <span className="font-headline truncate text-sm font-black">
                                                        {cat.name}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            jumpToCategoryScene(
                                                                idx,
                                                                'winner_reveal',
                                                            )
                                                        }
                                                        className="font-label flex-1 rounded-lg border-2 border-black bg-[#fff4f6] py-1 text-[11px] font-black uppercase hover:bg-[#ffe156]"
                                                    >
                                                        Winner
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            jumpToCategoryScene(
                                                                idx,
                                                                'leaderboard',
                                                            )
                                                        }
                                                        className="font-label flex-1 rounded-lg border-2 border-black bg-[#fde8ec] py-1 text-[11px] font-black uppercase hover:bg-[#7bf1a8]"
                                                    >
                                                        Leaderboard
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}
                </header>

                {/* ── ACTIVE STORY STAGE ── */}
                <main
                    ref={scrollContainerRef}
                    className="relative z-20 flex flex-1 flex-col overflow-y-auto px-4 py-4 sm:px-8"
                >
                    <div className="my-auto w-full">
                        {activeScene.type === 'welcome' && (
                            <WelcomeScene
                                key={activeScene.id}
                                period={period}
                                summary={summary}
                                reducedMotion={reducedMotion}
                                onStart={goNext}
                            />
                        )}

                        {activeScene.type === 'category_intro' && (
                            <CategoryIntroScene
                                key={activeScene.id}
                                category={categories[activeScene.categoryIndex]}
                                categoryIndex={activeScene.categoryIndex}
                                totalCategories={categories.length}
                                theme={
                                    categoryThemes[activeScene.categoryIndex]
                                }
                                reducedMotion={reducedMotion}
                                onReveal={goNext}
                            />
                        )}

                        {activeScene.type === 'winner_reveal' && (
                            <WinnerRevealScene
                                key={activeScene.id}
                                category={categories[activeScene.categoryIndex]}
                                theme={
                                    categoryThemes[activeScene.categoryIndex]
                                }
                                reducedMotion={reducedMotion}
                                onShowLeaderboard={goNext}
                            />
                        )}

                        {activeScene.type === 'leaderboard' && (
                            <LeaderboardScene
                                key={activeScene.id}
                                category={categories[activeScene.categoryIndex]}
                                theme={
                                    categoryThemes[activeScene.categoryIndex]
                                }
                                isLastCategory={
                                    activeScene.categoryIndex ===
                                    categories.length - 1
                                }
                                reducedMotion={reducedMotion}
                                onContinue={goNext}
                            />
                        )}

                        {activeScene.type === 'next_category' && (
                            <NextCategoryScene
                                key={activeScene.id}
                                fromCategoryIndex={
                                    activeScene.fromCategoryIndex
                                }
                                nextCategory={
                                    categories[activeScene.nextCategoryIndex]
                                }
                                nextCategoryIndex={
                                    activeScene.nextCategoryIndex
                                }
                                totalCategories={categories.length}
                                nextTheme={
                                    categoryThemes[
                                        activeScene.nextCategoryIndex
                                    ]
                                }
                                reducedMotion={reducedMotion}
                                onContinue={goNext}
                            />
                        )}

                        {activeScene.type === 'final_recap' && (
                            <FinalRecapScene
                                key={activeScene.id}
                                period={period}
                                summary={summary}
                                categories={categories}
                                themes={categoryThemes}
                                viewer={viewer}
                                reducedMotion={reducedMotion}
                                onReplay={() => goToScene(0)}
                                onJumpToLeaderboard={(catIdx) =>
                                    jumpToCategoryScene(catIdx, 'leaderboard')
                                }
                            />
                        )}
                    </div>
                </main>

                {/* ── BOTTOM NAVIGATION DOCK ── */}
                <footer className="relative z-30 shrink-0 border-t-2 border-white/15 bg-black/45 px-4 py-3 backdrop-blur-md sm:px-6">
                    <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={goPrev}
                            disabled={safeIndex === 0}
                            aria-label="Slide sebelumnya"
                            className="font-label inline-flex items-center gap-1.5 rounded-xl border-2 border-black bg-white px-4 py-2 text-xs font-black text-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all hover:bg-[#ffe156] disabled:pointer-events-none disabled:opacity-40 sm:text-sm"
                        >
                            <span aria-hidden="true">←</span>
                            <span>Sebelumnya</span>
                        </button>

                        <div className="text-center">
                            <span className="font-label text-xs font-black tracking-wider text-white/85 uppercase">
                                Slide {safeIndex + 1} / {scenes.length}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={goNext}
                            disabled={safeIndex === scenes.length - 1}
                            aria-label="Slide selanjutnya"
                            className={`inline-flex items-center gap-1.5 rounded-xl border-2 border-black ${activeTheme.accentBg} font-label px-4 py-2 text-xs font-black uppercase sm:text-sm ${activeTheme.accentText} shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all hover:brightness-105 disabled:pointer-events-none disabled:opacity-40`}
                        >
                            <span>Selanjutnya</span>
                            <span aria-hidden="true">→</span>
                        </button>
                    </div>
                </footer>
            </div>
        </>
    );
}
