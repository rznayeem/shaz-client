import { getOrderByIdAction } from '@/actions/orderActions';
import { OrderSuccessContent } from '@/components/checkout/OrderSuccessContent';

export const metadata = {
  title: 'Order Confirmed - SHAZ',
  description: 'Thank you for your purchase with SHAZ!',
};

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams?: Promise<{ orderId?: string }>;
}) {
  const params = await searchParams;
  const orderId = params?.orderId;

  // Retrieve full order details server-side if order reference is provided
  let orderData = null;
  if (orderId) {
    try {
      const res = await getOrderByIdAction(orderId);
      if (res.success && res.data) {
        orderData = res.data;
      }
    } catch {
      // Graceful fallback to basic order reference display
    }
  }

  return (
    <div className="min-h-screen pt-36 sm:pt-38 md:pt-40 pb-14 px-4 sm:px-6 bg-gradient-to-b from-muted/20 via-background to-background">
      <OrderSuccessContent orderId={orderId} order={orderData} />
    </div>
  );
}
