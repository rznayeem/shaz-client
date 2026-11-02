'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';

import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/card';

import { createCouponAction, updateCouponAction } from '@/actions/couponActions';

interface CouponFormProps {
  coupon?: any;
  mode: 'create' | 'edit';
}

export function CouponForm({ coupon, mode }: CouponFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const [code, setCode] = useState(coupon?.code || '');
  const [type, setType] = useState(coupon?.type || 'PERCENTAGE');
  const [value, setValue] = useState(coupon?.value || '');
  const [minOrderAmount, setMinOrderAmount] = useState(coupon?.minOrderAmount || '');
  const [maxDiscount, setMaxDiscount] = useState(coupon?.maxDiscount || '');
  const [usageLimit, setUsageLimit] = useState(coupon?.usageLimit || 0);
  const [perCustomerLimit, setPerCustomerLimit] = useState(coupon?.perCustomerLimit || 0);
  const [validFrom, setValidFrom] = useState(
    coupon?.validFrom ? new Date(coupon.validFrom).toISOString().slice(0, 16) : ''
  );
  const [validTo, setValidTo] = useState(
    coupon?.validTo ? new Date(coupon.validTo).toISOString().slice(0, 16) : ''
  );
  const [isActive, setIsActive] = useState(coupon ? coupon.isActive : true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !value || !validFrom || !validTo) {
      toast.error('Please fill all required fields.');
      return;
    }

    setIsLoading(true);
    try {
      const data = {
        code: code.toUpperCase().trim(),
        type,
        value: Number(value),
        minOrderAmount: Number(minOrderAmount) || 0,
        maxDiscount: maxDiscount ? Number(maxDiscount) : undefined,
        usageLimit: Number(usageLimit) || 0,
        perCustomerLimit: Number(perCustomerLimit) || 0,
        validFrom: new Date(validFrom).toISOString(),
        validTo: new Date(validTo).toISOString(),
        isActive,
        applicableProducts: [],
        applicableCategories: [],
      };

      let res;
      if (mode === 'create') {
        res = await createCouponAction(data);
      } else {
        res = await updateCouponAction(coupon._id, data);
      }

      if (res.success) {
        toast.success(res.message);
        router.push('/dashboard/coupons');
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error(`Failed to ${mode} coupon.`);
    } finally {
      setIsLoading(false);
    }
  };

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'SHZ';
    for (let i = 0; i < 5; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    setCode(result);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/coupons"
          className={buttonVariants({ variant: 'ghost', size: 'icon' })}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {mode === 'create' ? 'Create Coupon' : 'Edit Coupon'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {mode === 'create' ? 'Create a new discount coupon' : `Editing: ${coupon?.code}`}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column */}
        <div className="space-y-6">
          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base">Coupon Details</CardTitle>
              <CardDescription>Basic coupon configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Code */}
              <div className="space-y-2">
                <Label htmlFor="code">Coupon Code *</Label>
                <div className="flex gap-2">
                  <Input
                    id="code"
                    placeholder="e.g. SAVE20"
                    value={code}
                    onChange={e => setCode(e.target.value.toUpperCase())}
                    className="font-mono uppercase"
                    required
                  />
                  <Button type="button" variant="outline" size="sm" onClick={generateCode}>
                    Generate
                  </Button>
                </div>
              </div>

              {/* Type */}
              <div className="space-y-2">
                <Label>Discount Type *</Label>
                <Select value={type} onValueChange={(v) => { if (v) setType(v); }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PERCENTAGE">Percentage (%)</SelectItem>
                    <SelectItem value="FLAT">Flat Amount (৳)</SelectItem>
                    <SelectItem value="FREE_SHIPPING">Free Shipping</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Value */}
              <div className="space-y-2">
                <Label htmlFor="value">
                  {type === 'PERCENTAGE' ? 'Discount Percentage *' : type === 'FLAT' ? 'Discount Amount (৳) *' : 'Value'}
                </Label>
                <Input
                  id="value"
                  type="number"
                  min="0"
                  max={type === 'PERCENTAGE' ? 100 : undefined}
                  placeholder={type === 'PERCENTAGE' ? '10' : '100'}
                  value={value}
                  onChange={e => setValue(e.target.value)}
                  required={type !== 'FREE_SHIPPING'}
                  disabled={type === 'FREE_SHIPPING'}
                />
              </div>

              {/* Max Discount (for percentage) */}
              {type === 'PERCENTAGE' && (
                <div className="space-y-2">
                  <Label htmlFor="maxDiscount">Maximum Discount (৳)</Label>
                  <Input
                    id="maxDiscount"
                    type="number"
                    min="0"
                    placeholder="e.g. 500 (optional cap)"
                    value={maxDiscount}
                    onChange={e => setMaxDiscount(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Leave empty for no cap</p>
                </div>
              )}

              {/* Min Order Amount */}
              <div className="space-y-2">
                <Label htmlFor="minOrder">Minimum Order Amount (৳)</Label>
                <Input
                  id="minOrder"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={minOrderAmount}
                  onChange={e => setMinOrderAmount(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <Card className="shadow-sm border-muted/60">
            <CardHeader>
              <CardTitle className="text-base">Usage & Validity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Usage Limit */}
              <div className="space-y-2">
                <Label htmlFor="usageLimit">Total Usage Limit</Label>
                <Input
                  id="usageLimit"
                  type="number"
                  min="0"
                  placeholder="0 = Unlimited"
                  value={usageLimit}
                  onChange={e => setUsageLimit(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">0 = Unlimited uses</p>
              </div>

              {/* Per Customer Limit */}
              <div className="space-y-2">
                <Label htmlFor="perCustomerLimit">Per Customer Limit</Label>
                <Input
                  id="perCustomerLimit"
                  type="number"
                  min="0"
                  placeholder="0 = Unlimited"
                  value={perCustomerLimit}
                  onChange={e => setPerCustomerLimit(e.target.value)}
                />
              </div>

              {/* Valid From */}
              <div className="space-y-2">
                <Label htmlFor="validFrom">Valid From *</Label>
                <Input
                  id="validFrom"
                  type="datetime-local"
                  value={validFrom}
                  onChange={e => setValidFrom(e.target.value)}
                  required
                />
              </div>

              {/* Valid To */}
              <div className="space-y-2">
                <Label htmlFor="validTo">Valid Until *</Label>
                <Input
                  id="validTo"
                  type="datetime-local"
                  value={validTo}
                  onChange={e => setValidTo(e.target.value)}
                  required
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between rounded-lg border px-4 py-3">
                <div>
                  <p className="text-sm font-medium">Active</p>
                  <p className="text-xs text-muted-foreground">Enable this coupon for use</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isActive}
                  onClick={() => setIsActive(!isActive)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isActive ? 'bg-primary' : 'bg-muted'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isActive ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {mode === 'create' ? 'Create Coupon' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </form>
  );
}
