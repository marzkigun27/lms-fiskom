<?php

use App\Models\Semester;
use App\Models\User;
use App\Models\Vote;
use App\Models\VoteCategory;
use App\Models\VotePeriod;
use App\Services\GlobalControl\VotingResultsService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

function createActiveVotingSemester(): Semester
{
    return Semester::create([
        'name' => 'Semester Ganjil 2026/2027',
        'academic_year' => '2026/2027',
        'term' => 'odd',
        'starts_at' => Carbon::parse('2026-09-01 00:00:00'),
        'ends_at' => Carbon::parse('2027-03-01 00:00:00'),
        'is_active' => true,
    ]);
}

test('redirects guests from voting results page to login', function () {
    $response = $this->get(route('voting.results'));

    $response->assertRedirect(route('login.praktikan'));
});

test('forbids participants from publishing voting results', function () {
    $semester = createActiveVotingSemester();
    $assistant = User::factory()->assistant()->create();
    $participant = User::factory()->participant()->create();
    $period = VotePeriod::create([
        'semester_id' => $semester->id,
        'title' => 'Pemilihan Asisten Terbaik',
        'opens_at' => now()->subDays(5),
        'closes_at' => now()->subDay(),
        'status' => 'closed',
        'created_by' => $assistant->id,
    ]);

    $response = $this->actingAs($participant)
        ->post(route('assistant.global_control.voting.publish'), [
            'period_id' => $period->id,
            'publish' => true,
        ]);

    $response->assertForbidden();
    expect($period->fresh()->results_published_at)->toBeNull();
    $this->assertDatabaseMissing('audit_logs', [
        'action' => 'voting.results_published',
    ]);
});

test('prevents publishing voting results while voting period is still ongoing', function () {
    $semester = createActiveVotingSemester();
    $assistant = User::factory()->assistant()->create();
    $period = VotePeriod::create([
        'semester_id' => $semester->id,
        'title' => 'Pemilihan Asisten Aktif',
        'opens_at' => now()->subDay(),
        'closes_at' => now()->addDays(2),
        'status' => 'active',
        'created_by' => $assistant->id,
    ]);

    $response = $this->actingAs($assistant)
        ->from(route('assistant.global_control.index'))
        ->post(route('assistant.global_control.voting.publish'), [
            'period_id' => $period->id,
            'publish' => true,
        ]);

    $response->assertRedirect(route('assistant.global_control.index'));
    $response->assertSessionHasErrors([
        'voting_results' => 'Hasil voting hanya dapat dipublikasikan setelah periode voting ditutup.',
    ]);
    expect($period->fresh()->results_published_at)->toBeNull();
    $this->assertDatabaseMissing('audit_logs', [
        'action' => 'voting.results_published',
    ]);
});

test('allows assistant to publish and unpublish closed voting results with audit trail', function () {
    $this->travelTo(Carbon::parse('2026-12-19 10:00:00'));

    $semester = createActiveVotingSemester();
    $assistant = User::factory()->assistant()->create();
    $period = VotePeriod::create([
        'semester_id' => $semester->id,
        'title' => 'Pemilihan Asisten Akhir Semester',
        'opens_at' => Carbon::parse('2026-12-10 09:00:00'),
        'closes_at' => Carbon::parse('2026-12-18 23:59:00'),
        'status' => 'closed',
        'created_by' => $assistant->id,
    ]);

    $publishResponse = $this->actingAs($assistant)
        ->from(route('assistant.global_control.index'))
        ->post(route('assistant.global_control.voting.publish'), [
            'period_id' => $period->id,
            'publish' => true,
        ]);

    $publishResponse->assertRedirect(route('assistant.global_control.index'));
    $publishResponse->assertSessionHasNoErrors();
    expect($period->fresh()->results_published_at?->toDateTimeString())->toBe('2026-12-19 10:00:00');
    expect($period->fresh()->results_published_by)->toBe($assistant->id);
    $this->assertDatabaseHas('audit_logs', [
        'actor_id' => $assistant->id,
        'action' => 'voting.results_published',
        'auditable_id' => (string) $period->id,
    ]);

    $unpublishResponse = $this->actingAs($assistant)
        ->from(route('assistant.global_control.index'))
        ->post(route('assistant.global_control.voting.publish'), [
            'period_id' => $period->id,
            'publish' => false,
        ]);

    $unpublishResponse->assertRedirect(route('assistant.global_control.index'));
    expect($period->fresh()->results_published_at)->toBeNull();
    expect($period->fresh()->results_published_by)->toBeNull();
    $this->assertDatabaseHas('audit_logs', [
        'actor_id' => $assistant->id,
        'action' => 'voting.results_unpublished',
        'auditable_id' => (string) $period->id,
    ]);
});

test('automatically clears published state when a closed voting period is reopened', function () {
    $semester = createActiveVotingSemester();
    $assistant = User::factory()->assistant()->create();
    $period = VotePeriod::create([
        'semester_id' => $semester->id,
        'title' => 'Pemilihan Asisten',
        'opens_at' => now()->subDays(4),
        'closes_at' => now()->subDay(),
        'status' => 'closed',
        'results_published_at' => now()->subHour(),
        'results_published_by' => $assistant->id,
        'created_by' => $assistant->id,
    ]);

    $response = $this->actingAs($assistant)
        ->post(route('assistant.global_control.voting.period.update'), [
            'period_id' => $period->id,
            'title' => 'Pemilihan Asisten Diperpanjang',
            'opens_at' => now()->subDays(4)->toDateTimeString(),
            'closes_at' => now()->addDays(2)->toDateTimeString(),
            'status' => 'active',
        ]);

    $response->assertSessionHasNoErrors();
    expect($period->fresh()->results_published_at)->toBeNull();
    expect($period->fresh()->areResultsPublished())->toBeFalse();
});

test('hides dashboard voting result banners when voting is closed but not yet published', function () {
    $semester = createActiveVotingSemester();
    $assistant = User::factory()->assistant()->create();
    $participant = User::factory()->participant()->create();
    VotePeriod::create([
        'semester_id' => $semester->id,
        'title' => 'Pemilihan Asisten Belum Publik',
        'opens_at' => now()->subDays(5),
        'closes_at' => now()->subDay(),
        'status' => 'closed',
        'results_published_at' => null,
        'created_by' => $assistant->id,
    ]);

    $assistantResponse = $this->actingAs($assistant)->get(route('assistant.dashboard'));
    $participantResponse = $this->actingAs($participant)->get(route('participant.dashboard'));

    $assistantResponse->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('Assistant/Dashboard')
        ->where('votingResults', null)
    );
    $participantResponse->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('Participant/Dashboard')
        ->where('votingResults', null)
    );
});

test('displays voting results announcement banner on both assistant and participant dashboards when published', function () {
    $semester = createActiveVotingSemester();
    $assistant = User::factory()->assistant()->create();
    $participant = User::factory()->participant()->create();
    $period = VotePeriod::create([
        'semester_id' => $semester->id,
        'title' => 'FISKOM Wrapped 2026',
        'opens_at' => now()->subDays(7),
        'closes_at' => now()->subDay(),
        'status' => 'closed',
        'results_published_at' => now(),
        'results_published_by' => $assistant->id,
        'created_by' => $assistant->id,
    ]);
    $category = VoteCategory::create([
        'vote_period_id' => $period->id,
        'name' => 'Asisten Terbaik',
        'order_number' => 1,
        'is_active' => true,
    ]);
    Vote::create([
        'vote_period_id' => $period->id,
        'vote_category_id' => $category->id,
        'voter_id' => $participant->id,
        'assistant_id' => $assistant->id,
    ]);

    $assistantResponse = $this->actingAs($assistant)->get(route('assistant.dashboard'));
    $participantResponse = $this->actingAs($participant)->get(route('participant.dashboard'));

    $assistantResponse->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('Assistant/Dashboard')
        ->where('votingResults.is_published', true)
        ->where('votingResults.title', 'FISKOM Wrapped 2026')
        ->where('votingResults.categories_count', 1)
        ->where('votingResults.total_voters', 1)
    );
    $participantResponse->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('Participant/Dashboard')
        ->where('votingResults.is_published', true)
        ->where('votingResults.title', 'FISKOM Wrapped 2026')
        ->where('votingResults.categories_count', 1)
        ->where('votingResults.total_voters', 1)
    );
});

test('withholds raw vote counts and rankings on voting results route before publication', function () {
    $semester = createActiveVotingSemester();
    $assistant = User::factory()->assistant()->create();
    $participant = User::factory()->participant()->create();
    $period = VotePeriod::create([
        'semester_id' => $semester->id,
        'title' => 'Pemilihan Rahasia',
        'opens_at' => now()->subDays(5),
        'closes_at' => now()->subHour(),
        'status' => 'closed',
        'results_published_at' => null,
        'created_by' => $assistant->id,
    ]);
    $category = VoteCategory::create([
        'vote_period_id' => $period->id,
        'name' => 'Asisten Terbaik',
        'order_number' => 1,
        'is_active' => true,
    ]);
    Vote::create([
        'vote_period_id' => $period->id,
        'vote_category_id' => $category->id,
        'voter_id' => $participant->id,
        'assistant_id' => $assistant->id,
    ]);

    $response = $this->actingAs($participant)->get(route('voting.results'));

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('VotingResults/Index')
        ->where('is_published', false)
        ->where('unpublished_reason', 'awaiting_publication')
        ->where('summary', null)
        ->has('categories', 0)
    );
});

test('computes rankings, percentages, ties, and zero-vote categories identically for both roles without N+1 queries', function () {
    $semester = createActiveVotingSemester();
    $candidateAlpha = User::factory()->assistant()->create([
        'name' => 'Alpha Pratama',
        'identity_number' => 'AST-ALP',
    ]);
    $candidateBeta = User::factory()->assistant()->create([
        'name' => 'Beta Kusuma',
        'identity_number' => 'AST-BET',
    ]);
    $candidateGamma = User::factory()->assistant()->create([
        'name' => 'Gamma Wijaya',
        'identity_number' => 'AST-GAM',
    ]);
    $voters = User::factory()->participant()->count(5)->create();

    $period = VotePeriod::create([
        'semester_id' => $semester->id,
        'title' => 'Pemilihan Asisten FISKOM 2026',
        'opens_at' => now()->subDays(10),
        'closes_at' => now()->subDay(),
        'status' => 'closed',
        'results_published_at' => now(),
        'results_published_by' => $candidateAlpha->id,
        'created_by' => $candidateAlpha->id,
    ]);

    // Category 1: Clear single winner (4 total votes: Beta=3 [75%], Alpha=1 [25%])
    $catTerbaik = VoteCategory::create([
        'vote_period_id' => $period->id,
        'name' => 'Asisten Terbaik',
        'order_number' => 1,
        'is_active' => true,
    ]);
    foreach ([$voters[0], $voters[1], $voters[2]] as $voter) {
        Vote::create([
            'vote_period_id' => $period->id,
            'vote_category_id' => $catTerbaik->id,
            'voter_id' => $voter->id,
            'assistant_id' => $candidateBeta->id,
        ]);
    }
    Vote::create([
        'vote_period_id' => $period->id,
        'vote_category_id' => $catTerbaik->id,
        'voter_id' => $voters[3]->id,
        'assistant_id' => $candidateAlpha->id,
    ]);

    // Category 2: Tie for #1 (5 total votes: Alpha=2 [40%], Gamma=2 [40%], Beta=1 [20%])
    $catTeramah = VoteCategory::create([
        'vote_period_id' => $period->id,
        'name' => 'Asisten Teramah',
        'order_number' => 2,
        'is_active' => true,
    ]);
    foreach ([$voters[0], $voters[1]] as $voter) {
        Vote::create([
            'vote_period_id' => $period->id,
            'vote_category_id' => $catTeramah->id,
            'voter_id' => $voter->id,
            'assistant_id' => $candidateGamma->id,
        ]);
    }
    foreach ([$voters[2], $voters[3]] as $voter) {
        Vote::create([
            'vote_period_id' => $period->id,
            'vote_category_id' => $catTeramah->id,
            'voter_id' => $voter->id,
            'assistant_id' => $candidateAlpha->id,
        ]);
    }
    Vote::create([
        'vote_period_id' => $period->id,
        'vote_category_id' => $catTeramah->id,
        'voter_id' => $voters[4]->id,
        'assistant_id' => $candidateBeta->id,
    ]);

    // Category 3: Zero votes recorded
    VoteCategory::create([
        'vote_period_id' => $period->id,
        'name' => 'Asisten Paling Informatif',
        'order_number' => 3,
        'is_active' => true,
    ]);

    // Inactive category must be excluded even if historical votes exist
    $inactiveCategory = VoteCategory::create([
        'vote_period_id' => $period->id,
        'name' => 'Kategori Nonaktif',
        'order_number' => 4,
        'is_active' => false,
    ]);
    Vote::create([
        'vote_period_id' => $period->id,
        'vote_category_id' => $inactiveCategory->id,
        'voter_id' => $voters[0]->id,
        'assistant_id' => $candidateAlpha->id,
    ]);

    $resultsService = app(VotingResultsService::class);
    DB::flushQueryLog();
    DB::enableQueryLog();
    $resultsService->getResultsPayload();
    $serviceQueriesBaseline = count(DB::getQueryLog());
    DB::disableQueryLog();

    $participantResponse = $this->actingAs($voters[0])->get(route('voting.results'));
    $assistantResponse = $this->actingAs($candidateAlpha)->get(route('voting.results'));

    expect($serviceQueriesBaseline)->toBe(6);

    $participantResponse->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('VotingResults/Index')
        ->where('is_published', true)
        ->where('viewer.role', 'participant')
        ->where('viewer.dashboard_url', '/praktikan')
        ->where('summary.total_categories', 3)
        ->where('summary.categories_with_votes', 2)
        ->where('summary.total_valid_votes', 9)
        ->where('summary.total_voters', 5)
        ->has('categories', 3)
        // Category 1 assertions
        ->where('categories.0.name', 'Asisten Terbaik')
        ->where('categories.0.total_votes', 4)
        ->where('categories.0.has_votes', true)
        ->where('categories.0.is_tie', false)
        ->where('categories.0.winner.name', 'Beta Kusuma')
        ->where('categories.0.winner.votes', 3)
        ->where('categories.0.winner.percentage', 75)
        ->where('categories.0.winner.rank', 1)
        ->where('categories.0.leaderboard.1.name', 'Alpha Pratama')
        ->where('categories.0.leaderboard.1.votes', 1)
        ->where('categories.0.leaderboard.1.percentage', 25)
        ->where('categories.0.leaderboard.1.rank', 2)
        // Category 2 tie assertions (Alpha & Gamma tied at #1, Beta ranked #3)
        ->where('categories.1.name', 'Asisten Teramah')
        ->where('categories.1.total_votes', 5)
        ->where('categories.1.is_tie', true)
        ->has('categories.1.winners', 2)
        ->where('categories.1.winners.0.name', 'Alpha Pratama')
        ->where('categories.1.winners.0.rank', 1)
        ->where('categories.1.winners.0.percentage', 40)
        ->where('categories.1.winners.0.is_tied', true)
        ->where('categories.1.winners.1.name', 'Gamma Wijaya')
        ->where('categories.1.winners.1.rank', 1)
        ->where('categories.1.winners.1.percentage', 40)
        ->where('categories.1.winners.1.is_tied', true)
        ->where('categories.1.leaderboard.2.name', 'Beta Kusuma')
        ->where('categories.1.leaderboard.2.rank', 3)
        ->where('categories.1.leaderboard.2.percentage', 20)
        ->where('categories.1.leaderboard.2.is_winner', false)
        ->where('categories.1.leaderboard.2.is_tied', false)
        // Category 3 zero-vote assertions
        ->where('categories.2.name', 'Asisten Paling Informatif')
        ->where('categories.2.total_votes', 0)
        ->where('categories.2.has_votes', false)
        ->where('categories.2.winner', null)
        ->has('categories.2.winners', 0)
        ->has('categories.2.leaderboard', 0)
    );

    $assistantResponse->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('VotingResults/Index')
        ->where('is_published', true)
        ->where('viewer.role', 'assistant')
        ->where('viewer.dashboard_url', '/asisten')
    );

    expect($assistantResponse->inertiaProps('summary'))->toBe($participantResponse->inertiaProps('summary'));
    expect($assistantResponse->inertiaProps('categories'))->toBe($participantResponse->inertiaProps('categories'));

    // Add more categories, candidates, and votes and confirm query count remains constant (zero N+1)
    $extraCandidates = User::factory()->assistant()->count(4)->create();
    foreach (range(5, 8) as $orderNumber) {
        $extraCategory = VoteCategory::create([
            'vote_period_id' => $period->id,
            'name' => "Kategori Tambahan {$orderNumber}",
            'order_number' => $orderNumber,
            'is_active' => true,
        ]);

        foreach ($extraCandidates as $idx => $extraCandidate) {
            if (isset($voters[$idx])) {
                Vote::create([
                    'vote_period_id' => $period->id,
                    'vote_category_id' => $extraCategory->id,
                    'voter_id' => $voters[$idx]->id,
                    'assistant_id' => $extraCandidate->id,
                ]);
            }
        }
    }

    DB::flushQueryLog();
    DB::enableQueryLog();
    $resultsService->getResultsPayload();
    $serviceQueriesScaled = count(DB::getQueryLog());
    DB::disableQueryLog();

    expect($serviceQueriesScaled)->toBe($serviceQueriesBaseline);
});

test('resolves assistant portrait photos case-insensitively and ignores soft-deleted votes in published results', function () {
    $semester = createActiveVotingSemester();
    $photoAssistant = User::factory()->assistant()->create([
        'name' => 'Asisten Ash',
        'identity_number' => 'ash',
    ]);
    $deletedAssistant = User::factory()->assistant()->create([
        'name' => 'Asisten Terhapus',
        'identity_number' => 'DEL',
    ]);
    $activeVoter = User::factory()->participant()->create();
    $secondActiveVoter = User::factory()->participant()->create();
    $deletedVoter = User::factory()->participant()->create();

    $period = VotePeriod::create([
        'semester_id' => $semester->id,
        'title' => 'Pemilihan Asisten Validasi',
        'opens_at' => now()->subDays(5),
        'closes_at' => now()->subDay(),
        'status' => 'closed',
        'results_published_at' => now(),
        'results_published_by' => $photoAssistant->id,
        'created_by' => $photoAssistant->id,
    ]);
    $category = VoteCategory::create([
        'vote_period_id' => $period->id,
        'name' => 'Asisten Terfavorit',
        'order_number' => 1,
        'is_active' => true,
    ]);

    Vote::create([
        'vote_period_id' => $period->id,
        'vote_category_id' => $category->id,
        'voter_id' => $activeVoter->id,
        'assistant_id' => $photoAssistant->id,
    ]);
    Vote::create([
        'vote_period_id' => $period->id,
        'vote_category_id' => $category->id,
        'voter_id' => $deletedVoter->id,
        'assistant_id' => $photoAssistant->id,
    ]);
    Vote::create([
        'vote_period_id' => $period->id,
        'vote_category_id' => $category->id,
        'voter_id' => $secondActiveVoter->id,
        'assistant_id' => $deletedAssistant->id,
    ]);

    $deletedVoter->delete();
    $deletedAssistant->delete();

    $response = $this->actingAs($activeVoter)->get(route('voting.results'));

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('VotingResults/Index')
        ->where('summary.total_valid_votes', 1)
        ->where('summary.total_voters', 1)
        ->has('categories.0.leaderboard', 1)
        ->where('categories.0.winner.name', 'Asisten Ash')
        ->where('categories.0.winner.votes', 1)
        ->where('categories.0.winner.percentage', 100)
        ->where('categories.0.winner.photo_url', fn (mixed $url): bool => is_string($url) && str_contains(strtolower($url), 'foto%20asisten/ash.jpg'))
    );
});
