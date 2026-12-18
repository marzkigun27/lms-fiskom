<?php

namespace App\Services\GlobalControl;

use App\Models\Semester;
use App\Models\Vote;
use App\Models\VoteCategory;
use App\Models\VotePeriod;
use Illuminate\Database\Query\Builder;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use SplFileInfo;
use stdClass;

class VotingResultsService
{
    /**
     * Resolve the latest voting period for the target or active semester without mutating state.
     */
    public function getCurrentPeriod(?int $semesterId = null): ?VotePeriod
    {
        if ($semesterId === null) {
            $semester = Semester::query()->where('is_active', true)->first()
                ?? Semester::query()->latest('id')->first();
            $semesterId = $semester?->id;
        }

        $query = VotePeriod::query()
            ->with('semester')
            ->withCount('activeCategories');

        if ($semesterId !== null) {
            $semesterPeriod = (clone $query)
                ->where('semester_id', $semesterId)
                ->latest('id')
                ->first();

            if ($semesterPeriod !== null) {
                return $semesterPeriod;
            }
        }

        return $query->latest('id')->first();
    }

    /**
     * Build lightweight dashboard announcement banner metadata when results are closed and published.
     *
     * @return array{
     *     is_published: true,
     *     period_id: int,
     *     title: string,
     *     semester_name: string,
     *     closes_at_formatted: string,
     *     published_at_formatted: string|null,
     *     categories_count: int,
     *     total_voters: int
     * }|null
     */
    public function getDashboardAnnouncement(?int $semesterId = null): ?array
    {
        $period = $this->getCurrentPeriod($semesterId);

        if ($period === null || ! $period->areResultsPublished()) {
            return null;
        }

        $activeCategoryIds = $period->activeCategories()->pluck('id')->all();
        $totalVoters = $activeCategoryIds === []
            ? 0
            : $this->validVotesQuery($period->id, $activeCategoryIds)
                ->distinct()
                ->count('votes.voter_id');

        $semester = $period->semester;

        return [
            'is_published' => true,
            'period_id' => $period->id,
            'title' => $period->title,
            'semester_name' => $semester !== null ? $semester->name : 'Semester Aktif',
            'closes_at_formatted' => $period->closes_at->translatedFormat('d M Y H:i'),
            'published_at_formatted' => $period->results_published_at?->translatedFormat('d M Y H:i'),
            'categories_count' => (int) ($period->active_categories_count ?? count($activeCategoryIds)),
            'total_voters' => $totalVoters,
        ];
    }

    /**
     * Build the full voting results payload shared by assistant and participant roles.
     *
     * @return array{
     *     is_published: bool,
     *     unpublished_reason: 'no_period'|'not_started'|'ongoing'|'awaiting_publication'|null,
     *     period: array{
     *         id: int,
     *         title: string,
     *         semester_name: string,
     *         academic_year: string,
     *         opens_at: string,
     *         closes_at: string,
     *         opens_at_formatted: string,
     *         closes_at_formatted: string,
     *         computed_status: string,
     *         status_label: string,
     *         results_published_at: string|null,
     *         results_published_at_formatted: string|null
     *     }|null,
     *     summary: array{
     *         total_categories: int,
     *         categories_with_votes: int,
     *         total_valid_votes: int,
     *         total_voters: int
     *     }|null,
     *     categories: array<int, array{
     *         id: int,
     *         name: string,
     *         description: string|null,
     *         order_number: int,
     *         total_votes: int,
     *         has_votes: bool,
     *         is_tie: bool,
     *         winner: array{
     *             assistant_id: int,
     *             name: string,
     *             code: string|null,
     *             photo_url: string|null,
     *             votes: int,
     *             percentage: float,
     *             rank: int,
     *             is_winner: bool,
     *             is_tied: bool
     *         }|null,
     *         winners: array<int, array{
     *             assistant_id: int,
     *             name: string,
     *             code: string|null,
     *             photo_url: string|null,
     *             votes: int,
     *             percentage: float,
     *             rank: int,
     *             is_winner: bool,
     *             is_tied: bool
     *         }>,
     *         leaderboard: array<int, array{
     *             assistant_id: int,
     *             name: string,
     *             code: string|null,
     *             photo_url: string|null,
     *             votes: int,
     *             percentage: float,
     *             rank: int,
     *             is_winner: bool,
     *             is_tied: bool
     *         }>
     *     }>
     * }
     */
    public function getResultsPayload(): array
    {
        $period = $this->getCurrentPeriod();

        if ($period === null) {
            return [
                'is_published' => false,
                'unpublished_reason' => 'no_period',
                'period' => null,
                'summary' => null,
                'categories' => [],
            ];
        }

        $semester = $period->semester;
        $periodPayload = [
            'id' => $period->id,
            'title' => $period->title,
            'semester_name' => $semester !== null ? $semester->name : 'Semester Aktif',
            'academic_year' => $semester !== null ? $semester->academic_year : '-',
            'opens_at' => $period->opens_at->toIso8601String(),
            'closes_at' => $period->closes_at->toIso8601String(),
            'opens_at_formatted' => $period->opens_at->translatedFormat('d M Y H:i'),
            'closes_at_formatted' => $period->closes_at->translatedFormat('d M Y H:i'),
            'computed_status' => $period->computed_status,
            'status_label' => $period->status_label,
            'results_published_at' => $period->results_published_at?->toIso8601String(),
            'results_published_at_formatted' => $period->results_published_at?->translatedFormat('d M Y H:i'),
        ];

        if (! $period->isClosed()) {
            $reason = $period->computed_status === 'not_started' ? 'not_started' : 'ongoing';

            return [
                'is_published' => false,
                'unpublished_reason' => $reason,
                'period' => $periodPayload,
                'summary' => null,
                'categories' => [],
            ];
        }

        if (! $period->areResultsPublished()) {
            return [
                'is_published' => false,
                'unpublished_reason' => 'awaiting_publication',
                'period' => $periodPayload,
                'summary' => null,
                'categories' => [],
            ];
        }

        /** @var Collection<int, VoteCategory> $activeCategories */
        $activeCategories = $period->activeCategories()
            ->orderBy('order_number')
            ->orderBy('id')
            ->get(['id', 'name', 'description', 'order_number']);

        /** @var array<int, int> $categoryIds */
        $categoryIds = $activeCategories->pluck('id')->map(fn (mixed $id): int => (int) $id)->all();

        if ($categoryIds === []) {
            return [
                'is_published' => true,
                'unpublished_reason' => null,
                'period' => $periodPayload,
                'summary' => [
                    'total_categories' => 0,
                    'categories_with_votes' => 0,
                    'total_valid_votes' => 0,
                    'total_voters' => 0,
                ],
                'categories' => [],
            ];
        }

        $photoMap = $this->resolveAssistantPhotoMap();

        /** @var Collection<int, stdClass> $aggregatedRows */
        $aggregatedRows = $this->validVotesQuery($period->id, $categoryIds)
            ->groupBy(
                'votes.vote_category_id',
                'assistants.id',
                'assistants.name',
                'assistants.identity_number'
            )
            ->orderByDesc('votes_count')
            ->orderBy('assistants.name')
            ->orderBy('assistants.id')
            ->select([
                'votes.vote_category_id',
                'assistants.id as assistant_id',
                'assistants.name as assistant_name',
                'assistants.identity_number as assistant_code',
                DB::raw('COUNT(votes.id) as votes_count'),
            ])
            ->get();

        $rowsByCategory = $aggregatedRows->groupBy(fn (stdClass $row): int => (int) $row->vote_category_id);

        $totalVoters = $this->validVotesQuery($period->id, $categoryIds)
            ->distinct()
            ->count('votes.voter_id');

        $totalValidVotesAcrossAll = 0;
        $categoriesWithVotes = 0;

        $categoriesPayload = $activeCategories->map(function (VoteCategory $category) use (
            $rowsByCategory,
            $photoMap,
            &$totalValidVotesAcrossAll,
            &$categoriesWithVotes
        ): array {
            /** @var Collection<int, stdClass> $categoryRows */
            $categoryRows = $rowsByCategory->get($category->id, collect())->values();

            $categoryTotalVotes = (int) $categoryRows->sum(fn (stdClass $row): int => (int) $row->votes_count);
            $totalValidVotesAcrossAll += $categoryTotalVotes;

            if ($categoryTotalVotes > 0) {
                $categoriesWithVotes++;
            }

            /** @var array<int, int> $voteFrequencies */
            $voteFrequencies = [];
            foreach ($categoryRows as $row) {
                $count = (int) $row->votes_count;
                $voteFrequencies[$count] = ($voteFrequencies[$count] ?? 0) + 1;
            }

            $leaderboard = [];
            $winners = [];
            $previousVotes = null;
            $currentRank = 0;

            foreach ($categoryRows as $index => $row) {
                $votesCount = (int) $row->votes_count;

                if ($previousVotes === null || $votesCount < $previousVotes) {
                    $currentRank = $index + 1;
                    $previousVotes = $votesCount;
                }

                $percentage = $categoryTotalVotes > 0
                    ? round(($votesCount / $categoryTotalVotes) * 100, 1)
                    : 0.0;

                $rawCode = $row->assistant_code !== null ? (string) $row->assistant_code : null;
                $normalizedCode = $rawCode !== null ? mb_strtoupper(trim($rawCode)) : '';
                $photoUrl = $normalizedCode !== '' ? ($photoMap[$normalizedCode] ?? null) : null;

                $isWinner = $currentRank === 1 && $votesCount > 0;
                $isTied = ($voteFrequencies[$votesCount] ?? 0) > 1;

                $entry = [
                    'assistant_id' => (int) $row->assistant_id,
                    'name' => (string) $row->assistant_name,
                    'code' => $rawCode,
                    'photo_url' => $photoUrl,
                    'votes' => $votesCount,
                    'percentage' => $percentage,
                    'rank' => $currentRank,
                    'is_winner' => $isWinner,
                    'is_tied' => $isTied,
                ];

                $leaderboard[] = $entry;

                if ($isWinner) {
                    $winners[] = $entry;
                }
            }

            return [
                'id' => $category->id,
                'name' => $category->name,
                'description' => $category->description,
                'order_number' => $category->order_number,
                'total_votes' => $categoryTotalVotes,
                'has_votes' => $categoryTotalVotes > 0,
                'is_tie' => count($winners) > 1,
                'winner' => $winners[0] ?? null,
                'winners' => $winners,
                'leaderboard' => $leaderboard,
            ];
        })->values()->all();

        return [
            'is_published' => true,
            'unpublished_reason' => null,
            'period' => $periodPayload,
            'summary' => [
                'total_categories' => count($categoriesPayload),
                'categories_with_votes' => $categoriesWithVotes,
                'total_valid_votes' => $totalValidVotesAcrossAll,
                'total_voters' => $totalVoters,
            ],
            'categories' => $categoriesPayload,
        ];
    }

    /**
     * Build the base query for valid votes (non-deleted voters and valid non-deleted assistant candidates).
     *
     * @param  array<int, int>  $categoryIds
     */
    private function validVotesQuery(int $periodId, array $categoryIds): Builder
    {
        return Vote::query()
            ->toBase()
            ->join('users as assistants', function (JoinClause $join): void {
                $join->on('votes.assistant_id', '=', 'assistants.id')
                    ->whereNull('assistants.deleted_at')
                    ->where('assistants.user_type', '=', 'assistant');
            })
            ->join('users as voters', function (JoinClause $join): void {
                $join->on('votes.voter_id', '=', 'voters.id')
                    ->whereNull('voters.deleted_at');
            })
            ->where('votes.vote_period_id', $periodId)
            ->whereIn('votes.vote_category_id', $categoryIds);
    }

    /**
     * Map assistant codes to their photo URLs in public/FOTO ASISTEN.
     *
     * @return array<string, string>
     */
    public function resolveAssistantPhotoMap(): array
    {
        $photoDirectory = 'FOTO ASISTEN';
        $absoluteDirectory = public_path($photoDirectory);

        if (! File::isDirectory($absoluteDirectory)) {
            return [];
        }

        $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];

        return collect(File::files($absoluteDirectory))
            ->filter(fn (SplFileInfo $file): bool => in_array(mb_strtolower($file->getExtension()), $allowedExtensions, true))
            ->mapWithKeys(fn (SplFileInfo $file): array => [
                mb_strtoupper($file->getBasename('.'.$file->getExtension())) => asset(rawurlencode($photoDirectory).'/'.rawurlencode($file->getFilename())),
            ])
            ->all();
    }
}
