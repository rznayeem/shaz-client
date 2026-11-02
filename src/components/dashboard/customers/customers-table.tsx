'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Shield, ShieldOff, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { toggleBlockCustomerAction } from '@/actions/customerActions';

import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface CustomerItem {
  _id: string;
  phone: string;
  name?: string;
  district?: string;
  totalOrders: number;
  isBlocked: boolean;
  courierSuccessRate?: number | null;
  courierTotalParcels?: number;
  courierTotalDelivered?: number;
  createdAt: string;
}

interface CustomersTableProps {
  customers: CustomerItem[];
}

export function CustomersTable({ customers }: CustomersTableProps) {
  const [search, setSearch] = useState('');
  const [blockingPhone, setBlockingPhone] = useState<string | null>(null);

  const filtered = customers.filter(c => {
    const q = search.toLowerCase();
    return (
      c.phone.includes(q) ||
      (c.name || '').toLowerCase().includes(q) ||
      (c.district || '').toLowerCase().includes(q)
    );
  });

  const handleToggleBlock = async (phone: string, currentlyBlocked: boolean) => {
    setBlockingPhone(phone);
    try {
      const res = await toggleBlockCustomerAction(phone, !currentlyBlocked);
      if (res.success) toast.success(res.message);
      else toast.error(res.message || 'Failed');
    } catch { toast.error('Failed to toggle block status'); }
    finally { setBlockingPhone(null); }
  };

  const getRiskBadge = (customer: CustomerItem) => {
    if (customer.isBlocked) {
      return <Badge variant="destructive" className="text-[10px]">Blocked</Badge>;
    }
    if (customer.courierSuccessRate !== null && customer.courierSuccessRate !== undefined) {
      if (customer.courierSuccessRate >= 80) {
        return <Badge variant="secondary" className="text-[10px] bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Safe</Badge>;
      }
      if (customer.courierSuccessRate >= 50) {
        return <Badge variant="secondary" className="text-[10px] bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">Warning</Badge>;
      }
      return <Badge variant="destructive" className="text-[10px]">Risk</Badge>;
    }
    return <Badge variant="secondary" className="text-[10px]">New</Badge>;
  };

  return (
    <>
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by phone, name, or district..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          {filtered.length} of {customers.length} customers
        </span>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>District</TableHead>
              <TableHead className="text-center">Orders</TableHead>
              <TableHead className="text-center">Success Rate</TableHead>
              <TableHead>Risk</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center h-24">
                  <p className="text-muted-foreground text-sm">
                    {search ? 'No customers match your search.' : 'No customers yet.'}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((customer, index) => (
                <TableRow key={customer._id} className={customer.isBlocked ? 'opacity-60' : ''}>
                  <TableCell className="text-muted-foreground text-xs">{index + 1}</TableCell>
                  <TableCell className="font-medium text-sm">
                    {customer.name || 'Unknown'}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{customer.phone}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {customer.district || '—'}
                  </TableCell>
                  <TableCell className="text-center font-semibold tabular-nums text-sm">
                    {customer.totalOrders}
                  </TableCell>
                  <TableCell className="text-center tabular-nums text-sm">
                    {customer.courierSuccessRate !== null && customer.courierSuccessRate !== undefined
                      ? <span className={
                          customer.courierSuccessRate >= 80 ? 'text-green-600 dark:text-green-400' :
                          customer.courierSuccessRate >= 50 ? 'text-amber-600 dark:text-amber-400' :
                          'text-red-600 dark:text-red-400'
                        }>{customer.courierSuccessRate}%</span>
                      : <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell>{getRiskBadge(customer)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/dashboard/customers/${customer.phone}`}
                        className={buttonVariants({ variant: 'ghost', size: 'icon' })}
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleBlock(customer.phone, customer.isBlocked)}
                        disabled={blockingPhone === customer.phone}
                        className={customer.isBlocked ? 'text-green-600' : 'text-destructive'}
                        title={customer.isBlocked ? 'Unblock customer' : 'Block customer'}
                      >
                        {customer.isBlocked ? <ShieldOff className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
