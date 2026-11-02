import { notFound } from 'next/navigation';
import { ProductForm } from '@/components/dashboard/products/product-form';
import { getProductByIdAction } from '@/actions/productActions';

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  const { success, data } = await getProductByIdAction(id);

  if (!success || !data) {
    notFound();
  }

  // Ensure `_id` is passed correctly since MongoDB uses `_id`
  const productData = {
    ...data,
    _id: data._id || data.id,
  };

  return <ProductForm mode="edit" product={productData} />;
}
