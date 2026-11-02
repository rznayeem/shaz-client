export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'FLAGGED';

export type Review = {
  _id: string;
  product: string | { _id: string; title: string; slug: string; image: string };
  productSlug: string;
  user?: string;
  reviewerName: string;
  reviewerEmail?: string;
  reviewerPhone?: string;
  rating: number;
  title?: string;
  content: string;
  status: ReviewStatus;
  isVerifiedPurchase: boolean;
  adminNote?: string;
  moderatedBy?: string;
  moderatedAt?: string;
  helpfulCount: number;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ReviewSummary = {
  averageRating: number;
  totalReviews: number;
  distribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
};

export type ReviewStats = {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  flagged: number;
  avgRating: number;
  thisMonth: number;
};
