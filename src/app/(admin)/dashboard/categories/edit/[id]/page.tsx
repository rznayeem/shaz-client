import { notFound } from 'next/navigation';
import { CategoryForm } from '@/components/dashboard/categories/category-form';
import { getCategoryByIdAction } from '@/actions/categoryActions';

export const metadata = {
  title: 'Edit Category | SHAZ Admin',
  description: 'Edit storefront category settings',
};

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { success, data } = await getCategoryByIdAction(id);

  if (!success || !data) {
    notFound();
  }

  const categoryData = {
    ...data,
    _id: data._id || data.id,
  };

  return <CategoryForm mode="edit" category={categoryData} />;
}
