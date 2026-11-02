import { CategoryForm } from '@/components/dashboard/categories/category-form';

export const metadata = {
  title: 'Add Category | SHAZ Admin',
  description: 'Create a new storefront category',
};

export default function NewCategoryPage() {
  return <CategoryForm mode="create" />;
}
