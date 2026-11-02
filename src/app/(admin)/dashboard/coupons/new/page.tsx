import { CouponForm } from '@/components/dashboard/coupons/coupon-form';

export const metadata = {
  title: 'Create Coupon | Admin Dashboard',
};

export default function NewCouponPage() {
  return <CouponForm mode="create" />;
}
