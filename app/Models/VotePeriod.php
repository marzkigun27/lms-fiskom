<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $semester_id
 * @property string $title
 * @property Carbon $opens_at
 * @property Carbon $closes_at
 * @property string $status
 * @property Carbon|null $results_published_at
 * @property int|null $results_published_by
 * @property int $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read string $computed_status
 * @property-read string $status_label
 * @property-read int|null $active_categories_count
 * @property-read Semester|null $semester
 * @property-read Collection<int, VoteCategory> $categories
 * @property-read Collection<int, VoteCategory> $activeCategories
 */
class VotePeriod extends Model
{
    /** @use HasFactory<Factory<static>> */
    use HasFactory;

    protected $fillable = [
        'semester_id',
        'title',
        'opens_at',
        'closes_at',
        'status',
        'results_published_at',
        'results_published_by',
        'created_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'opens_at' => 'datetime',
            'closes_at' => 'datetime',
            'results_published_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Semester, $this>
     */
    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function resultsPublishedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'results_published_by');
    }

    /**
     * @return HasMany<VoteCategory, $this>
     */
    public function categories(): HasMany
    {
        return $this->hasMany(VoteCategory::class)->orderBy('order_number');
    }

    /**
     * @return HasMany<VoteCategory, $this>
     */
    public function activeCategories(): HasMany
    {
        return $this->hasMany(VoteCategory::class)->where('is_active', true)->orderBy('order_number');
    }

    /**
     * @return HasMany<Vote, $this>
     */
    public function votes(): HasMany
    {
        return $this->hasMany(Vote::class);
    }

    public function getComputedStatusAttribute(): string
    {
        if ($this->status === 'closed') {
            return 'closed';
        }

        $now = Carbon::now();

        if ($now->lt($this->opens_at)) {
            return 'not_started';
        }

        if ($now->betweenIncluded($this->opens_at, $this->closes_at)) {
            return 'ongoing';
        }

        return 'closed';
    }

    public function getStatusLabelAttribute(): string
    {
        return match ($this->computed_status) {
            'not_started' => 'Belum Dibuka',
            'ongoing' => 'Sedang Berjalan',
            'closed' => 'Sudah Ditutup',
            default => 'Belum Dibuka',
        };
    }

    public function isOngoing(): bool
    {
        return $this->computed_status === 'ongoing';
    }

    public function isClosed(): bool
    {
        return $this->computed_status === 'closed';
    }

    public function areResultsPublished(): bool
    {
        return $this->isClosed() && $this->results_published_at !== null;
    }
}
