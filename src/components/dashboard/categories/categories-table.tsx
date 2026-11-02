'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Pencil,
  Trash2,
  Search,
  ExternalLink,
  Plus,
  LayoutGrid,
  Table as TableIcon,
  Check,
  X,
  Layers,
} from 'lucide-react';
import { toast } from 'sonner';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/dashboard/confirm-dialog';
import {
  deleteCategoryAction,
  updateCategoryAction,
  type CategoryItem,
} from '@/actions/categoryActions';

interface CategoriesTableProps {
  categories: CategoryItem[];
}

export function CategoriesTable({
  categories: initialCategories,
}: CategoriesTableProps) {
  const [categories, setCategories] =
    useState<CategoryItem[]>(initialCategories);
  const [search, setSearch] = useState('');
  const [parentFilter, setParentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Extract unique parent categories
  const parentTabs = Array.from(
    new Set([
      'Men',
      'Women',
      'Kids Collection',
      ...categories.map(c => c.parentCategory),
    ]),
  );

  // Filter categories
  const filtered = categories.filter(category => {
    const matchesSearch =
      category.name.toLowerCase().includes(search.toLowerCase()) ||
      category.slug.toLowerCase().includes(search.toLowerCase()) ||
      category.parentCategory.toLowerCase().includes(search.toLowerCase());

    const matchesParent =
      parentFilter === 'all' || category.parentCategory === parentFilter;

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && category.isActive) ||
      (statusFilter === 'inactive' && !category.isActive);

    return matchesSearch && matchesParent && matchesStatus;
  });

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      const res = await deleteCategoryAction(deleteId);
      if (res.success) {
        toast.success(res.message);
        setCategories(prev => prev.filter(c => c._id !== deleteId));
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error('Failed to delete category.');
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };

  const handleToggleActive = async (category: CategoryItem) => {
    const updatedStatus = !category.isActive;
    // Optimistic UI update
    setCategories(prev =>
      prev.map(c =>
        c._id === category._id ? { ...c, isActive: updatedStatus } : c,
      ),
    );

    try {
      const res = await updateCategoryAction(category._id, {
        isActive: updatedStatus,
      });
      if (res.success) {
        toast.success(
          `Category "${category.name}" is now ${updatedStatus ? 'active' : 'hidden'}.`,
        );
      } else {
        // Rollback
        setCategories(prev =>
          prev.map(c =>
            c._id === category._id ? { ...c, isActive: !updatedStatus } : c,
          ),
        );
        toast.error(res.message);
      }
    } catch {
      // Rollback
      setCategories(prev =>
        prev.map(c =>
          c._id === category._id ? { ...c, isActive: !updatedStatus } : c,
        ),
      );
      toast.error('Failed to update category status.');
    }
  };

  const getParentBadgeVariant = (parent: string) => {
    switch (parent.toLowerCase()) {
      case 'men':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300';
      case 'women':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300';
      case 'kids collection':
      case 'kids':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300';
      default:
        return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300';
    }
  };

  return (
    <>
      <div className="space-y-4">
        {/* Controls Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search category, slug, department..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Quick Actions & View Switcher */}
          <div className="flex items-center gap-2">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="h-9 text-xs rounded-md border border-input bg-background px-3 py-1 text-foreground shadow-xs focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center border rounded-md p-0.5 bg-muted/40">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded text-xs transition-colors ${
                  viewMode === 'table'
                    ? 'bg-background shadow-xs text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="Table View"
              >
                <TableIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded text-xs transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-background shadow-xs text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="Visual Grid View"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Department Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b text-sm">
          <button
            type="button"
            onClick={() => setParentFilter('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              parentFilter === 'all'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:bg-muted'
            }`}
          >
            All Departments ({categories.length})
          </button>
          {parentTabs.map(tab => {
            const count = categories.filter(
              c => c.parentCategory === tab,
            ).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setParentFilter(tab)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  parentFilter === tab
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:bg-muted'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>

        {/* View Content */}
        {filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed p-12 text-center">
            <Layers className="mx-auto h-10 w-10 text-muted-foreground/60 mb-3" />
            <h3 className="text-base font-semibold">No categories found</h3>
            <p className="text-muted-foreground text-sm mt-1 max-w-sm mx-auto">
              {search || parentFilter !== 'all' || statusFilter !== 'all'
                ? 'No categories matched your current filter criteria. Try resetting filters.'
                : 'No categories available in your store. Click below to add your first category.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {(search || parentFilter !== 'all' || statusFilter !== 'all') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setParentFilter('all');
                    setStatusFilter('all');
                  }}
                >
                  Reset Filters
                </Button>
              )}
              <Link
                href="/dashboard/categories/new"
                className={buttonVariants({ size: 'sm', className: 'gap-1.5' })}
              >
                <Plus className="h-4 w-4" />
                Add Category
              </Link>
            </div>
          </div>
        ) : viewMode === 'table' ? (
          /* ── Table View ── */
          <div className="rounded-lg border bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 text-center">#</TableHead>
                  <TableHead className="w-16">Image</TableHead>
                  <TableHead>Category Name</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Storefront Link</TableHead>
                  <TableHead className="w-20 text-center">Sort</TableHead>
                  <TableHead className="w-24 text-center">Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((category, index) => (
                  <TableRow key={category._id} className="hover:bg-muted/40">
                    {/* Index */}
                    <TableCell className="text-center text-xs text-muted-foreground font-mono">
                      {index + 1}
                    </TableCell>

                    {/* Image Preview */}
                    <TableCell>
                      <div className="relative h-12 w-12 rounded-md overflow-hidden bg-muted border">
                        {category.image ? (
                          <Image
                            src={category.image}
                            alt={category.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                            <Layers className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                    </TableCell>

                    {/* Category Title & Slug */}
                    <TableCell>
                      <div>
                        <span className="font-semibold text-sm text-foreground">
                          {category.name}
                        </span>
                        <p className="text-xs text-muted-foreground font-mono mt-0.5">
                          {category.slug}
                        </p>
                      </div>
                    </TableCell>

                    {/* Department Badge */}
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-[11px] font-medium ${getParentBadgeVariant(
                          category.parentCategory,
                        )}`}
                      >
                        {category.parentCategory}
                      </Badge>
                    </TableCell>

                    {/* Link */}
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
                        <span className="truncate max-w-45">
                          {category.link || `/shop/${category.slug}`}
                        </span>
                        {category.link && (
                          <Link
                            href={category.link}
                            target="_blank"
                            className="text-muted-foreground hover:text-primary transition-colors"
                            title="View on store"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </TableCell>

                    {/* Sort Order */}
                    <TableCell className="text-center font-mono text-xs">
                      {category.sortOrder ?? 0}
                    </TableCell>

                    {/* Active Status Toggle */}
                    <TableCell className="text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(category)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                          category.isActive
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                            : 'bg-muted text-muted-foreground hover:bg-muted/80 border'
                        }`}
                        title="Click to toggle status"
                      >
                        {category.isActive ? (
                          <>
                            <Check className="h-3 w-3" /> Live
                          </>
                        ) : (
                          <>
                            <X className="h-3 w-3" /> Hidden
                          </>
                        )}
                      </button>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/dashboard/categories/edit/${category._id}`}
                          className={buttonVariants({
                            variant: 'ghost',
                            size: 'icon',
                            className: 'h-8 w-8',
                          })}
                          title="Edit Category"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => setDeleteId(category._id)}
                          title="Delete Category"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          /* ── Visual Cards Grid View ── */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filtered.map(category => (
              <div
                key={category._id}
                className="group relative flex flex-col rounded-lg border bg-card overflow-hidden shadow-xs hover:shadow-md transition-shadow"
              >
                {/* Tile Image */}
                <div className="relative aspect-321/350 bg-muted overflow-hidden">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <Layers className="h-8 w-8 opacity-40" />
                    </div>
                  )}

                  {/* Top Badges */}
                  <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
                    <Badge
                      className={`text-[10px] font-medium shadow-xs ${getParentBadgeVariant(
                        category.parentCategory,
                      )}`}
                    >
                      {category.parentCategory}
                    </Badge>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-medium shadow-xs ${
                        category.isActive
                          ? 'bg-emerald-500 text-white'
                          : 'bg-muted-foreground/80 text-white'
                      }`}
                    >
                      {category.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </div>

                  {/* Bottom Storefront Label Preview */}
                  <div className="absolute bottom-3 left-2 right-2 flex justify-center">
                    <span className="bg-white/95 backdrop-blur-xs px-3 py-1 text-xs font-semibold uppercase tracking-wider text-black rounded-xs shadow-xs text-center truncate">
                      {category.name}
                    </span>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="p-2.5 flex items-center justify-between border-t bg-muted/20">
                  <span className="text-[11px] text-muted-foreground font-mono">
                    Order: {category.sortOrder}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/dashboard/categories/edit/${category._id}`}
                      className={buttonVariants({
                        variant: 'ghost',
                        size: 'icon',
                        className: 'h-7 w-7',
                      })}
                      title="Edit"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(category._id)}
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={open => {
          if (!open) setDeleteId(null);
        }}
        title="Delete Category?"
        description="Are you sure you want to delete this category? This action cannot be undone, and products assigned to this category will remain unlinked."
        confirmText="Delete"
        variant="destructive"
        loading={isDeleting}
        onConfirm={handleDelete}
      />
    </>
  );
}
