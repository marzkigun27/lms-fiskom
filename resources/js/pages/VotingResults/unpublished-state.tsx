import { Head, Link } from '@inertiajs/react';
import React from 'react';
import type { UnpublishedReason, ViewerInfo, VotingPeriodInfo } from './types';

interface UnpublishedStateProps {
    reason: UnpublishedReason | 'empty_categories';
    period: VotingPeriodInfo | null;
    viewer: ViewerInfo;
}

export function UnpublishedState({
    reason,
    period,
    viewer,
}: UnpublishedStateProps): React.JSX.Element {
    const copy = (() => {
        switch (reason) {
            case 'ongoing':
                return {
                    badge: 'VOTING SEDANG BERLANGSUNG',
                    icon: 'how_to_vote',
                    title: 'Suara Masih Dikumpulkan!',
                    description:
                        period !== null
                            ? `Periode "${period.title}" masih terbuka hingga ${period.closes_at_formatted}. Hasil akhir baru dapat diakses setelah voting ditutup dan resmi dipublikasikan.`
                            : 'Periode voting saat ini masih berlangsung. Hasil akhir akan tersedia setelah voting ditutup dan dipublikasikan.',
                    showVotingCta: true,
                    votingCtaLabel:
                        viewer.role === 'participant'
                            ? 'Ikut Voting Sekarang →'
                            : 'Buka Global Control →',
                };
            case 'not_started':
                return {
                    badge: 'BELUM DIBUKA',
                    icon: 'schedule',
                    title: 'Voting Belum Dimulai',
                    description:
                        period !== null
                            ? `Periode "${period.title}" dijadwalkan buka pada ${period.opens_at_formatted}. Nantikan pengumuman hasilnya setelah seluruh rangkaian voting selesai!`
                            : 'Jadwal voting belum dimulai untuk semester ini.',
                    showVotingCta: viewer.role === 'assistant',
                    votingCtaLabel: 'Atur di Global Control →',
                };
            case 'awaiting_publication':
                return {
                    badge: 'MENUNGGU PUBLIKASI RESMI',
                    icon: 'lock_clock',
                    title: 'Hasil Voting Sedang Disiapkan ✨',
                    description:
                        period !== null
                            ? `Voting untuk "${period.title}" telah ditutup pada ${period.closes_at_formatted}. Tim laboratorium sedang memfinalisasi publikasi hasil pengumuman.`
                            : 'Voting telah ditutup dan hasil pengumuman sedang disiapkan.',
                    showVotingCta: viewer.role === 'assistant',
                    votingCtaLabel: 'Publikasikan di Global Control →',
                };
            case 'empty_categories':
                return {
                    badge: 'BELUM ADA KATEGORI AKTIF',
                    icon: 'category',
                    title: 'Belum Ada Kategori Voting untuk Ditampilkan',
                    description:
                        'Periode voting ini belum memiliki kategori aktif yang dapat ditampilkan pada halaman hasil.',
                    showVotingCta: viewer.role === 'assistant',
                    votingCtaLabel: 'Kelola Kategori →',
                };
            default:
                return {
                    badge: 'BELUM TERSEDIA',
                    icon: 'hourglass_empty',
                    title: 'Hasil Voting Belum Tersedia',
                    description:
                        'Belum ada periode hasil voting yang dipublikasikan pada semester ini.',
                    showVotingCta: viewer.role === 'assistant',
                    votingCtaLabel: 'Buka Global Control →',
                };
        }
    })();

    return (
        <>
            <Head title="Voting Results" />
            <div className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#140718] via-[#261138] to-[#0b192c] p-6 text-white">
                <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full border-4 border-white/10 bg-[#ff85b3]/10" />
                <div className="pointer-events-none absolute -right-20 -bottom-20 h-80 w-80 rotate-12 border-4 border-white/10 bg-[#7bf1a8]/10" />

                <div className="relative z-10 w-full max-w-xl rounded-[28px] border-4 border-black bg-[#fff4f6] p-8 text-center text-[#1a0c10] shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] md:p-10">
                    <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border-[3px] border-black bg-[#ffe156] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                        <span className="material-symbols-outlined text-4xl text-black">
                            {copy.icon}
                        </span>
                    </div>

                    <span className="font-label inline-block rounded-full border-2 border-black bg-[#fdbec9] px-3.5 py-1 text-xs font-black tracking-wider text-black uppercase">
                        {copy.badge}
                    </span>

                    <h1 className="font-headline mt-4 text-2xl font-black tracking-tight text-[#1a0c10] md:text-3xl">
                        {copy.title}
                    </h1>

                    <p className="font-body mt-3 text-sm leading-relaxed font-medium text-[#422b31] md:text-base">
                        {copy.description}
                    </p>

                    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                        <Link
                            href={viewer.dashboard_url}
                            className="font-label inline-flex w-full items-center justify-center gap-2 rounded-xl border-[3px] border-black bg-white px-5 py-3 text-sm font-black text-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-0.5 sm:w-auto"
                        >
                            <span className="material-symbols-outlined text-lg">
                                arrow_back
                            </span>
                            Kembali ke Dashboard
                        </Link>

                        {copy.showVotingCta && (
                            <Link
                                href={viewer.voting_url}
                                className="font-label inline-flex w-full items-center justify-center gap-2 rounded-xl border-[3px] border-black bg-[#b2f2bb] px-5 py-3 text-sm font-black text-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-0.5 sm:w-auto"
                            >
                                <span>{copy.votingCtaLabel}</span>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
