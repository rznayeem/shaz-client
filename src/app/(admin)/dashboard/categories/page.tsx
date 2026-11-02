import Link from 'next/link';
import { Plus, FolderTree, Eye, EyeOff, Layers } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { StatsCard } from '@/components/dashboard/stats-card';
import { CategoriesTable } from '@/components/dashboard/categories/categories-table';
import { getCategoriesAction, type CategoryItem } from '@/actions/categoryActions';

export const metadata = {
  title: 'Categories | SHAZ Admin',
  description: 'Manage product taxonomy, storefront category tiles, and department collections.',
};

export default async function CategoriesPage() {
  const { data: categories = [] } = await getCategoriesAction();

  const totalCategories = categories.length;
  const activeCategories = categories.filter((c: CategoryItem) => c.isActive).length;
  const hiddenCategories = totalCategories - activeCategories;

  // Count parent departments
  const departmentCounts = categories.reduce((acc: Record<string, number>, c: CategoryItem) => {
    const parent = c.parentCategory || 'Other';
    acc[parent] = (acc[parent] || 0) + 1;
    return acc;
  }, {});

  const departmentSummary = Object.entries(departmentCounts)
    .map(([dep, count]) => `${dep}: ${count}`)
    .join(' · ');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Category Management</h1>
          <p className="text-muted-foreground text-sm">
            Organize and manage your product catalog hierarchy and homepage category tabs. {totalCategories} total categories.
          </p>
        </div>
        <Link
          href="/dashboard/categories/new"
          className={buttonVariants({ className: 'gap-2 shrink-0' })}
        >
          <Plus className="h-4 w-4" />
          Add Category
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Categories"
          value={totalCategories}
          description="Across all departments"
          icon={FolderTree}
        />
        <StatsCard
          title="Active on Store"
          value={activeCategories}
          description="Visible to customers"
          icon={Eye}
        />
        <StatsCard
          title="Hidden / Drafts"
          value={hiddenCategories}
          description="Unpublished categories"
          icon={EyeOff}
        />
        <StatsCard
          title="Departments"
          value={Object.keys(departmentCounts).length}
          description={departmentSummary || 'Men, Women, Kids'}
          icon={Layers}
        />
      </div>

      {/* Main Categories Management Table */}
      <CategoriesTable categories={categories} />
    </div>
  );
}
