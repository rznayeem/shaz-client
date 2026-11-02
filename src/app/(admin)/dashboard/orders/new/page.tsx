import { getProductsAction } from '@/actions/productActions';
import { OrderForm } from '@/components/dashboard/orders/order-form';

export const metadata = {
  title: 'Create Order | Admin Dashboard',
  description: 'Create a new order manually on behalf of a customer',
};

export default async function NewOrderPage() {
  const { data: products = [] } = await getProductsAction();

  return (
    <div className="flex-1 space-y-6">
      <OrderForm mode="create" products={products} />
    </div>
  );
}
