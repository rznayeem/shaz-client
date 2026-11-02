import { MessageSquare, Clock, CheckCircle, Star, AlertTriangle } from 'lucide-react';
import { StatsCard } from '@/components/dashboard/stats-card';
import { ReviewsTable } from '@/components/dashboard/reviews/reviews-table';
import { getAdminReviewsAction, getReviewStatsAction } from '@/actions/reviewActions';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Reviews | Admin Dashboard',
  description: 'Manage and moderate product reviews — approve, reject, and analyze customer feedback',
};

export default async function ReviewsPage() {
  const [{ data: reviews = [] }, { data: stats }] = await Promise.all([
    getAdminReviewsAction({ limit: 100 }),
    getReviewStatsAction(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reviews</h1>
        <p className="text-muted-foreground text-sm">
          Moderate customer reviews and track product feedback.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatsCard
          title="Total Reviews"
          value={stats?.total || 0}
          description={`${stats?.thisMonth || 0} this month`}
          icon={MessageSquare}
        />
        <StatsCard
          title="Pending"
          value={stats?.pending || 0}
          description="Awaiting moderation"
          icon={Clock}
        />
        <StatsCard
          title="Approved"
          value={stats?.approved || 0}
          description="Visible on site"
          icon={CheckCircle}
        />
        <StatsCard
          title="Flagged"
          value={stats?.flagged || 0}
          description="Auto-flagged for review"
          icon={AlertTriangle}
        />
        <StatsCard
          title="Avg Rating"
          value={stats?.avgRating ? `${stats.avgRating} ★` : '—'}
          description="Approved reviews"
          icon={Star}
        />
      </div>

      <ReviewsTable reviews={reviews} />
    </div>
  );
}
