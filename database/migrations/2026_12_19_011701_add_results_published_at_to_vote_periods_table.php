<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('vote_periods', function (Blueprint $table): void {
            $table->timestamp('results_published_at')->nullable()->after('status');
            $table->foreignId('results_published_by')
                ->nullable()
                ->after('results_published_at')
                ->constrained('users')
                ->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('vote_periods', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('results_published_by');
            $table->dropColumn('results_published_at');
        });
    }
};
