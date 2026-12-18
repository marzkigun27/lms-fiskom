export interface CandidateResult {
    assistant_id: number;
    name: string;
    code: string | null;
    photo_url: string | null;
    votes: number;
    percentage: number;
    rank: number;
    is_winner: boolean;
    is_tied: boolean;
}

export interface VotingCategoryResult {
    id: number;
    name: string;
    description: string | null;
    order_number: number;
    total_votes: number;
    has_votes: boolean;
    is_tie: boolean;
    winner: CandidateResult | null;
    winners: CandidateResult[];
    leaderboard: CandidateResult[];
}

export interface VotingPeriodInfo {
    id: number;
    title: string;
    semester_name: string;
    academic_year: string;
    opens_at: string;
    closes_at: string;
    opens_at_formatted: string;
    closes_at_formatted: string;
    computed_status: string;
    status_label: string;
    results_published_at: string | null;
    results_published_at_formatted: string | null;
}

export interface VotingResultsSummary {
    total_categories: number;
    categories_with_votes: number;
    total_valid_votes: number;
    total_voters: number;
}

export interface ViewerInfo {
    name: string;
    role: 'assistant' | 'participant';
    dashboard_url: string;
    voting_url: string;
}

export type UnpublishedReason =
    | 'no_period'
    | 'not_started'
    | 'ongoing'
    | 'awaiting_publication';

export interface VotingResultsPageProps {
    is_published: boolean;
    unpublished_reason: UnpublishedReason | null;
    period: VotingPeriodInfo | null;
    summary: VotingResultsSummary | null;
    categories: VotingCategoryResult[];
    viewer: ViewerInfo;
}

export type RevealMotionVariant =
    | 'spotlight-drop'
    | 'elastic-rise'
    | 'vinyl-spin'
    | 'quantum-decode'
    | 'comet-slide'
    | 'prism-flip';

export interface CategoryVisualTheme {
    key: string;
    label: string;
    icon: string;
    motionVariant: RevealMotionVariant;
    backdropGradient: string;
    accentBg: string;
    accentText: string;
    secondaryAccentBg: string;
    secondaryAccentText: string;
    barGradient: string;
    glowColor: string;
    confettiColors: string[];
    introTagline: string;
    revealTagline: string;
}

export type StoryScene =
    | {
          id: string;
          type: 'welcome';
          label: string;
      }
    | {
          id: string;
          type: 'category_intro';
          categoryIndex: number;
          label: string;
      }
    | {
          id: string;
          type: 'winner_reveal';
          categoryIndex: number;
          label: string;
      }
    | {
          id: string;
          type: 'leaderboard';
          categoryIndex: number;
          label: string;
      }
    | {
          id: string;
          type: 'next_category';
          fromCategoryIndex: number;
          nextCategoryIndex: number;
          label: string;
      }
    | {
          id: string;
          type: 'final_recap';
          label: string;
      };
