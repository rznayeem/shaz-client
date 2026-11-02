import { getOrderByIdAction } from '@/actions/orderActions';
import { notFound } from 'next/navigation';
import { OrderDetailsView } from '@/components/dashboard/orders/order-details-view';

export const metadata = {
  title: 'Order Details | Admin Dashboard',
};

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getOrderByIdAction(id);

  if (!result.success || !result.data) {
    notFound();
  }

  return <OrderDetailsView order={result.data} />;
}
