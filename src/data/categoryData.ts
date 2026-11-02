import { getGroupedCategoriesAction } from '@/actions/categoryActions';

/**
 * Dynamically fetches category data for the homepage ShopByCategory section.
 * Backed by the database through CategoryService with instant fallback to demo data.
 */
export async function getCategoriesData() {
  const data = await getGroupedCategoriesAction();
  return data;
}
