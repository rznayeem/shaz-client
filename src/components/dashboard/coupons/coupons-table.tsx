'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Pencil, Trash2, Search, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { deleteCouponAction } from '@/actions/couponActions';

import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/dashboard/confirm-dialog';

interface CouponItem {
  _id: string;
  code: string;
  type: 'PERCENTAGE' | 'FLAT' | 'FREE_SHIPPING';
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  usageLimit: number;
  usedCount: number;
  validFrom: string;
  validTo: string;
  isActive: boolean;
}

interface CouponsTableProps {
  coupons: CouponItem[];
}

export function CouponsTable({ coupons }: CouponsTableProps) {
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const filtered = coupons.filter(c =>
    c.code.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      const res = await deleteCouponAction(deleteId);
      if (res.success) toast.success(res.message);
      else toast.error(res.message);
    } catch { toast.error('Failed to delete coupon.'); }
    finally { setIsDeleting(false); setDeleteId(null); }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Copied: ${code}`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getStatus = (coupon: CouponItem) => {
    const now = new Date();
    if (!coupon.isActive) return { label: 'Inactive', variant: 'secondary' as const };
    if (new Date(coupon.validTo) < now) return { label: 'Expired', variant: 'destructive' as const };
    if (new Date(coupon.validFrom) > now) return { label: 'Scheduled', variant: 'secondary' as const };
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit)
      return { label: 'Exhausted', variant: 'destructive' as const };
    return { label: 'Active', variant: 'default' as const };
  };

  const formatType = (coupon: CouponItem) => {
    if (coupon.type === 'PERCENTAGE') return `${coupon.value}% off`;
    if (coupon.type === 'FLAT') return `৳${coupon.value} off`;
    return 'Free Shipping';
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });

  return (
    <>
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search coupons..."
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
              <TableHead>Code</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Min. Order</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Valid Period</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center h-24">
                  <p className="text-muted-foreground text-sm">
                    {search ? 'No coupons match your search.' : 'No coupons yet. Create your first coupon.'}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((coupon, index) => {
                const status = getStatus(coupon);
                return (
                  <TableRow key={coupon._id}>
                    <TableCell className="text-muted-foreground text-xs">{index + 1}</TableCell>
                    <TableCell>
                      <button
                        onClick={() => copyCode(coupon.code)}
                        className="flex items-center gap-1.5 font-mono font-semibold text-sm hover:text-primary transition-colors"
                      >
                        {coupon.code}
                        {copiedCode === coupon.code ? (
                          <Check className="h-3 w-3 text-green-500" />
                        ) : (
                          <Copy className="h-3 w-3 text-muted-foreground" />
                        )}
                      </button>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <span className="font-medium">{formatType(coupon)}</span>
                        {coupon.type === 'PERCENTAGE' && coupon.maxDiscount && (
                          <span className="text-xs text-muted-foreground ml-1">(max ৳{coupon.maxDiscount})</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground tabular-nums">
                      {coupon.minOrderAmount > 0 ? `৳${coupon.minOrderAmount.toLocaleString('en-IN')}` : '—'}
                    </TableCell>
                    <TableCell className="text-sm tabular-nums">
                      <span className="font-medium">{coupon.usedCount}</span>
                      <span className="text-muted-foreground">/{coupon.usageLimit || '∞'}</span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(coupon.validFrom)} — {formatDate(coupon.validTo)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant} className="text-xs">{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/dashboard/coupons/edit/${coupon._id}`}
                          className={buttonVariants({ variant: 'ghost', size: 'icon' })}
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteId(coupon._id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={open => !open && setDeleteId(null)}
        title="Delete Coupon"
        description="Are you sure you want to delete this coupon? This action cannot be undone."
        onConfirm={handleDelete}
        confirmText="Delete"
        variant="destructive"
        loading={isDeleting}
      />
    </>
  );
}
