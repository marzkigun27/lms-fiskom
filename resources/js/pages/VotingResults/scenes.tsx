import { Link } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';
import { CandidateAvatar } from './candidate-avatar';
import { ConfettiBurst } from './confetti-burst';
import { formatPercentage, useAnimatedNumber } from './hooks';
import {
    CategoryEmblemIllustration,
    getRevealMotionClasses,
    getTransitionCopy,
} from './themes';
import type {
    CandidateResult,
    CategoryVisualTheme,
    ViewerInfo,
    VotingCategoryResult,
    VotingPeriodInfo,
    VotingResultsSummary,
} from './types';

function AnimatedVoteStats({
    votes,
    percentage,
    reducedMotion,
    active,
    accentBg,
}: {
    votes: number;
    percentage: number;
    reducedMotion: boolean;
    active: boolean;
    accentBg: string;
}): React.JSX.Element {
    const animatedVotes = useAnimatedNumber(votes, {
        durationMs: 1150,
        decimals: 0,
        reducedMotion,
        active,
    });
    const animatedPct = useAnimatedNumber(percentage, {
        durationMs: 1150,
        decimals: Number.isInteger(percentage) ? 0 : 1,
        reducedMotion,
        active,
    });

    return (
        <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <div
                className={`rounded-2xl border-[3px] border-black ${accentBg} px-4 py-2.5 text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`}
            >
                <span className="font-headline block text-3xl leading-none font-black tabular-nums md:text-4xl">
                    {animatedVotes}
                </span>
                <span className="font-label mt-1 block text-[11px] font-black tracking-wider uppercase">
                    Total Suara
                </span>
            </div>

            <div className="rounded-2xl border-[3px] border-black bg-white px-4 py-2.5 text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <span className="font-headline block text-3xl leading-none font-black tabular-nums md:text-4xl">
                    {formatPercentage(animatedPct)}
                </span>
                <span className="font-label mt-1 block text-[11px] font-black tracking-wider text-[#422b31] uppercase">
                    Porsi Kategori
                </span>
            </div>
        </div>
    );
}

export function WelcomeScene({
    period,
    summary,
    reducedMotion,
    onStart,
}: {
    period: VotingPeriodInfo;
    summary: VotingResultsSummary;
    reducedMotion: boolean;
    onStart: () => void;
}): React.JSX.Element {
    const totalVoters = useAnimatedNumber(summary.total_voters, {
        durationMs: 950,
        reducedMotion,
    });
    const totalVotes = useAnimatedNumber(summary.total_valid_votes, {
        durationMs: 1100,
        reducedMotion,
    });

    return (
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center py-6 text-center">
            <div
                className={`font-label inline-flex flex-wrap items-center justify-center gap-2 rounded-full border-[3px] border-black bg-[#ffe156] px-4 py-1.5 text-xs font-black tracking-wider text-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] md:text-sm ${
                    reducedMotion
                        ? ''
                        : 'animate-in fade-in slide-in-from-top-4 duration-500'
                }`}
            >
                <span className="material-symbols-outlined text-base">
                    auto_awesome
                </span>
                <span>COMICS VOTING WRAPPED</span>
                <span>•</span>
                <span>{period.semester_name}</span>
            </div>

            <h1
                className={`font-headline mt-6 text-4xl leading-[0.98] font-black tracking-tight text-white uppercase drop-shadow-[5px_5px_0px_rgba(0,0,0,1)] sm:text-6xl md:text-7xl ${
                    reducedMotion
                        ? ''
                        : 'animate-in fade-in zoom-in-95 duration-700'
                }`}
            >
                <span className="block">THE MOMENT</span>
                <span className="mt-2 inline-block -rotate-1 rounded-2xl border-4 border-black bg-[#ff85b3] px-4 py-1 text-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                    WE&apos;VE BEEN
                </span>
                <span className="mt-2 block text-[#7bf1a8]">WAITING FOR</span>
            </h1>

            <p className="font-body mt-6 max-w-2xl text-base leading-relaxed font-medium text-white/90 sm:text-lg md:text-xl">
                Suara telah dihitung untuk{' '}
                <span className="font-bold text-[#ffe156]">{period.title}</span>
                . Bersiaplah menyaksikan siapa saja asisten yang paling bersinar
                di setiap kategori semester ini!
            </p>

            {/* Summary Stat Pills */}
            <div className="mt-8 grid w-full max-w-2xl grid-cols-3 gap-3 sm:gap-5">
                <div className="rounded-2xl border-[3px] border-black bg-[#fff4f6] p-3.5 text-black shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] sm:p-4">
                    <span className="font-headline block text-2xl font-black tabular-nums sm:text-4xl">
                        {summary.total_categories}
                    </span>
                    <span className="font-label mt-0.5 block text-[10px] font-black tracking-wider text-[#422b31] uppercase sm:text-xs">
                        Kategori
                    </span>
                </div>

                <div className="rounded-2xl border-[3px] border-black bg-[#7bf1a8] p-3.5 text-black shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] sm:p-4">
                    <span className="font-headline block text-2xl font-black tabular-nums sm:text-4xl">
                        {totalVoters}
                    </span>
                    <span className="font-label mt-0.5 block text-[10px] font-black tracking-wider text-black/80 uppercase sm:text-xs">
                        Pemilih
                    </span>
                </div>

                <div className="rounded-2xl border-[3px] border-black bg-[#5ce1e6] p-3.5 text-black shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] sm:p-4">
                    <span className="font-headline block text-2xl font-black tabular-nums sm:text-4xl">
                        {totalVotes}
                    </span>
                    <span className="font-label mt-0.5 block text-[10px] font-black tracking-wider text-black/80 uppercase sm:text-xs">
                        Total Suara
                    </span>
                </div>
            </div>

            <div className="mt-9 flex flex-col items-center gap-3">
                <button
                    type="button"
                    onClick={onStart}
                    className="group font-headline inline-flex items-center justify-center gap-3 rounded-2xl border-4 border-black bg-[#ffe156] px-8 py-4 text-lg font-black tracking-wide text-black uppercase shadow-[7px_7px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[9px_9px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 sm:text-xl"
                >
                    <span>Let&apos;s Find Out</span>
                    <span
                        aria-hidden="true"
                        className="inline-block transition-transform group-hover:translate-x-1"
                    >
                        →
                    </span>
                </button>
                <span className="font-label text-xs font-bold text-white/65">
                    Tip: Gunakan tombol panah ← / → atau geser layar untuk
                    bernavigasi
                </span>
            </div>
        </div>
    );
}

export function CategoryIntroScene({
    category,
    categoryIndex,
    totalCategories,
    theme,
    reducedMotion,
    onReveal,
}: {
    category: VotingCategoryResult;
    categoryIndex: number;
    totalCategories: number;
    theme: CategoryVisualTheme;
    reducedMotion: boolean;
    onReveal: () => void;
}): React.JSX.Element {
    const paddedIndex = String(categoryIndex + 1).padStart(2, '0');
    const paddedTotal = String(totalCategories).padStart(2, '0');

    return (
        <div
            className={`mx-auto flex w-full max-w-3xl flex-col items-center justify-center py-6 text-center ${
                reducedMotion
                    ? ''
                    : 'animate-in fade-in slide-in-from-bottom-8 duration-500'
            }`}
        >
            <div className="font-label inline-flex items-center gap-2 rounded-full border-[3px] border-black bg-white px-4 py-1.5 text-xs font-black tracking-widest text-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <span className="material-symbols-outlined text-base">
                    {theme.icon}
                </span>
                <span>
                    KATEGORI {paddedIndex} / {paddedTotal}
                </span>
                <span>•</span>
                <span>{theme.label}</span>
            </div>

            <div className="my-7">
                <CategoryEmblemIllustration
                    themeKey={theme.key}
                    reducedMotion={reducedMotion}
                />
            </div>

            <h2 className="font-headline text-4xl font-black tracking-tight text-white uppercase drop-shadow-[5px_5px_0px_rgba(0,0,0,1)] sm:text-5xl md:text-6xl">
                {category.name}
            </h2>

            <p className="font-body mt-4 max-w-xl text-base leading-relaxed font-medium text-white/90 sm:text-lg">
                {category.description && category.description.trim().length > 0
                    ? category.description
                    : theme.introTagline}
            </p>

            <div
                className={`mt-6 inline-flex items-center gap-2 rounded-xl border-[3px] border-black ${theme.secondaryAccentBg} font-label px-4 py-2 text-xs font-black uppercase sm:text-sm ${theme.secondaryAccentText} shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`}
            >
                <span className="material-symbols-outlined text-base">
                    how_to_vote
                </span>
                <span>
                    {category.has_votes
                        ? `${category.total_votes} suara valid terkumpul di kategori ini`
                        : 'Belum ada suara yang masuk pada kategori ini'}
                </span>
            </div>

            <button
                type="button"
                onClick={onReveal}
                className={`mt-9 inline-flex items-center justify-center gap-3 rounded-2xl border-4 border-black ${theme.accentBg} font-headline px-8 py-4 text-base font-black tracking-wide uppercase sm:text-lg ${theme.accentText} shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]`}
            >
                <span className="material-symbols-outlined text-xl">
                    emoji_events
                </span>
                <span>Reveal the Winner</span>
                <span aria-hidden="true">→</span>
            </button>
        </div>
    );
}

export function WinnerRevealScene({
    category,
    theme,
    reducedMotion,
    onShowLeaderboard,
}: {
    category: VotingCategoryResult;
    theme: CategoryVisualTheme;
    reducedMotion: boolean;
    onShowLeaderboard: () => void;
}): React.JSX.Element {
    const [isRevealed, setIsRevealed] = useState<boolean>(
        () => reducedMotion || !category.has_votes,
    );

    useEffect(() => {
        if (isRevealed) {
            return;
        }

        const timerId = window.setTimeout(() => {
            setIsRevealed(true);
        }, 550);

        return () => {
            window.clearTimeout(timerId);
        };
    }, [isRevealed]);

    if (!isRevealed) {
        return (
            <div className="mx-auto flex w-full max-w-xl flex-col items-center justify-center py-12 text-center">
                <div
                    className={`flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-black ${theme.accentBg} animate-bounce text-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]`}
                >
                    <span className="material-symbols-outlined text-5xl">
                        emoji_events
                    </span>
                </div>
                <p className="font-label mt-6 text-sm font-black tracking-[0.2em] text-white/80 uppercase">
                    {category.name}
                </p>
                <h2 className="font-headline mt-2 text-3xl font-black text-white uppercase sm:text-4xl">
                    Membuka Amplop Pemenang...
                </h2>
                <button
                    type="button"
                    onClick={() => setIsRevealed(true)}
                    className="font-label mt-6 rounded-xl border-2 border-white/40 bg-white/10 px-4 py-2 text-xs font-bold text-white uppercase hover:bg-white/20"
                >
                    Tampilkan Sekarang
                </button>
            </div>
        );
    }

    const motionClass = getRevealMotionClasses(
        theme.motionVariant,
        reducedMotion,
    );
    const runnerUps = category.leaderboard
        .filter((entry) => !entry.is_winner)
        .slice(0, 4);
    const topComparison = category.leaderboard.slice(0, 5);

    return (
        <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center py-4">
            <ConfettiBurst
                colors={theme.confettiColors}
                active={category.has_votes}
                reducedMotion={reducedMotion}
            />

            {/* Header */}
            <div className="mb-6 text-center">
                <span
                    className={`inline-flex items-center gap-1.5 rounded-full border-2 border-black ${theme.accentBg} font-label px-4 py-1 text-xs font-black tracking-wider uppercase ${theme.accentText} shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]`}
                >
                    <span className="material-symbols-outlined text-sm">
                        {theme.icon}
                    </span>
                    {category.name}
                </span>
                <p className="font-label mt-2.5 text-xs font-black tracking-widest text-white/80 uppercase sm:text-sm">
                    {category.has_votes
                        ? category.is_tie
                            ? `SERI DI PERINGKAT #1 • ${category.winners.length} PEMENANG BERSAMA!`
                            : theme.revealTagline
                        : 'HASIL KATEGORI'}
                </p>
            </div>

            {!category.has_votes ? (
                <div className="w-full max-w-xl rounded-[28px] border-4 border-black bg-[#fff4f6] p-8 text-center text-[#1a0c10] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-[3px] border-black bg-[#ffe156]">
                        <span className="material-symbols-outlined text-3xl text-black">
                            inbox
                        </span>
                    </div>
                    <h3 className="font-headline text-2xl font-black uppercase">
                        Belum Ada Suara Tercatat
                    </h3>
                    <p className="font-body mt-2 text-sm font-medium text-[#422b31]">
                        Kategori{' '}
                        <span className="font-bold">{category.name}</span> belum
                        menerima suara pada periode voting ini, sehingga belum
                        ada pemenang yang ditetapkan.
                    </p>
                </div>
            ) : (
                <div className={`w-full space-y-6 ${motionClass}`}>
                    {/* Dominant Winner Card(s) */}
                    {category.is_tie ? (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {category.winners.map((coWinner) => (
                                <div
                                    key={coWinner.assistant_id}
                                    style={{
                                        boxShadow: `8px 8px 0px 0px #000000, 0 0 42px ${theme.glowColor}`,
                                    }}
                                    className="relative overflow-hidden rounded-[28px] border-4 border-black bg-[#fff4f6] p-6 text-[#1a0c10]"
                                >
                                    <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                                        <CandidateAvatar
                                            name={coWinner.name}
                                            code={coWinner.code}
                                            photoUrl={coWinner.photo_url}
                                            size="lg"
                                            accentBg={theme.accentBg}
                                        />
                                        <div className="min-w-0 flex-1 space-y-3">
                                            <div className="font-label inline-flex items-center gap-1.5 rounded-full border-2 border-black bg-[#ffe156] px-3 py-0.5 text-xs font-black text-black uppercase">
                                                <span className="material-symbols-outlined text-sm">
                                                    emoji_events
                                                </span>
                                                #1 Co-Winner (Seri)
                                            </div>
                                            <div>
                                                <h3 className="font-headline text-2xl leading-tight font-black break-words text-[#1a0c10] sm:text-3xl">
                                                    {coWinner.name}
                                                </h3>
                                                {coWinner.code && (
                                                    <p className="font-label mt-0.5 text-xs font-black tracking-wider text-[#61444b] uppercase">
                                                        Kode Asisten:{' '}
                                                        {coWinner.code}
                                                    </p>
                                                )}
                                            </div>
                                            <AnimatedVoteStats
                                                votes={coWinner.votes}
                                                percentage={coWinner.percentage}
                                                reducedMotion={reducedMotion}
                                                active={isRevealed}
                                                accentBg={theme.accentBg}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        category.winner && (
                            <div
                                style={{
                                    boxShadow: `10px 10px 0px 0px #000000, 0 0 56px ${theme.glowColor}`,
                                }}
                                className="relative overflow-hidden rounded-[30px] border-4 border-black bg-[#fff4f6] p-6 text-[#1a0c10] sm:p-8"
                            >
                                <div
                                    className={`pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full border-4 border-black/10 ${theme.accentBg} opacity-45`}
                                />

                                <div className="relative z-10 flex flex-col items-center gap-6 text-center sm:flex-row sm:gap-8 sm:text-left">
                                    <div className="relative">
                                        <CandidateAvatar
                                            name={category.winner.name}
                                            code={category.winner.code}
                                            photoUrl={category.winner.photo_url}
                                            size="xl"
                                            accentBg={theme.accentBg}
                                        />
                                        <span className="font-headline absolute -top-3 -left-3 inline-flex -rotate-6 items-center gap-1 rounded-xl border-[3px] border-black bg-[#ffe156] px-3 py-1 text-sm font-black text-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                                            <span className="material-symbols-outlined text-base">
                                                workspace_premium
                                            </span>
                                            #1 WINNER
                                        </span>
                                    </div>

                                    <div className="min-w-0 flex-1 space-y-4">
                                        <div>
                                            <span className="font-label text-xs font-black tracking-widest text-[#81515a] uppercase">
                                                Pemenang Kategori{' '}
                                                {category.name}
                                            </span>
                                            <h3 className="font-headline mt-1 text-3xl leading-tight font-black tracking-tight break-words text-[#1a0c10] sm:text-4xl md:text-5xl">
                                                {category.winner.name}
                                            </h3>
                                            {category.winner.code && (
                                                <span className="font-label mt-2 inline-block rounded-lg border-2 border-black bg-white px-3 py-0.5 text-xs font-black tracking-wider text-black uppercase">
                                                    Kode Asisten:{' '}
                                                    {category.winner.code}
                                                </span>
                                            )}
                                        </div>

                                        <AnimatedVoteStats
                                            votes={category.winner.votes}
                                            percentage={
                                                category.winner.percentage
                                            }
                                            reducedMotion={reducedMotion}
                                            active={isRevealed}
                                            accentBg={theme.accentBg}
                                        />
                                    </div>
                                </div>
                            </div>
                        )
                    )}

                    {/* Animated Bar Comparison & Other Candidates Preview */}
                    {topComparison.length > 1 && (
                        <div className="rounded-[24px] border-4 border-black bg-black/45 p-5 text-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] backdrop-blur-md sm:p-6">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                <h4 className="font-headline text-sm font-black tracking-wider text-white uppercase sm:text-base">
                                    Perbandingan Suara Kandidat Teratas
                                </h4>
                                {runnerUps.length > 0 && (
                                    <span className="font-label text-xs font-bold text-white/70">
                                        Total {category.total_votes} suara di
                                        kategori ini
                                    </span>
                                )}
                            </div>

                            <div className="space-y-3">
                                {topComparison.map((candidate) => {
                                    const barWidth = Math.max(
                                        4,
                                        candidate.percentage,
                                    );
                                    return (
                                        <div
                                            key={candidate.assistant_id}
                                            className="space-y-1.5"
                                        >
                                            <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                                                <div className="flex min-w-0 items-center gap-2">
                                                    <span
                                                        className={`font-headline inline-flex h-6 min-w-8 items-center justify-center rounded-md border-2 border-black px-1.5 text-xs font-black ${
                                                            candidate.is_winner
                                                                ? `${theme.accentBg} text-black`
                                                                : 'bg-white/90 text-black'
                                                        }`}
                                                    >
                                                        #{candidate.rank}
                                                    </span>
                                                    <span className="font-headline truncate font-bold text-white">
                                                        {candidate.name}
                                                    </span>
                                                    {candidate.is_tied && (
                                                        <span className="font-label rounded border border-white/40 bg-white/15 px-1.5 py-0.5 text-[10px] font-black text-white uppercase">
                                                            Seri
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="font-label shrink-0 font-bold text-white/90 tabular-nums">
                                                    {candidate.votes} suara (
                                                    {formatPercentage(
                                                        candidate.percentage,
                                                    )}
                                                    )
                                                </div>
                                            </div>
                                            <div className="h-3.5 w-full overflow-hidden rounded-full border-2 border-black bg-white/15">
                                                <div
                                                    style={{
                                                        width: `${barWidth}%`,
                                                    }}
                                                    className={`h-full rounded-full bg-gradient-to-r ${theme.barGradient} transition-all duration-1000 ease-out`}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}

            <button
                type="button"
                onClick={onShowLeaderboard}
                className="font-headline mt-7 inline-flex items-center justify-center gap-2 rounded-2xl border-[3px] border-black bg-white px-7 py-3.5 text-sm font-black text-black uppercase shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-0.5 sm:text-base"
            >
                <span className="material-symbols-outlined text-xl">
                    leaderboard
                </span>
                <span>Lihat Full Leaderboard</span>
                <span aria-hidden="true">→</span>
            </button>
        </div>
    );
}

export function LeaderboardScene({
    category,
    theme,
    isLastCategory,
    reducedMotion,
    onContinue,
}: {
    category: VotingCategoryResult;
    theme: CategoryVisualTheme;
    isLastCategory: boolean;
    reducedMotion: boolean;
    onContinue: () => void;
}): React.JSX.Element {
    const winners = category.winners;
    const others = category.leaderboard.filter((entry) => !entry.is_winner);

    return (
        <div className="mx-auto flex w-full max-w-4xl flex-col py-4">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full border-2 border-black ${theme.accentBg} font-label px-3.5 py-1 text-xs font-black tracking-wider uppercase ${theme.accentText} shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]`}
                    >
                        <span className="material-symbols-outlined text-sm">
                            leaderboard
                        </span>
                        Full Leaderboard
                    </span>
                    <h2 className="font-headline mt-2 text-3xl font-black tracking-tight text-white uppercase drop-shadow-[4px_4px_0px_rgba(0,0,0,1)] sm:text-4xl">
                        {category.name}
                    </h2>
                </div>

                <div className="font-label inline-flex items-center gap-2 self-start rounded-xl border-[3px] border-black bg-white px-4 py-2 text-xs font-black text-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:self-auto">
                    <span className="material-symbols-outlined text-base">
                        how_to_vote
                    </span>
                    <span>{category.total_votes} Total Suara Valid</span>
                </div>
            </div>

            {!category.has_votes ? (
                <div className="rounded-[26px] border-4 border-black bg-[#fff4f6] p-8 text-center text-[#1a0c10] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                    <p className="font-headline text-xl font-black uppercase">
                        Belum Ada Data Peringkat
                    </p>
                    <p className="font-body mt-2 text-sm text-[#422b31]">
                        Belum ada suara yang masuk untuk kategori ini.
                    </p>
                </div>
            ) : (
                <div className="space-y-5">
                    {/* Winner Focal Point */}
                    <div className="space-y-3">
                        {winners.map((winner) => (
                            <LeaderboardWinnerRow
                                key={winner.assistant_id}
                                entry={winner}
                                theme={theme}
                            />
                        ))}
                    </div>

                    {/* Remaining Candidates */}
                    {others.length > 0 ? (
                        <div className="space-y-3 rounded-[24px] border-4 border-black bg-[#fff4f6] p-4 text-[#1a0c10] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sm:p-5">
                            {others.map((entry, idx) => {
                                const barWidth = Math.max(4, entry.percentage);
                                return (
                                    <div
                                        key={entry.assistant_id}
                                        style={
                                            reducedMotion
                                                ? undefined
                                                : {
                                                      animationDelay: `${idx * 55}ms`,
                                                  }
                                        }
                                        className={`flex items-center gap-3 rounded-2xl border-[3px] border-black bg-white p-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:gap-4 sm:p-4 ${
                                            reducedMotion
                                                ? ''
                                                : 'animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-400'
                                        }`}
                                    >
                                        <div
                                            className={`font-headline flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-black text-base font-black ${
                                                entry.rank === 2
                                                    ? 'bg-[#fdbec9] text-black'
                                                    : entry.rank === 3
                                                      ? 'bg-[#ffd8a8] text-black'
                                                      : 'bg-[#fde8ec] text-[#1a0c10]'
                                            }`}
                                        >
                                            #{entry.rank}
                                        </div>

                                        <CandidateAvatar
                                            name={entry.name}
                                            code={entry.code}
                                            photoUrl={entry.photo_url}
                                            size="sm"
                                            accentBg="bg-[#fde8ec]"
                                        />

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex min-w-0 items-center gap-2">
                                                    <h4 className="font-headline truncate text-base font-black text-[#1a0c10] sm:text-lg">
                                                        {entry.name}
                                                    </h4>
                                                    {entry.code && (
                                                        <span className="font-label hidden rounded border border-black/30 bg-[#fff0f3] px-1.5 py-0.5 text-[10px] font-bold text-[#422b31] uppercase sm:inline-block">
                                                            {entry.code}
                                                        </span>
                                                    )}
                                                    {entry.is_tied && (
                                                        <span className="font-label rounded border-2 border-black bg-[#ffe156] px-1.5 py-0.5 text-[10px] font-black text-black uppercase">
                                                            Seri
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="font-label shrink-0 text-right text-xs font-black text-[#1a0c10] tabular-nums sm:text-sm">
                                                    {entry.votes} suara{' '}
                                                    <span className="text-[#61444b]">
                                                        (
                                                        {formatPercentage(
                                                            entry.percentage,
                                                        )}
                                                        )
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mt-2 h-3 w-full overflow-hidden rounded-full border-2 border-black bg-[#fde8ec]">
                                                <div
                                                    style={{
                                                        width: `${barWidth}%`,
                                                    }}
                                                    className={`h-full rounded-full bg-gradient-to-r ${theme.barGradient} transition-all duration-700 ease-out`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="font-body rounded-2xl border-[3px] border-black bg-white/10 p-4 text-center text-sm font-medium text-white/85">
                            Seluruh suara pada kategori ini diraih oleh pemenang
                            di atas.
                        </div>
                    )}
                </div>
            )}

            <div className="mt-7 flex justify-center">
                <button
                    type="button"
                    onClick={onContinue}
                    className={`inline-flex items-center justify-center gap-2 rounded-2xl border-4 border-black ${theme.accentBg} font-headline px-8 py-4 text-sm font-black uppercase sm:text-base ${theme.accentText} shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5`}
                >
                    <span>
                        {isLastCategory
                            ? 'Lihat Rangkuman Semua Pemenang'
                            : 'Lanjut ke Kategori Berikutnya'}
                    </span>
                    <span aria-hidden="true">→</span>
                </button>
            </div>
        </div>
    );
}

function LeaderboardWinnerRow({
    entry,
    theme,
}: {
    entry: CandidateResult;
    theme: CategoryVisualTheme;
}): React.JSX.Element {
    const barWidth = Math.max(6, entry.percentage);

    return (
        <div
            style={{
                boxShadow: `8px 8px 0px 0px #000000, 0 0 36px ${theme.glowColor}`,
            }}
            className={`rounded-[26px] border-4 border-black ${theme.accentBg} p-4 text-black sm:p-6`}
        >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                    <div className="font-headline flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-[3px] border-black bg-black text-xl font-black text-white">
                        #1
                    </div>
                    <CandidateAvatar
                        name={entry.name}
                        code={entry.code}
                        photoUrl={entry.photo_url}
                        size="md"
                        accentBg="bg-white"
                    />
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="font-label inline-flex items-center gap-1 rounded-full border-2 border-black bg-white px-2.5 py-0.5 text-[10px] font-black uppercase">
                                    <span className="material-symbols-outlined text-xs">
                                        emoji_events
                                    </span>
                                    {entry.is_tied
                                        ? 'Co-Winner (Seri)'
                                        : 'Winner'}
                                </span>
                                {entry.code && (
                                    <span className="font-label text-xs font-black uppercase">
                                        • {entry.code}
                                    </span>
                                )}
                            </div>
                            <h3 className="font-headline mt-1 text-xl leading-tight font-black break-words sm:text-2xl">
                                {entry.name}
                            </h3>
                        </div>

                        <div className="rounded-xl border-[3px] border-black bg-white px-3.5 py-2 text-right shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                            <span className="font-headline block text-xl leading-none font-black tabular-nums sm:text-2xl">
                                {entry.votes} Suara
                            </span>
                            <span className="font-label block text-xs font-black text-[#422b31] uppercase">
                                {formatPercentage(entry.percentage)}
                            </span>
                        </div>
                    </div>

                    <div className="mt-3 h-4 w-full overflow-hidden rounded-full border-[2.5px] border-black bg-white/70">
                        <div
                            style={{ width: `${barWidth}%` }}
                            className="h-full rounded-full bg-black transition-all duration-1000 ease-out"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export function NextCategoryScene({
    fromCategoryIndex,
    nextCategory,
    nextCategoryIndex,
    totalCategories,
    nextTheme,
    reducedMotion,
    onContinue,
}: {
    fromCategoryIndex: number;
    nextCategory: VotingCategoryResult;
    nextCategoryIndex: number;
    totalCategories: number;
    nextTheme: CategoryVisualTheme;
    reducedMotion: boolean;
    onContinue: () => void;
}): React.JSX.Element {
    const copy = getTransitionCopy(fromCategoryIndex);

    return (
        <div
            className={`mx-auto flex w-full max-w-3xl flex-col items-center justify-center py-6 text-center ${
                reducedMotion
                    ? ''
                    : 'animate-in fade-in zoom-in-95 duration-500'
            }`}
        >
            <span className="font-label inline-flex items-center gap-2 rounded-full border-2 border-black bg-white px-4 py-1 text-xs font-black tracking-widest text-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <span className="material-symbols-outlined text-sm">bolt</span>
                {copy.eyebrow} • {fromCategoryIndex + 1} / {totalCategories}{' '}
                Selesai
            </span>

            <h2 className="font-headline mt-5 text-3xl leading-tight font-black text-white uppercase drop-shadow-[4px_4px_0px_rgba(0,0,0,1)] sm:text-5xl">
                {copy.headline}
            </h2>

            <p className="font-body mt-4 max-w-xl text-base font-medium text-white/85 sm:text-lg">
                {copy.subtext}
            </p>

            {/* Teaser Card for Upcoming Category */}
            <div className="mt-8 w-full max-w-lg rounded-[26px] border-4 border-black bg-[#fff4f6] p-6 text-[#1a0c10] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <span className="font-label text-xs font-black tracking-widest text-[#81515a] uppercase">
                    Kategori #{nextCategoryIndex + 1} Selanjutnya
                </span>
                <div className="mt-3 flex items-center justify-center gap-3">
                    <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border-[3px] border-black ${nextTheme.accentBg} text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]`}
                    >
                        <span className="material-symbols-outlined text-2xl">
                            {nextTheme.icon}
                        </span>
                    </span>
                    <h3 className="font-headline text-2xl font-black text-[#1a0c10] uppercase sm:text-3xl">
                        {nextCategory.name}
                    </h3>
                </div>
            </div>

            <button
                type="button"
                onClick={onContinue}
                className={`mt-8 inline-flex items-center justify-center gap-3 rounded-2xl border-4 border-black ${nextTheme.accentBg} font-headline px-8 py-4 text-base font-black uppercase sm:text-lg ${nextTheme.accentText} shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-x-1 hover:-translate-y-1`}
            >
                <span>Buka Kategori Berikutnya</span>
                <span aria-hidden="true">→</span>
            </button>
        </div>
    );
}

export function FinalRecapScene({
    period,
    summary,
    categories,
    themes,
    viewer,
    reducedMotion,
    onReplay,
    onJumpToLeaderboard,
}: {
    period: VotingPeriodInfo;
    summary: VotingResultsSummary;
    categories: VotingCategoryResult[];
    themes: CategoryVisualTheme[];
    viewer: ViewerInfo;
    reducedMotion: boolean;
    onReplay: () => void;
    onJumpToLeaderboard: (categoryIndex: number) => void;
}): React.JSX.Element {
    return (
        <div className="relative mx-auto flex w-full max-w-6xl flex-col py-4">
            <ConfettiBurst
                colors={['#FFE156', '#7BF1A8', '#FF85B3', '#5CE1E6', '#D0BFFF']}
                active={summary.categories_with_votes > 0}
                reducedMotion={reducedMotion}
            />

            {/* Header */}
            <div className="mb-8 text-center">
                <div className="font-label inline-flex flex-wrap items-center justify-center gap-2 rounded-full border-[3px] border-black bg-[#ffe156] px-4 py-1.5 text-xs font-black tracking-wider text-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <span className="material-symbols-outlined text-base">
                        workspace_premium
                    </span>
                    <span>HALL OF FAME • {period.title}</span>
                </div>

                <h2 className="font-headline mt-4 text-4xl font-black tracking-tight text-white uppercase drop-shadow-[5px_5px_0px_rgba(0,0,0,1)] sm:text-5xl md:text-6xl">
                    Para Pemenang Pilihan Kalian! 🎉
                </h2>

                <p className="font-body mx-auto mt-3 max-w-2xl text-sm font-medium text-white/85 sm:text-base">
                    Terima kasih kepada{' '}
                    <span className="font-bold text-[#7bf1a8]">
                        {summary.total_voters} pemilih
                    </span>{' '}
                    yang telah memberikan{' '}
                    <span className="font-bold text-[#ffe156]">
                        {summary.total_valid_votes} suara
                    </span>{' '}
                    pada {period.semester_name}. Inilah rangkuman lengkap
                    seluruh kategori!
                </p>
            </div>

            {/* Winners Grid */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {categories.map((cat, idx) => {
                    const theme = themes[idx];
                    return (
                        <div
                            key={cat.id}
                            className="flex flex-col justify-between rounded-[26px] border-4 border-black bg-[#fff4f6] p-5 text-[#1a0c10] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sm:p-6"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 border-b-2 border-black/15 pb-4">
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full border-2 border-black ${theme.accentBg} font-label px-3 py-1 text-xs font-black uppercase ${theme.accentText}`}
                                    >
                                        <span className="material-symbols-outlined text-sm">
                                            {theme.icon}
                                        </span>
                                        {cat.name}
                                    </span>

                                    <span className="font-label text-xs font-bold text-[#61444b]">
                                        {cat.total_votes} Suara
                                    </span>
                                </div>

                                {!cat.has_votes ? (
                                    <div className="py-6 text-center">
                                        <p className="font-headline text-base font-bold text-[#61444b]">
                                            Belum Ada Suara pada Kategori Ini
                                        </p>
                                    </div>
                                ) : (
                                    <div className="mt-4 space-y-3">
                                        {cat.winners.map((winner) => (
                                            <div
                                                key={winner.assistant_id}
                                                className="flex items-center gap-4"
                                            >
                                                <CandidateAvatar
                                                    name={winner.name}
                                                    code={winner.code}
                                                    photoUrl={winner.photo_url}
                                                    size="md"
                                                    accentBg={theme.accentBg}
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="font-label rounded border border-black bg-[#ffe156] px-2 py-0.5 text-[10px] font-black text-black uppercase">
                                                            {cat.is_tie
                                                                ? '#1 Co-Winner'
                                                                : '#1 Winner'}
                                                        </span>
                                                        {winner.code && (
                                                            <span className="font-label text-xs font-bold text-[#61444b] uppercase">
                                                                {winner.code}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <h3 className="font-headline mt-1 truncate text-xl leading-tight font-black text-[#1a0c10]">
                                                        {winner.name}
                                                    </h3>
                                                    <p className="font-label text-xs font-black text-[#422b31]">
                                                        {winner.votes} suara (
                                                        {formatPercentage(
                                                            winner.percentage,
                                                        )}
                                                        )
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="mt-5 flex justify-end border-t-2 border-dashed border-black/15 pt-3">
                                <button
                                    type="button"
                                    onClick={() => onJumpToLeaderboard(idx)}
                                    className="font-label inline-flex items-center gap-1 text-xs font-black text-[#1a0c10] uppercase hover:underline"
                                >
                                    <span>Lihat Leaderboard Kategori</span>
                                    <span aria-hidden="true">→</span>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Memorable Closing Message & Actions */}
            <div className="mt-8 rounded-[28px] border-4 border-black bg-gradient-to-r from-[#ffe156] via-[#fdbec9] to-[#b2f2bb] p-6 text-center text-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sm:p-8">
                <h3 className="font-headline text-2xl font-black uppercase sm:text-3xl">
                    Terima Kasih Telah Menjadi Bagian dari Perjalanan Ini! 🚀
                </h3>
                <p className="font-body mx-auto mt-2 max-w-2xl text-sm leading-relaxed font-semibold text-black/85 sm:text-base">
                    Setiap suara adalah apresiasi nyata atas dedikasi,
                    bimbingan, dan semangat belajar bersama di Laboratorium
                    Fisika Komputasi. Sampai jumpa di momen berkesan berikutnya!
                </p>

                <div className="mt-6 flex flex-col items-center justify-center gap-4 sm:flex-row">
                    <button
                        type="button"
                        onClick={onReplay}
                        className="font-headline inline-flex w-full items-center justify-center gap-2 rounded-xl border-[3px] border-black bg-white px-6 py-3.5 text-sm font-black text-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-0.5 sm:w-auto sm:text-base"
                    >
                        <span className="material-symbols-outlined text-lg">
                            replay
                        </span>
                        <span>Putar Ulang Story</span>
                    </button>

                    <Link
                        href={viewer.dashboard_url}
                        className="font-headline inline-flex w-full items-center justify-center gap-2 rounded-xl border-[3px] border-black bg-black px-6 py-3.5 text-sm font-black text-white uppercase shadow-[4px_4px_0px_0px_rgba(255,255,255,0.6)] transition-all hover:-translate-y-0.5 sm:w-auto sm:text-base"
                    >
                        <span className="material-symbols-outlined text-lg">
                            dashboard
                        </span>
                        <span>Kembali ke Dashboard</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
