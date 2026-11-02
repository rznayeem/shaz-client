'use client';

import { useState, useTransition, useEffect } from 'react';
import {
  Search,
  CheckCircle,
  XCircle,
  Trash2,
  Star,
  BadgeCheck,
  AlertTriangle,
  Clock,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  updateReviewStatusAction,
  deleteReviewAction,
} from '@/actions/reviewActions';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Review, ReviewStatus } from '@/types/review';

interface ReviewsTableProps {
  reviews: Review[];
}

const statusConfig: Record<
  ReviewStatus,
  { label: string; className: string; icon: React.ElementType }
> = {
  PENDING: {
    label: 'Pending',
    className:
      'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    icon: Clock,
  },
  APPROVED: {
    label: 'Approved',
    className:
      'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    icon: CheckCircle,
  },
  REJECTED: {
    label: 'Rejected',
    className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    icon: XCircle,
  },
  FLAGGED: {
    label: 'Flagged',
    className:
      'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    icon: AlertTriangle,
  },
};

export function ReviewsTable({ reviews: initialReviews }: ReviewsTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | 'all'>('all');
  const [reviews, setReviews] = useState(initialReviews);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [actionId, setActionId] = useState<string | null>(null);

  useEffect(() => {
    setReviews(initialReviews);
  }, [initialReviews]);

  const filtered = reviews.filter(r => {
    const q = search.toLowerCase();
    const matchesSearch =
      (r.reviewerName || '').toLowerCase().includes(q) ||
      (r.reviewerEmail || '').toLowerCase().includes(q) ||
      (r.reviewerPhone || '').includes(q) ||
      (r.content || '').toLowerCase().includes(q) ||
      (r.productSlug || '').toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleStatusUpdate = (id: string, status: 'APPROVED' | 'REJECTED') => {
    setActionId(id);
    startTransition(async () => {
      const res = await updateReviewStatusAction(id, status);
      if (res.success) {
        toast.success(res.message);
        setReviews(prev =>
          prev.map(r => ((r._id || (r as any).id) === id ? { ...r, status } : r)),
        );
      } else {
        toast.error(res.message || 'Failed');
      }
      setActionId(null);
    });
  };

  const handleDelete = (id: string) => {
    setActionId(id);
    startTransition(async () => {
      const res = await deleteReviewAction(id);
      if (res.success) {
        toast.success(res.message);
        setReviews(prev =>
          prev.filter(r => (r._id || (r as any).id) !== id),
        );
      } else {
        toast.error(res.message || 'Failed');
      }
      setActionId(null);
    });
  };

  const getProductTitle = (review: Review) => {
    if (typeof review.product === 'object' && review.product?.title) {
      return review.product.title;
    }
    return review.productSlug;
  };

  const statuses: (ReviewStatus | 'all')[] = [
    'all',
    'PENDING',
    'FLAGGED',
    'APPROVED',
    'REJECTED',
  ];

  return (
    <>
      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search reviews..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1.5">
          {statuses.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors ${
                statusFilter === s
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {s === 'all' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground ml-auto">
          {filtered.length} of {reviews.length} reviews
        </span>
      </div>

      {/* Table */}
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Reviewer</TableHead>
              <TableHead className="text-center">Rating</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center h-24">
                  <p className="text-muted-foreground text-sm">
                    {search || statusFilter !== 'all'
                      ? 'No reviews match your filters.'
                      : 'No reviews yet.'}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((review, index) => {
                const reviewId =
                  (typeof review._id === 'string' && review._id) ||
                  (typeof (review as any).id === 'string' && (review as any).id) ||
                  `review-${index}`;
                const cfg = statusConfig[review.status] || statusConfig.PENDING;
                const StatusIcon = cfg.icon;
                const isExpanded = expandedId === reviewId;

                return (
                  <TableRowGroup key={reviewId}>
                    <TableRow
                      className={`${
                        review.status === 'FLAGGED'
                          ? 'bg-orange-50/50 dark:bg-orange-950/10'
                          : ''
                      }`}
                    >
                      <TableCell className="text-muted-foreground text-xs">
                        {index + 1}
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-medium truncate max-w-45">
                          {getProductTitle(review)}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm font-medium flex items-center gap-1.5">
                            {review.reviewerName}
                            {review.isVerifiedPurchase && (
                              <BadgeCheck
                                size={14}
                                className="text-green-500"
                              />
                            )}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {review.reviewerPhone ||
                              review.reviewerEmail ||
                              '—'}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={12}
                              className={
                                i < review.rating
                                  ? 'fill-[#F5A623] text-[#F5A623]'
                                  : 'fill-gray-200 text-gray-200'
                              }
                            />
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={`text-[10px] gap-1 ${cfg.className}`}
                        >
                          <StatusIcon size={10} />
                          {cfg.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                        {new Date(review.createdAt).toLocaleDateString(
                          'en-US',
                          {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          },
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Expand/View */}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setExpandedId(isExpanded ? null : reviewId)
                            }
                            title="View review"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>

                          {/* Approve */}
                          {review.status !== 'APPROVED' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                handleStatusUpdate(reviewId, 'APPROVED')
                              }
                              disabled={isPending && actionId === reviewId}
                              className="text-green-600 hover:text-green-700"
                              title="Approve review"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}

                          {/* Reject */}
                          {review.status !== 'REJECTED' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                handleStatusUpdate(reviewId, 'REJECTED')
                              }
                              disabled={isPending && actionId === reviewId}
                              className="text-red-600 hover:text-red-700"
                              title="Reject review"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          )}

                          {/* Delete */}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(reviewId)}
                            disabled={isPending && actionId === reviewId}
                            className="text-destructive"
                            title="Delete review"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>

                    {/* Expanded row — review content */}
                    {isExpanded && (
                      <TableRow>
                        <TableCell colSpan={7} className="bg-muted/30">
                          <div className="py-2 px-2">
                            {review.title && (
                              <p className="text-sm font-semibold mb-1">
                                {review.title}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {review.content}
                            </p>
                            {review.adminNote && (
                              <p className="text-xs text-muted-foreground mt-2 italic">
                                Admin note: {review.adminNote}
                              </p>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableRowGroup>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}

// Fragment wrapper for clean React keying with expandable table rows
function TableRowGroup({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
