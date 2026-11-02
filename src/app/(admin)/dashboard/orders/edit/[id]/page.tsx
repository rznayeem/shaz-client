import { notFound } from 'next/navigation';
import { getOrderByIdAction } from '@/actions/orderActions';
import { getProductsAction } from '@/actions/productActions';
import { OrderForm } from '@/components/dashboard/orders/order-form';

export const metadata = {
  title: 'Edit Order | Admin Dashboard',
  description: 'Modify order details, items, courier, and status.',
};

export default async function EditOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [{ success, data: order }, { data: products = [] }] = await Promise.all([
    getOrderByIdAction(id),
    getProductsAction(),
  ]);

  if (!success || !order) {
    notFound();
  }

  // Ensure `_id` is clean for MongoDB
  const orderData = {
    ...order,
    _id: order._id || order.id,
  };

  return (
    <div className="flex-1 space-y-6">
      <OrderForm mode="edit" order={orderData} products={products} />
    </div>
  );
}
