'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import {
  Loader2,
  CreditCard,
  Banknote,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  MapPin,
  Phone,
  ArrowRight,
  Tag,
  Trash2,
  Plus,
  Minus,
  Check,
  Lock,
  Sparkles,
  RotateCcw,
  ChevronsUpDown,
  BookmarkCheck,
} from 'lucide-react';
import { toast } from 'sonner';

import { createOrderAction } from '@/actions/orderActions';
import {
  getMyAddressesAction,
  type SavedAddress,
} from '@/actions/addressActions';
import { useSession } from '@/lib/auth-client';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useCartStore, getCartSubtotal } from '@/store/cartStore';
import {
  BANGLADESH_DISTRICTS,
  getDistrictById,
  getThanasForDistrict,
  DELIVERY_RATES,
  calculateCartDeliveryCharge,
} from '@/data/bangladesh-geo';
import { cn } from '@/lib/utils';
import {
  getDetectedOrderSource,
  resolveOrderProductRef,
  trackBeginCheckout,
  trackAddShippingInfo,
} from '@/lib/gtm';

const checkoutSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z
    .string()
    .regex(
      /^(?:\+88|88)?(01[3-9]\d{8})$/,
      'Invalid Bangladeshi phone number (01XXXXXXXXX)',
    ),
  address: z.string().min(5, 'Please enter a complete street/house address'),
  district: z.string().min(1, 'Please select a delivery district'),
  upazila: z.string().min(1, 'Please specify your area, thana, or upazila'),
  paymentMethod: z.enum(['COD', 'BKASH', 'SSLCOMMERZ']),
  customerNotes: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutForm() {
  const router = useRouter();
  const { data: session } = useSession();
  const isLoggedIn = !!session?.user;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [isFreeShipping, setIsFreeShipping] = useState(false);

  const [districtOpen, setDistrictOpen] = useState(false);
  const [upazilaOpen, setUpazilaOpen] = useState(false);
  const [upazilas, setUpazilas] = useState<
    { id: string; name: string; bnName: string }[]
  >([]);

  // ── Saved addresses integration ──
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );
  const [addressesLoading, setAddressesLoading] = useState(false);

  const {
    items: rawCartItems,
    clearCart,
    updateQuantity,
    removeItem,
  } = useCartStore();
  const subtotal = getCartSubtotal(rawCartItems);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: '',
      phone: '',
      address: '',
      district: 'dhaka',
      upazila: '',
      paymentMethod: 'COD',
      customerNotes: '',
    },
  });

  // Load saved addresses for logged-in users
  React.useEffect(() => {
    if (!isLoggedIn) return;
    let cancelled = false;
    (async () => {
      setAddressesLoading(true);
      const result = await getMyAddressesAction();
      if (!cancelled && result.success && result.data.length > 0) {
        setSavedAddresses(result.data);
        // Auto-select default address
        const defaultAddr =
          result.data.find(a => a.isDefault) || result.data[0];
        if (defaultAddr) {
          applyAddress(defaultAddr);
        }
      }
      if (!cancelled) setAddressesLoading(false);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  const applyAddress = (addr: SavedAddress) => {
    setSelectedAddressId(addr._id);
    form.setValue('customerName', addr.recipientName);
    form.setValue('phone', addr.phone);
    form.setValue('address', addr.address);
    // Try to match district by name to the geo data ID
    const matchedDistrict = BANGLADESH_DISTRICTS.find(
      d => d.name.toLowerCase() === addr.district.toLowerCase(),
    );
    if (matchedDistrict) {
      form.setValue('district', matchedDistrict.id);
    }
    form.setValue('upazila', addr.upazila);
  };

  const selectedDistrictId = form.watch('district');
  const selectedPaymentMethod = form.watch('paymentMethod');
  const districtObj = getDistrictById(selectedDistrictId);
  const deliveryCharge = calculateCartDeliveryCharge(
    rawCartItems,
    selectedDistrictId || (districtObj ? districtObj.name : undefined),
  );

  React.useEffect(() => {
    if (districtObj) {
      const data = getThanasForDistrict(districtObj.id);
      if (data && data.length > 0) {
        setUpazilas(data.sort((a, b) => a.name.localeCompare(b.name)));
      } else {
        setUpazilas([]);
      }
    } else {
      setUpazilas([]);
    }
  }, [districtObj]);

  const effectiveDiscount = isFreeShipping ? deliveryCharge : discountAmount;
  const total = Math.max(0, subtotal + deliveryCharge - effectiveDiscount);

  // Apply Coupon Logic — calls real API
  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    setCouponLoading(true);
    try {
      const { validateCouponAction } = await import('@/actions/couponActions');
      const res = await validateCouponAction({
        code,
        orderTotal: subtotal,
      });

      const data = res.data;
      if (data?.valid) {
        if (data.isFreeShipping) {
          setDiscountAmount(deliveryCharge);
          setIsFreeShipping(true);
        } else {
          setDiscountAmount(data.discount || 0);
          setIsFreeShipping(false);
        }
        setAppliedCoupon(code);
        toast.success(data.message || 'Coupon applied!');
      } else {
        toast.error(data?.message || 'Invalid coupon code');
      }
    } catch {
      toast.error('Failed to validate coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setDiscountAmount(0);
    setAppliedCoupon(null);
    setCouponCode('');
    setIsFreeShipping(false);
    toast.info('Promo code removed');
  };

  // Empty cart view
  if (rawCartItems.length === 0) {
    return (
      <div className="py-24 flex flex-col items-center justify-center min-h-[55vh] text-center space-y-6 max-w-md mx-auto">
        <div className="w-20 h-20 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground border">
          <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground font-serif">
            Your Shopping Bag is Empty
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            You don&apos;t have any items in your bag to checkout. Explore our
            handcrafted collections to find your perfect fit!
          </p>
        </div>
        <Link
          href="/shop"
          className={cn(
            buttonVariants({ variant: 'default', size: 'lg' }),
            'rounded-full px-8 uppercase text-xs tracking-wider font-semibold shadow-sm',
          )}
        >
          Explore Collections
        </Link>
      </div>
    );
  }

  // Format cart items for backend (always resolve valid ObjectId or slug)
  const cartItems = rawCartItems.map(item => ({
    product: resolveOrderProductRef(item.productId, item.slug),
    title: item.name,
    quantity: item.quantity,
    unitPrice: item.price,
    image: item.image,
    color: item.color || 'Default',
    size: item.size || 'Default',
  }));

  const checkoutTrackedRef = React.useRef(false);
  React.useEffect(() => {
    if (checkoutTrackedRef.current || rawCartItems.length === 0) return;
    checkoutTrackedRef.current = true;
    trackBeginCheckout({
      checkoutType: 'cart_checkout',
      value: subtotal,
      coupon: appliedCoupon || undefined,
      items: rawCartItems.map(i => ({
        item_id: i.slug || i.productId,
        item_name: i.name,
        item_brand: 'SHAZ',
        item_variant: [i.color, i.size].filter(Boolean).join(' / ') || undefined,
        price: i.price,
        quantity: i.quantity,
      })),
    });
  }, [appliedCoupon, rawCartItems, subtotal]);

  async function onSubmit(data: CheckoutFormValues) {
    setIsSubmitting(true);
    try {
      // ── Pre-flight stock validation: re-check stock freshness before placing order ──
      for (const item of rawCartItems) {
        try {
          const { checkProductStockAction } = await import(
            '@/actions/productActions'
          );
          const stockCheck = await checkProductStockAction(
            item.slug,
            item.color,
            item.size,
          );
          if (stockCheck.data) {
            if (!stockCheck.data.inStock) {
              toast.error(
                `"${item.name}" (${item.color || 'Default'}/${item.size || 'Default'}) is now out of stock. Please remove it from your bag.`,
              );
              setIsSubmitting(false);
              return;
            }
            if (stockCheck.data.stock < item.quantity) {
              toast.error(
                `Only ${stockCheck.data.stock} units of "${item.name}" (${item.color || 'Default'}/${item.size || 'Default'}) are available. Please reduce quantity.`,
              );
              // Auto-clamp the quantity in the cart
              updateQuantity(
                item.productId,
                stockCheck.data.stock,
                item.color,
                item.size,
              );
              setIsSubmitting(false);
              return;
            }
          }
        } catch {
          // Non-blocking: if stock check fails, let the server handle it
        }
      }

      const selectedDistrictObj = getDistrictById(data.district);
      const resolvedDistrict = selectedDistrictObj
        ? selectedDistrictObj.name
        : data.district;

      trackAddShippingInfo({
        shippingTier: resolvedDistrict,
        shippingCost: deliveryCharge,
        value: total,
        items: rawCartItems.map(i => ({
          item_id: i.slug || i.productId,
          item_name: i.name,
          item_brand: 'SHAZ',
          item_variant: [i.color, i.size].filter(Boolean).join(' / ') || undefined,
          price: i.price,
          quantity: i.quantity,
        })),
      });

      const payload = {
        customer: {
          name: data.customerName,
          phone: data.phone,
          address: data.address,
          district: resolvedDistrict,
          upazila: data.upazila,
        },
        items: cartItems,
        coupon: appliedCoupon ? { code: appliedCoupon } : undefined,
        financials: {
          subtotal,
          deliveryCharge,
          discount: effectiveDiscount,
          total,
        },
        payment: {
          method: data.paymentMethod,
        },
        source: getDetectedOrderSource(),
        customerNotes: data.customerNotes,
      };

      const result = await createOrderAction(payload);
      if (result.success) {
        toast.success(result.message || 'Order placed successfully!');
        clearCart();
        const orderIdParam = result.data?.orderId
          ? `?orderId=${result.data.orderId}`
          : '';
        router.push(`/checkout/success${orderIdParam}`);
      } else {
        toast.error(result.message || 'Failed to place order');
      }
    } catch {
      toast.error('An unexpected error occurred while placing order.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full">
      {/* ── Breadcrumb Step Tracker ── */}
      <div className="mb-8 pb-4 border-b flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Link
            href="/shop"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Bag
          </Link>
          <span className="text-muted-foreground/40">/</span>
          <span className="font-semibold text-foreground flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
              2
            </span>
            <span>Delivery & Payment</span>
          </span>
          <span className="text-muted-foreground/40">/</span>
          <span className="text-muted-foreground">Confirmation</span>
        </div>

        <div className="flex items-center gap-1.5 text-muted-foreground text-[11px] font-medium">
          <Lock className="w-3.5 h-3.5 text-emerald-600" />
          <span>256-Bit Encrypted Secure Checkout</span>
        </div>
      </div>

      {/* ── Main Layout: Form (Left) & Order Summary (Right) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Form (7 cols) */}
        <div className="lg:col-span-7">
          <form
            id="checkout-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6"
          >
            {/* Saved Address Picker (logged-in users only) */}
            {isLoggedIn && savedAddresses.length > 0 && (
              <div className="p-4 sm:p-5 rounded-2xl border border-dashed border-primary/30 bg-primary/2 space-y-3">
                <div className="flex items-center gap-2">
                  <BookmarkCheck className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Saved Addresses
                  </span>
                  <Link
                    href="/account?tab=addresses"
                    className="ml-auto text-[11px] text-muted-foreground hover:text-foreground transition-colors underline-offset-2 hover:underline"
                  >
                    Manage
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {savedAddresses.map(addr => (
                    <button
                      key={addr._id}
                      type="button"
                      onClick={() => applyAddress(addr)}
                      className={`text-left p-3 rounded-xl border transition-all text-xs ${
                        selectedAddressId === addr._id
                          ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                          : 'border-border hover:border-primary/30 hover:bg-muted/30'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="font-semibold text-foreground">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-primary text-primary-foreground">
                            Default
                          </span>
                        )}
                        {selectedAddressId === addr._id && (
                          <Check className="w-3.5 h-3.5 text-primary ml-auto" />
                        )}
                      </div>
                      <p className="text-muted-foreground truncate">
                        {addr.recipientName} · {addr.phone}
                      </p>
                      <p className="text-muted-foreground/70 truncate mt-0.5">
                        {addr.address}, {addr.upazila}, {addr.district}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1: Customer Contact Info */}
            <div className="p-5 sm:p-6 rounded-2xl border bg-card shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b">
                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
                    1. Customer Information
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    We will send delivery tracking and verification to this
                    contact.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="customerName"
                    className="text-xs font-semibold"
                  >
                    Full Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="customerName"
                    placeholder="e.g. Tanvir Ahmed"
                    className="h-10 text-xs"
                    {...form.register('customerName')}
                  />
                  {form.formState.errors.customerName && (
                    <p className="text-[11px] text-destructive">
                      {form.formState.errors.customerName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-xs font-semibold">
                    Phone Number <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      placeholder="01XXXXXXXXX"
                      className="h-10 text-xs pl-9"
                      {...form.register('phone')}
                    />
                  </div>
                  {form.formState.errors.phone && (
                    <p className="text-[11px] text-destructive">
                      {form.formState.errors.phone.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2: Delivery Destination */}
            <div className="p-5 sm:p-6 rounded-2xl border bg-card shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b">
                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
                    2. Delivery Address
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Doorstep courier delivery across all 64 districts of
                    Bangladesh.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {/* District Dropdown */}
                <div className="space-y-1.5 flex flex-col">
                  <Label className="text-xs font-semibold">
                    District (জেলা) <span className="text-destructive">*</span>
                  </Label>
                  <Popover open={districtOpen} onOpenChange={setDistrictOpen}>
                    <PopoverTrigger
                      render={
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={districtOpen}
                          className={cn(
                            'h-10 text-xs justify-between hover:bg-white hover:text-charcoal transition-all',
                            !selectedDistrictId && 'text-muted-foreground',
                          )}
                        />
                      }
                    >
                      {districtObj ? (
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold">
                            {districtObj.name}{' '}
                            <span className="text-muted-foreground font-normal">
                              ({districtObj.bnName})
                            </span>
                          </span>
                        </div>
                      ) : (
                        'জেলা নির্বাচন করুন'
                      )}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </PopoverTrigger>
                    <PopoverContent className="w-75 p-0 rounded-xl overflow-hidden border-border z-100">
                      <Command>
                        <CommandInput
                          placeholder="জেলা খুঁজুন..."
                          className="h-10 text-xs"
                        />
                        <CommandList>
                          <CommandEmpty className="py-6 text-center text-xs text-muted-foreground">
                            পাওয়া যায়নি।
                          </CommandEmpty>
                          <CommandGroup>
                            {BANGLADESH_DISTRICTS.map(d => (
                              <CommandItem
                                key={d.id}
                                value={`${d.name} ${d.bnName}`}
                                onSelect={() => {
                                  form.setValue('district', d.id, {
                                    shouldValidate: true,
                                  });
                                  form.setValue('upazila', '', {
                                    shouldValidate: true,
                                  });
                                  setDistrictOpen(false);
                                }}
                                className="cursor-pointer text-xs py-2 flex items-center justify-between"
                              >
                                <div className="flex items-center">
                                  <Check
                                    className={cn(
                                      'mr-2 h-4 w-4 shrink-0',
                                      selectedDistrictId === d.id
                                        ? 'opacity-100 text-primary'
                                        : 'opacity-0',
                                    )}
                                  />
                                  <span className="font-bold text-sm">
                                    {d.bnName}{' '}
                                    <span className="font-normal text-muted-foreground text-xs ml-1">
                                      ({d.name})
                                    </span>
                                  </span>
                                </div>
                                <span className="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                                  ৳{d.deliveryCharge}
                                </span>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  {form.formState.errors.district && (
                    <p className="text-[11px] text-destructive">
                      {form.formState.errors.district.message}
                    </p>
                  )}
                  {districtObj && (
                    <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>
                        Delivery Fee:{' '}
                        <strong>৳{deliveryCharge}</strong> (
                        {districtObj.zone === 'inside_dhaka'
                          ? 'Inside Dhaka'
                          : districtObj.zone === 'sub_dhaka'
                            ? 'Dhaka Sub-area'
                            : 'Outside Dhaka'}
                        )
                      </span>
                    </p>
                  )}
                </div>

                {/* Thana / Upazila */}
                <div className="space-y-1.5 flex flex-col">
                  <Label htmlFor="upazila" className="text-xs font-semibold">
                    Thana / Upazila / Area{' '}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Popover open={upazilaOpen} onOpenChange={setUpazilaOpen}>
                    <PopoverTrigger
                      render={
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={upazilaOpen}
                          disabled={!selectedDistrictId}
                          className={cn(
                            'h-10 text-xs justify-between hover:bg-white hover:text-charcoal transition-all',
                            !form.watch('upazila') && 'text-muted-foreground',
                          )}
                        />
                      }
                    >
                      {form.watch('upazila') ? (
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold">
                            {upazilas.find(
                              u => u.name === form.watch('upazila'),
                            )?.bnName || form.watch('upazila')}{' '}
                            <span className="text-muted-foreground font-normal">
                              ({form.watch('upazila')})
                            </span>
                          </span>
                        </div>
                      ) : (
                        'উপজেলা নির্বাচন করুন'
                      )}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </PopoverTrigger>
                    <PopoverContent className="w-75 p-0 rounded-xl overflow-hidden border-border z-100">
                      <Command>
                        <CommandInput
                          placeholder="উপজেলা খুঁজুন..."
                          className="h-10 text-xs"
                        />
                        <CommandList>
                          <CommandEmpty className="py-6 text-center text-xs text-muted-foreground">
                            পাওয়া যায়নি।
                          </CommandEmpty>
                          <CommandGroup>
                            {upazilas.map(u => (
                              <CommandItem
                                key={u.id}
                                value={`${u.name} ${u.bnName}`}
                                onSelect={() => {
                                  form.setValue('upazila', u.name, {
                                    shouldValidate: true,
                                  });
                                  setUpazilaOpen(false);
                                }}
                                className="cursor-pointer text-xs py-2 flex items-center"
                              >
                                <Check
                                  className={cn(
                                    'mr-2 h-4 w-4 shrink-0',
                                    form.watch('upazila') === u.name
                                      ? 'opacity-100 text-primary'
                                      : 'opacity-0',
                                  )}
                                />
                                <span className="font-bold text-sm">
                                  {u.bnName}{' '}
                                  <span className="font-normal text-muted-foreground text-xs ml-1">
                                    ({u.name})
                                  </span>
                                </span>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  {form.formState.errors.upazila && (
                    <p className="text-[11px] text-destructive">
                      {form.formState.errors.upazila.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Street Address */}
              <div className="space-y-1.5">
                <Label htmlFor="address" className="text-xs font-semibold">
                  Detailed Address <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="address"
                  placeholder="House #, Road #, Sector/Area, Landmark..."
                  className="text-xs resize-none h-20"
                  {...form.register('address')}
                />
                {form.formState.errors.address && (
                  <p className="text-[11px] text-destructive">
                    {form.formState.errors.address.message}
                  </p>
                )}
              </div>

              {/* Order Notes */}
              <div className="space-y-1.5 pt-1">
                <Label
                  htmlFor="customerNotes"
                  className="text-xs text-muted-foreground"
                >
                  Delivery Instructions (Optional)
                </Label>
                <Input
                  id="customerNotes"
                  placeholder="e.g. Please deliver after 3 PM or call before arriving"
                  className="h-9 text-xs"
                  {...form.register('customerNotes')}
                />
              </div>
            </div>

            {/* Step 3: Payment Method Selection */}
            <div className="p-5 sm:p-6 rounded-2xl border bg-card shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b">
                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
                    3. Payment Method
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Select your preferred payment option.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {/* Cash on Delivery Card */}
                <label
                  onClick={() => form.setValue('paymentMethod', 'COD')}
                  className={cn(
                    'relative p-4 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition-all',
                    selectedPaymentMethod === 'COD'
                      ? 'border-foreground bg-muted/40 shadow-xs'
                      : 'border-border/60 hover:border-border hover:bg-muted/10',
                  )}
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Banknote className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-foreground">
                        Cash on Delivery
                      </span>
                      <Badge
                        variant="secondary"
                        className="text-[9px] px-1.5 py-0 bg-emerald-500/10 text-emerald-600 border-none font-semibold"
                      >
                        Popular
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-normal">
                      Pay with cash upon delivery across all 64 districts.
                    </p>
                  </div>
                  {selectedPaymentMethod === 'COD' && (
                    <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-foreground text-background flex items-center justify-center text-[10px]">
                      <Check className="w-2.5 h-2.5" />
                    </div>
                  )}
                </label>

                {/* Online Card / Mobile Banking */}
                <div className="relative p-4 rounded-xl border-2 border-border/40 bg-muted/20 flex items-start gap-3 opacity-75 cursor-not-allowed">
                  <div className="w-8 h-8 rounded-lg bg-muted text-muted-foreground flex items-center justify-center shrink-0 mt-0.5">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-foreground block">
                        Online Payment
                      </span>
                      <span className="px-1.5 py-0.5 text-[9px] font-semibold uppercase bg-amber-100 text-amber-800 rounded-full">
                        Coming Soon
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-normal">
                      bKash, Nagad & Cards gateway coming soon. Please use Cash
                      on Delivery.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Right Column: Sticky Order Summary (5 cols) */}
        <div className="lg:col-span-5">
          <div className="sticky top-36 rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b">
              <h3 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-primary" />
                <span>Order Summary</span>
              </h3>
              <Badge variant="outline" className="text-xs font-semibold">
                {rawCartItems.length}{' '}
                {rawCartItems.length === 1 ? 'item' : 'items'}
              </Badge>
            </div>

            {/* Items List */}
            <div className="max-h-72 overflow-y-auto divide-y pr-1">
              {rawCartItems.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.color}-${item.size}-${idx}`}
                  className="py-3 first:pt-0 last:pb-0 flex items-center gap-3"
                >
                  {/* Thumbnail */}
                  <div className="w-12 h-14 rounded-md bg-muted border overflow-hidden shrink-0 relative">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[9px] text-muted-foreground">
                        Item
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {item.name}
                    </p>
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      {item.size && item.size !== 'Default' && (
                        <span>Size: {item.size}</span>
                      )}
                      {item.color && item.color !== 'Default' && (
                        <span>• Color: {item.color}</span>
                      )}
                    </div>

                    {/* Quantity Stepper */}
                    <div className="flex items-center gap-2 pt-1">
                      <div className="flex items-center border rounded-md h-6 bg-muted/20">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.quantity - 1,
                              item.color,
                              item.size,
                            )
                          }
                          className="w-5 h-full flex items-center justify-center text-muted-foreground hover:text-foreground text-[10px] cursor-pointer"
                          title="Decrease"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="w-5 text-center text-[11px] font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.quantity + 1,
                              item.color,
                              item.size,
                            )
                          }
                          className="w-5 h-full flex items-center justify-center text-muted-foreground hover:text-foreground text-[10px] cursor-pointer"
                          title="Increase"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeItem(item.productId, item.color, item.size)
                        }
                        className="text-muted-foreground hover:text-destructive p-0.5 transition-colors cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-foreground">
                      Tk {item.price * item.quantity}
                    </p>
                    {item.quantity > 1 && (
                      <p className="text-[10px] text-muted-foreground">
                        Tk {item.price} each
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Promo Code Input */}
            <div className="pt-2 border-t">
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {isFreeShipping
                        ? `Free Shipping Voucher (${appliedCoupon}) applied`
                        : `Coupon ${appliedCoupon} applied (-Tk ${discountAmount})`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-muted-foreground hover:text-destructive text-[11px] font-medium underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      placeholder="Promo code (e.g. SHAZ10)"
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value)}
                      disabled={couponLoading}
                      className="h-8 text-xs pl-8 uppercase"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="outline"
                    size="sm"
                    disabled={couponLoading || !couponCode.trim()}
                    className="h-8 text-xs font-semibold px-3 cursor-pointer"
                  >
                    {couponLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      'Apply'
                    )}
                  </Button>
                </form>
              )}
            </div>

            {/* Financials Breakdown */}
            <div className="pt-2 border-t space-y-2 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-foreground font-semibold">
                  Tk {subtotal}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>
                  Delivery Charge{' '}
                  <span className="text-[10px] text-muted-foreground/80">
                    ({districtObj?.name || 'Dhaka'})
                  </span>
                </span>
                <span className="text-foreground font-semibold">
                  {isFreeShipping ? (
                    <span className="text-emerald-600 font-bold uppercase text-[11px]">
                      Free
                    </span>
                  ) : (
                    `Tk ${deliveryCharge}`
                  )}
                </span>
              </div>
              {effectiveDiscount > 0 && !isFreeShipping && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discount</span>
                  <span>- Tk {effectiveDiscount}</span>
                </div>
              )}
              <Separator className="my-2" />
              <div className="flex justify-between text-sm font-bold text-foreground">
                <span>Total Amount</span>
                <span className="text-lg font-extrabold text-primary">
                  Tk {total}
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              form="checkout-form"
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full h-12 text-xs uppercase tracking-wider font-semibold shadow-md transition-all active:scale-[0.98] cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing Order...
                </>
              ) : (
                <>
                  <span>Confirm Order &bull; Tk {total}</span>
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>

            {/* Terms and Policy agreement notice */}
            <p className="text-[11px] text-center text-muted-foreground leading-relaxed">
              By confirming your order, you agree to SHAZ&apos;s{' '}
              <Link
                href="/shipping-policy"
                target="_blank"
                className="underline hover:text-foreground transition-colors font-medium"
              >
                Shipping
              </Link>
              ,{' '}
              <Link
                href="/refund-policy"
                target="_blank"
                className="underline hover:text-foreground transition-colors font-medium"
              >
                Refund
              </Link>
              , and{' '}
              <Link
                href="/privacy-policy"
                target="_blank"
                className="underline hover:text-foreground transition-colors font-medium"
              >
                Privacy
              </Link>{' '}
              policies.
            </p>

            {/* Assurance Signals */}
            <div className="pt-2 border-t grid grid-cols-2 gap-2 text-[10px] text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>Verified Quality</span>
              </div>
              <Link
                href="/shipping-policy"
                target="_blank"
                className="flex items-center gap-1.5 hover:text-foreground transition-colors"
                title="View SHAZ Shipping & Delivery Policy"
              >
                <Truck className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="underline decoration-dotted underline-offset-2">Fast Courier Dispatch</span>
              </Link>
              <Link
                href="/refund-policy"
                target="_blank"
                className="flex items-center gap-1.5 hover:text-foreground transition-colors"
                title="View SHAZ 7-Day Exchange & Refund Policy"
              >
                <RotateCcw className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="underline decoration-dotted underline-offset-2">7-Day Exchange</span>
              </Link>
              <div className="flex items-center gap-1.5">
                <Banknote className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>Cash on Delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
