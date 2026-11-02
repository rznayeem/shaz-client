'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Pencil, Trash2, Search, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { deleteProductAction } from '@/actions/productActions';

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

export interface ProductListItem {
  _id?: string;
  id?: string;
  title: string;
  slug: string;
  image?: string;
  category: string;
  gender: string;
  price: number;
  stock?: number;
  isPublished?: boolean;
  createdAt?: string;
}

interface ProductsTableProps {
  products: ProductListItem[];
}

export function ProductsTable({ products }: ProductsTableProps) {
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filtered = products.filter(product =>
    product.title.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      const res = await deleteProductAction(deleteId);
      if (res.success) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error('Failed to delete product.');
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };

  const getStatusInfo = (product: ProductListItem) => {
    if ((product.stock ?? 0) === 0)
      return { label: 'out-of-stock', variant: 'destructive' as const };
    if (!product.isPublished)
      return { label: 'draft', variant: 'secondary' as const };
    return { label: 'active', variant: 'default' as const };
  };

  return (
    <>
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead className="w-16">Image</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center h-24">
                  <p className="text-muted-foreground text-sm">
                    {search
                      ? 'No products found matching your search.'
                      : 'No products yet. Add your first product.'}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((product, index) => (
                <TableRow key={product._id || product.id || product.slug}>
                  <TableCell className="text-muted-foreground text-xs">
                    {index + 1}
                  </TableCell>
                  <TableCell>
                    <div className="relative h-10 w-10 overflow-hidden rounded-md bg-muted">
                      {product.image && (
                        <Image
                          src={product.image}
                          alt={product.title}
                          fill
                          className="object-cover"
                          sizes="40px"
                        />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium max-w-62.5 truncate">
                    {product.title}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-xs">
                      {product.gender} - {product.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    TK. {product.price.toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {product.stock ?? 0}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={getStatusInfo(product).variant}
                      className="text-xs capitalize"
                    >
                      {getStatusInfo(product).label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/product/${product.slug}`}
                        target="_blank"
                        className={buttonVariants({
                          variant: 'ghost',
                          size: 'icon',
                        })}
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/dashboard/products/edit/${product._id || product.id}`}
                        className={buttonVariants({
                          variant: 'ghost',
                          size: 'icon',
                        })}
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteId(product._id || product.id || null)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={open => !open && setDeleteId(null)}
        title="Delete Product"
        description="Are you sure you want to delete this product? This action cannot be undone."
        onConfirm={handleDelete}
        confirmText="Delete"
        variant="destructive"
        loading={isDeleting}
      />
    </>
  );
}
