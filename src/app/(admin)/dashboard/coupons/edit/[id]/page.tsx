import { getCouponAction } from '@/actions/couponActions';
import { CouponForm } from '@/components/dashboard/coupons/coupon-form';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Edit Coupon | Admin Dashboard',
};

export default async function EditCouponPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data: coupon } = await getCouponAction(id);
  if (!coupon) notFound();

  return <CouponForm mode="edit" coupon={coupon} />;
}
