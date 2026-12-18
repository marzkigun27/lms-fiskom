<?php

namespace App\Http\Controllers;

use App\Services\GlobalControl\VotingResultsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VotingResultsController extends Controller
{
    public function __construct(
        private VotingResultsService $votingResultsService
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user !== null, 401);

        $isAssistant = $user->isAssistant();
        $dashboardUrl = $isAssistant
            ? route('assistant.dashboard', absolute: false)
            : route('participant.dashboard', absolute: false);

        return Inertia::render('VotingResults/Index', [
            ...$this->votingResultsService->getResultsPayload(),
            'viewer' => [
                'name' => $user->name,
                'role' => $isAssistant ? 'assistant' : 'participant',
                'dashboard_url' => $dashboardUrl,
                'voting_url' => $isAssistant
                    ? route('assistant.global_control.index', absolute: false)
                    : route('participant.voting', absolute: false),
            ],
        ]);
    }
}
