'use client';

import React, { useState, useTransition } from 'react';
import { X, ArrowRight, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { submitReviewAction } from '@/actions/reviewActions';
import StarRating from './StarRating';

interface Props {
  productSlug: string;
  productTitle: string;
  isOpen: boolean;
  onClose: () => void;
  /** Pre-fill name/email if the user is logged in */
  sessionUser?: { name?: string; email?: string } | null;
}

type Step = 'rating' | 'info' | 'success';

const ReviewModal: React.FC<Props> = ({
  productSlug,
  productTitle,
  isOpen,
  onClose,
  sessionUser,
}) => {
  const [step, setStep] = useState<Step>('rating');
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [reviewerName, setReviewerName] = useState(sessionUser?.name || '');
  const [reviewerEmail, setReviewerEmail] = useState(sessionUser?.email || '');
  const [reviewerPhone, setReviewerPhone] = useState('');
  const [isPending, startTransition] = useTransition();

  const resetForm = () => {
    setStep('rating');
    setRating(0);
    setTitle('');
    setContent('');
    setReviewerName(sessionUser?.name || '');
    setReviewerEmail(sessionUser?.email || '');
    setReviewerPhone('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const canProceedToInfo = rating > 0 && content.trim().length >= 10;
  const canSubmit =
    reviewerName.trim().length >= 2 &&
    (reviewerEmail.trim().length > 0 || reviewerPhone.trim().length > 0);

  const handleSubmit = () => {
    startTransition(async () => {
      const res = await submitReviewAction({
        productSlug,
        rating,
        title: title.trim() || undefined,
        content: content.trim(),
        reviewerName: reviewerName.trim(),
        reviewerEmail: reviewerEmail.trim() || undefined,
        reviewerPhone: reviewerPhone.trim() || undefined,
      });

      if (res.success) {
        setStep('success');
      } else {
        toast.error(res.message || 'Failed to submit review');
      }
    });
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="pointer-events-auto bg-background w-full max-w-lg rounded-lg shadow-2xl border border-[#E5E5E5] overflow-hidden animate-in fade-in-0 zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E5E5]">
            <div>
              <h3 className="text-[16px] font-semibold text-foreground">
                {step === 'success' ? 'Thank You!' : 'Write a Review'}
              </h3>
              {step !== 'success' && (
                <p className="text-[13px] text-paragraph mt-0.5 truncate max-w-[320px]">
                  {productTitle}
                </p>
              )}
            </div>
            <button
              onClick={handleClose}
              className="p-1.5 rounded-md hover:bg-[#F5F5F5] transition-colors"
            >
              <X size={18} className="text-paragraph" />
            </button>
          </div>

          {/* Step Indicator */}
          {step !== 'success' && (
            <div className="px-6 pt-4">
              <div className="flex items-center gap-2">
                <div
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    step === 'rating' || step === 'info'
                      ? 'bg-foreground'
                      : 'bg-[#E5E5E5]'
                  }`}
                />
                <div
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    step === 'info' ? 'bg-foreground' : 'bg-[#E5E5E5]'
                  }`}
                />
              </div>
              <p className="text-[11px] text-paragraph mt-2 uppercase tracking-wider">
                Step {step === 'rating' ? '1' : '2'} of 2 —{' '}
                {step === 'rating' ? 'Your Review' : 'Your Information'}
              </p>
            </div>
          )}

          {/* Content */}
          <div className="px-6 py-5">
            {/* ─── Step 1: Rating & Content ─── */}
            {step === 'rating' && (
              <div className="flex flex-col gap-5">
                {/* Star Rating */}
                <div>
                  <label className="text-[13px] font-medium text-foreground mb-2 block">
                    Rating <span className="text-destructive">*</span>
                  </label>
                  <StarRating value={rating} onChange={setRating} size={28} />
                  {rating > 0 && (
                    <p className="text-[12px] text-paragraph mt-1.5">
                      {rating === 5 && 'Excellent!'}
                      {rating === 4 && 'Good'}
                      {rating === 3 && 'Average'}
                      {rating === 2 && 'Below Average'}
                      {rating === 1 && 'Poor'}
                    </p>
                  )}
                </div>

                {/* Title (optional) */}
                <div>
                  <label className="text-[13px] font-medium text-foreground mb-1.5 block">
                    Review Title{' '}
                    <span className="text-paragraph font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Amazing quality!"
                    maxLength={100}
                    className="w-full px-3 py-2.5 text-[14px] border border-[#E5E5E5] rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/30 bg-background text-foreground placeholder:text-paragraph/60"
                  />
                </div>

                {/* Review Content */}
                <div>
                  <label className="text-[13px] font-medium text-foreground mb-1.5 block">
                    Your Review <span className="text-destructive">*</span>
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Share your experience with this product..."
                    maxLength={500}
                    rows={4}
                    className="w-full px-3 py-2.5 text-[14px] border border-[#E5E5E5] rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/30 bg-background text-foreground placeholder:text-paragraph/60 resize-none"
                  />
                  <div className="flex justify-between mt-1">
                    <p className="text-[11px] text-paragraph">
                      {content.trim().length < 10
                        ? `Minimum 10 characters (${content.trim().length}/10)`
                        : ''}
                    </p>
                    <p className="text-[11px] text-paragraph">
                      {content.length}/500
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ─── Step 2: Reviewer Info ─── */}
            {step === 'info' && (
              <div className="flex flex-col gap-5">
                {sessionUser?.name && (
                  <div className="bg-[#F5F5F5] rounded-md px-3 py-2 text-[13px] text-paragraph">
                    Posting as <span className="font-medium text-foreground">{sessionUser.name}</span>
                  </div>
                )}

                {/* Name */}
                <div>
                  <label className="text-[13px] font-medium text-foreground mb-1.5 block">
                    Your Name <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="e.g. Arif Rahman"
                    maxLength={50}
                    className="w-full px-3 py-2.5 text-[14px] border border-[#E5E5E5] rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/30 bg-background text-foreground placeholder:text-paragraph/60"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="text-[13px] font-medium text-foreground mb-1.5 block">
                    Phone Number{' '}
                    <span className="text-paragraph font-normal">
                      (recommended for verification)
                    </span>
                  </label>
                  <input
                    type="tel"
                    value={reviewerPhone}
                    onChange={(e) => setReviewerPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    maxLength={15}
                    className="w-full px-3 py-2.5 text-[14px] border border-[#E5E5E5] rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/30 bg-background text-foreground placeholder:text-paragraph/60"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="text-[13px] font-medium text-foreground mb-1.5 block">
                    Email{' '}
                    <span className="text-paragraph font-normal">(optional)</span>
                  </label>
                  <input
                    type="email"
                    value={reviewerEmail}
                    onChange={(e) => setReviewerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2.5 text-[14px] border border-[#E5E5E5] rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/30 bg-background text-foreground placeholder:text-paragraph/60"
                  />
                </div>

                {!reviewerEmail.trim() && !reviewerPhone.trim() && (
                  <p className="text-[12px] text-destructive">
                    Please provide either a phone number or email address.
                  </p>
                )}
              </div>
            )}

            {/* ─── Success State ─── */}
            {step === 'success' && (
              <div className="flex flex-col items-center gap-4 py-6 text-center">
                <CheckCircle size={48} className="text-green-500" />
                <div>
                  <h4 className="text-[16px] font-semibold text-foreground mb-1">
                    Review Submitted!
                  </h4>
                  <p className="text-[14px] text-paragraph leading-relaxed max-w-[320px]">
                    Thank you for your feedback. Your review will be visible on the
                    product page after moderation.
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  className="mt-2 px-8 py-2.5 text-[13px] font-medium uppercase tracking-wider bg-foreground text-background hover:bg-foreground/90 transition-colors"
                >
                  Done
                </button>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          {step !== 'success' && (
            <div className="px-6 py-4 border-t border-[#E5E5E5] flex items-center justify-between">
              {step === 'info' ? (
                <button
                  onClick={() => setStep('rating')}
                  className="text-[13px] text-paragraph hover:text-foreground transition-colors"
                >
                  ← Back
                </button>
              ) : (
                <div />
              )}

              {step === 'rating' && (
                <button
                  disabled={!canProceedToInfo}
                  onClick={() => setStep('info')}
                  className="flex items-center gap-2 px-6 py-2.5 text-[13px] font-medium uppercase tracking-wider bg-foreground text-background hover:bg-foreground/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next <ArrowRight size={14} />
                </button>
              )}

              {step === 'info' && (
                <button
                  disabled={!canSubmit || isPending}
                  onClick={handleSubmit}
                  className="flex items-center gap-2 px-6 py-2.5 text-[13px] font-medium uppercase tracking-wider bg-foreground text-background hover:bg-foreground/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isPending ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Submitting...
                    </>
                  ) : (
                    'Submit Review'
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ReviewModal;
