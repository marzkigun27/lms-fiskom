<?php

namespace App\Http\Controllers\Participant;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Vote;
use App\Services\GlobalControl\VotingControlService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;
use Inertia\Response;
use SplFileInfo;

class VotingController extends Controller
{
    public function __construct(
        private VotingControlService $votingControlService
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $period = $this->votingControlService->getOrCreateCurrentPeriod($user->id);

        $categories = $period->activeCategories()
            ->orderBy('order_number')
            ->get(['id', 'name', 'description', 'order_number'])
            ->toArray();

        $photoMap = $this->resolveAssistantPhotoMap();

        $assistants = User::where('user_type', 'assistant')
            ->where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name', 'identity_number'])
            ->map(function (User $assistant) use ($photoMap): array {
                $normalizedCode = strtoupper(trim((string) $assistant->identity_number));
                $photoUrl = $photoMap[$normalizedCode] ?? null;

                return [
                    'id' => $assistant->id,
                    'name' => $assistant->name,
                    'identity_number' => $assistant->identity_number,
                    'photo_url' => $photoUrl,
                    'avatar' => $photoUrl,
                ];
            })
            ->toArray();

        $myVotes = Vote::where('voter_id', $user->id)
            ->where('vote_period_id', $period->id)
            ->pluck('assistant_id', 'vote_category_id')
            ->toArray();

        return Inertia::render('Participant/Voting', [
            'period' => [
                'id' => $period->id,
                'title' => $period->title,
                'opens_at' => $period->opens_at->toIso8601String(),
                'closes_at' => $period->closes_at->toIso8601String(),
                'opens_at_formatted' => $period->opens_at->translatedFormat('d M Y H:i'),
                'closes_at_formatted' => $period->closes_at->translatedFormat('d M Y H:i'),
                'is_ongoing' => $period->isOngoing(),
                'are_results_published' => $period->areResultsPublished(),
                'computed_status' => $period->computed_status,
                'status_label' => $period->status_label,
            ],
            'categories' => $categories,
            'assistants' => $assistants,
            'my_votes' => $myVotes,
        ]);
    }

    public function submit(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'votes' => ['required', 'array', 'min:1'],
            'votes.*' => ['required', 'integer', 'exists:users,id'],
        ]);

        $this->votingControlService->submitParticipantVotes($request->user(), $validated['votes']);

        return redirect()->back()->with('success', 'Voting berhasil disimpan! Terima kasih atas partisipasi Anda.');
    }

    /**
     * Map assistant codes to their photo URLs in public/FOTO ASISTEN (e.g. ASH.JPG => ASH).
     *
     * @return array<string, string>
     */
    private function resolveAssistantPhotoMap(): array
    {
        $photoDirectory = 'FOTO ASISTEN';
        $absoluteDirectory = public_path($photoDirectory);

        if (! File::isDirectory($absoluteDirectory)) {
            return [];
        }

        $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];

        return collect(File::files($absoluteDirectory))
            ->filter(fn (SplFileInfo $file): bool => in_array(strtolower($file->getExtension()), $allowedExtensions, true))
            ->mapWithKeys(fn (SplFileInfo $file): array => [
                strtoupper($file->getBasename('.'.$file->getExtension())) => asset(rawurlencode($photoDirectory).'/'.rawurlencode($file->getFilename())),
            ])
            ->all();
    }
}
