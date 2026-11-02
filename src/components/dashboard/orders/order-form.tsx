'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  User,
  Phone,
  Plus,
  Trash2,
  Package,
  ShoppingBag,
  CreditCard,
  Truck,
  ArrowLeft,
  Loader2,
  Tag,
  Save,
  Globe,
  Banknote,
  Check,
  Building2,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react';
import Link from 'next/link';
import type { Product, ProductDeliveryRates } from '@/types/product';

import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  createOrderAction,
  updateOrderAction,
  getCustomerFraudCheckAction,
} from '@/actions/orderActions';
import {
  BANGLADESH_DISTRICTS,
  getDeliveryChargeByDistrict,
  calculateCartDeliveryCharge,
} from '@/data/bangladesh-geo';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  OrderSourceBadge,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  ORDER_SOURCES,
  OrderStatus,
  PaymentStatus,
  OrderSource,
  getOrderStatusMeta,
  getPaymentStatusMeta,
  getOrderSourceMeta,
} from './order-status-badge';

export interface ProductItem {
  _id?: string;
  id?: string;
  slug?: string;
  title: string;
  price: number;
  image?: string;
  colors?: Array<{ name: string; hex: string }>;
  sizes?: string[];
  stock?: number;
  variants?: Array<{
    color: string;
    size: string;
    stock: number;
    sku?: string;
  }>;
  deliveryRates?: ProductDeliveryRates | null;
}

export interface OrderItemRow {
  productId?: string;
  title: string;
  unitPrice: number;
  quantity: number;
  color?: string;
  size?: string;
  image?: string;
  maxStock?: number;
  deliveryRates?: ProductDeliveryRates | null;
}

export interface OrderFormProps {
  order?: any;
  products: (Product | ProductItem)[];
  mode?: 'create' | 'edit';
}

export function OrderForm({
  order,
  products,
  mode = 'create',
}: OrderFormProps) {
  const router = useRouter();
  const isEdit = mode === 'edit';
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Customer state
  const [name, setName] = useState(order?.customer?.name || '');
  const [phone, setPhone] = useState(order?.customer?.phone || '');
  const [address, setAddress] = useState(order?.customer?.address || '');
  const [district, setDistrict] = useState(
    order?.customer?.district || 'Dhaka',
  );
  const [upazila, setUpazila] = useState(order?.customer?.upazila || '');
  const [customerNotes, setCustomerNotes] = useState(
    order?.customerNotes || '',
  );
  const [internalNotes, setInternalNotes] = useState(
    order?.internalNotes || '',
  );

  // Live customer fraud/reputation check
  const [customerRisk, setCustomerRisk] = useState<any | null>(null);

  useEffect(() => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 11) {
      setCustomerRisk(null);
      return;
    }
    let isMounted = true;
    const timer = setTimeout(() => {
      getCustomerFraudCheckAction(cleanPhone)
        .then(res => {
          if (isMounted && res.success && res.data) {
            setCustomerRisk(res.data);
          }
        })
        .catch(() => {});
    }, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [phone]);

  // Items in Order
  const [orderItems, setOrderItems] = useState<OrderItemRow[]>(() => {
    if (order?.items && Array.isArray(order.items)) {
      return order.items.map((it: any) => ({
        productId:
          typeof it.product === 'object' && it.product?._id
            ? it.product._id
            : typeof it.product === 'string'
              ? it.product
              : undefined,
        title: it.title,
        unitPrice: it.unitPrice,
        quantity: it.quantity,
        color: it.color,
        size: it.size,
        image:
          it.image ||
          (typeof it.product === 'object' && it.product?.images?.[0]
            ? it.product.images[0]
            : undefined),
        deliveryRates:
          typeof it.product === 'object' && it.product?.deliveryRates
            ? it.product.deliveryRates
            : undefined,
      }));
    }
    return [];
  });

  // Selected item builder state
  const [isCustomMode, setIsCustomMode] = useState<boolean>(
    products.length === 0,
  );
  const [customTitle, setCustomTitle] = useState<string>('');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [itemQuantity, setItemQuantity] = useState<number>(1);
  const [customPrice, setCustomPrice] = useState<number | ''>('');

  // Financials & Payment state
  const [deliveryCharge, setDeliveryCharge] = useState<number>(
    typeof order?.financials?.deliveryCharge === 'number'
      ? order.financials.deliveryCharge
      : 80,
  );
  const [discount, setDiscount] = useState<number>(
    typeof order?.financials?.discount === 'number'
      ? order.financials.discount
      : 0,
  );
  const [orderStatus, setOrderStatus] = useState<
    | 'PENDING'
    | 'CONFIRMED'
    | 'PROCESSING'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'RETURNED'
    | 'CANCELLED'
  >(order?.status || 'CONFIRMED');

  const [orderSource, setOrderSource] = useState<
    'MANUAL' | 'PHONE' | 'FACEBOOK' | 'WHATSAPP' | 'WEB'
  >(order?.source || 'PHONE');

  const [paymentMethod, setPaymentMethod] = useState<
    'COD' | 'BKASH' | 'NAGAD' | 'SSLCOMMERZ' | 'BANK_TRANSFER'
  >(order?.payment?.method || 'COD');

  const [paymentStatus, setPaymentStatus] = useState<
    'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED'
  >(order?.payment?.status || 'UNPAID');

  const [transactionId, setTransactionId] = useState(
    order?.payment?.transactionId || '',
  );
  const [partialAmount, setPartialAmount] = useState<number | ''>(
    typeof order?.payment?.partialAmount === 'number'
      ? order.payment.partialAmount
      : '',
  );

  // Courier state
  const [courierProvider, setCourierProvider] = useState<
    'STEADFAST' | 'PATHAO' | 'REDX' | 'MANUAL'
  >(order?.courier?.provider || 'MANUAL');
  const [trackingCode, setTrackingCode] = useState(
    order?.courier?.trackingCode || '',
  );
  const [consignmentId, setConsignmentId] = useState(
    order?.courier?.consignmentId || '',
  );

  // Active catalog product if selected
  const activeProduct = products.find(
    p => (p._id || p.id || p.slug) === selectedProductId,
  );

  const handleProductSelect = (pId: string) => {
    setSelectedProductId(pId);
    const prod = products.find(p => (p._id || p.id || p.slug) === pId);
    if (prod) {
      setCustomPrice(prod.price);
      setSelectedColor(
        (prod as any).colors && (prod as any).colors.length > 0
          ? (prod as any).colors[0].name
          : '',
      );
      setSelectedSize(
        (prod as any).sizes && (prod as any).sizes.length > 0
          ? (prod as any).sizes[0]
          : '',
      );
      setItemQuantity(1);
    }
  };

  const handleAddItem = () => {
    if (isCustomMode || products.length === 0) {
      if (!customTitle.trim()) {
        toast.error('Please enter a product title');
        return;
      }
      const price =
        typeof customPrice === 'number' && customPrice >= 0 ? customPrice : 0;
      if (price <= 0) {
        toast.error('Please enter a valid unit price');
        return;
      }
      const qty = Math.max(1, itemQuantity);

      const newItems = [
        ...orderItems,
        {
          title: customTitle.trim(),
          unitPrice: price,
          quantity: qty,
          color: selectedColor.trim() || undefined,
          size: selectedSize.trim() || undefined,
        },
      ];
      setOrderItems(newItems);
      if (!isEdit) {
        setDeliveryCharge(calculateCartDeliveryCharge(newItems, district));
      }

      toast.success(`Added "${customTitle.trim()}" to order`);
      setCustomTitle('');
      setCustomPrice('');
      setSelectedColor('');
      setSelectedSize('');
      setItemQuantity(1);
      return;
    }

    if (!activeProduct) {
      toast.error('Please select a product from the list');
      return;
    }

    const finalPrice =
      typeof customPrice === 'number' && customPrice >= 0
        ? customPrice
        : activeProduct.price;
    const qty = Math.max(1, itemQuantity);

    const activeId =
      activeProduct._id || activeProduct.id || activeProduct.slug || '';

    // Calculate variant-specific stock if variants exist
    let computedItemStock = activeProduct.stock;
    const activeVariants = activeProduct.variants;
    if (activeVariants && Array.isArray(activeVariants) && activeVariants.length > 0) {
      const match = activeVariants.find(
        v =>
          v.color.trim().toLowerCase() === (selectedColor || '').trim().toLowerCase() &&
          v.size.trim().toLowerCase() === (selectedSize || '').trim().toLowerCase(),
      );
      if (match) {
        computedItemStock = match.stock;
      } else if (selectedColor && selectedSize) {
        computedItemStock = 0;
      }
    }

    if (typeof computedItemStock === 'number' && computedItemStock <= 0) {
      toast.warning(
        `Note: "${activeProduct.title}" (${selectedColor || 'Standard'} / ${selectedSize || 'Standard'}) is marked 0 in stock.`,
      );
    }

    const existingIndex = orderItems.findIndex(
      item =>
        item.productId === activeId &&
        item.color === (selectedColor || undefined) &&
        item.size === (selectedSize || undefined),
    );

    let newItems: OrderItemRow[];
    if (existingIndex > -1) {
      newItems = [...orderItems];
      newItems[existingIndex].quantity += qty;
    } else {
      newItems = [
        ...orderItems,
        {
          productId: activeId,
          title: activeProduct.title,
          unitPrice: finalPrice,
          quantity: qty,
          color: selectedColor || undefined,
          size: selectedSize || undefined,
          image: activeProduct.image,
          maxStock: computedItemStock,
          deliveryRates: activeProduct.deliveryRates,
        },
      ];
    }
    setOrderItems(newItems);
    if (!isEdit) {
      setDeliveryCharge(calculateCartDeliveryCharge(newItems, district));
    }

    toast.success(`Added "${activeProduct.title}" to order`);
    setSelectedProductId('');
    setCustomPrice('');
    setSelectedColor('');
    setSelectedSize('');
    setItemQuantity(1);
  };

  const handleRemoveItem = (index: number) => {
    const updated = orderItems.filter((_, i) => i !== index);
    setOrderItems(updated);
    if (!isEdit) {
      setDeliveryCharge(calculateCartDeliveryCharge(updated, district));
    }
  };

  const handleUpdateItemQty = (index: number, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveItem(index);
      return;
    }
    const updated = [...orderItems];
    updated[index].quantity = newQty;
    setOrderItems(updated);
  };

  const handleDistrictChange = (distName: string) => {
    setDistrict(distName);
    const charge = calculateCartDeliveryCharge(orderItems, distName);
    setDeliveryCharge(charge);
  };

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const total = Math.max(0, subtotal + deliveryCharge - (discount || 0));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Customer name is required');
      return;
    }
    if (!phone.trim()) {
      toast.error('Customer phone number is required');
      return;
    }
    if (!address.trim()) {
      toast.error('Delivery address is required');
      return;
    }
    if (orderItems.length === 0) {
      toast.error('Please add at least one item to the order');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: any = {
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          district: district.trim(),
          upazila: upazila.trim() || undefined,
        },
        items: orderItems.map(item => ({
          product: item.productId || undefined,
          title: item.title,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          color: item.color,
          size: item.size,
          image: item.image,
        })),
        financials: {
          subtotal,
          deliveryCharge,
          discount: discount || 0,
          total,
        },
        status: orderStatus,
        payment: {
          method: paymentMethod,
          status: paymentStatus,
          transactionId: transactionId.trim() || undefined,
          partialAmount:
            typeof partialAmount === 'number' ? partialAmount : undefined,
        },
        courier: {
          provider: courierProvider,
          trackingCode: trackingCode.trim() || undefined,
          consignmentId: consignmentId.trim() || undefined,
          isBooked: !!consignmentId.trim(),
        },
        source: orderSource,
        internalNotes: internalNotes.trim() || undefined,
        customerNotes: customerNotes.trim() || undefined,
      };

      if (isEdit && order?._id) {
        const result = await updateOrderAction(order._id, payload);
        if (result.success) {
          toast.success(result.message || 'Order updated successfully!');
          router.push(`/dashboard/orders/${order._id}`);
        } else {
          toast.error(result.message || 'Failed to update order');
        }
      } else {
        const result = await createOrderAction(payload);
        if (result.success) {
          toast.success(result.message || 'Order created successfully!');
          if (result.data?._id) {
            router.push(`/dashboard/orders/${result.data._id}`);
          } else {
            router.push('/dashboard/orders');
          }
        } else {
          toast.error(result.message || 'Failed to create order');
        }
      }
    } catch {
      toast.error('An unexpected error occurred while saving order');
    } finally {
      setIsSubmitting(false);
    }
  };

  const cancelHref =
    isEdit && order?._id
      ? `/dashboard/orders/${order._id}`
      : '/dashboard/orders';

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href={cancelHref}
            className={buttonVariants({ variant: 'outline', size: 'icon' })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight">
                {isEdit
                  ? `Edit Order #${order?.orderNumber || order?.orderId || order?._id}`
                  : 'Create New Order'}
              </h1>
              {isEdit && (
                <OrderStatusBadge
                  status={orderStatus}
                  size="sm"
                  showIcon
                  showDot
                />
              )}
            </div>
            <p className="text-muted-foreground text-sm">
              {isEdit
                ? 'Update customer details, items, courier tracking, and payment information.'
                : 'Place a manual order for phone, Facebook, WhatsApp, or walk-in customers.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={cancelHref}
            className={buttonVariants({ variant: 'ghost' })}
          >
            Cancel
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEdit ? 'Saving Changes...' : 'Creating Order...'}
              </>
            ) : isEdit ? (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            ) : (
              'Save & Create Order'
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Customer Info & Order Items */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Details Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                Customer Information
              </CardTitle>
              <CardDescription>
                Enter the customer contact and shipping details.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="custName">
                    Customer Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="custName"
                    placeholder="e.g. Tanvir Ahmed"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="custPhone">
                    Phone Number <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="custPhone"
                      placeholder="01XXXXXXXXX"
                      className="pl-9"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      required
                    />
                  </div>
                  {customerRisk && (
                    <div
                      className={cn(
                        'mt-1.5 flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md border',
                        customerRisk.fraudStatus === 'RISK'
                          ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/60'
                          : customerRisk.fraudStatus === 'WARNING'
                            ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/60',
                      )}
                    >
                      {customerRisk.fraudStatus === 'RISK' ? (
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      ) : customerRisk.fraudStatus === 'WARNING' ? (
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span className="font-semibold">
                        {customerRisk.fraudStatus === 'RISK'
                          ? 'High Return Risk'
                          : customerRisk.fraudStatus === 'WARNING'
                            ? 'Caution'
                            : customerRisk.storeStats?.isNew
                              ? 'New Customer'
                              : 'Verified Customer'}
                        :
                      </span>
                      <span className="truncate">
                        {customerRisk.storeStats?.isNew
                          ? 'First Order on this phone number'
                          : `${customerRisk.storeStats?.totalOrders || 0} past orders (${customerRisk.storeStats?.delivered || 0} delivered, ${customerRisk.storeStats?.returned || 0} returned)`}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="custAddress">
                  Delivery Address <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="custAddress"
                  placeholder="House #, Road #, Sector / Area details..."
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="resize-none h-20"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="custDistrict">District / City (জেলা)</Label>
                  <Select
                    value={district}
                    onValueChange={val => {
                      if (val) handleDistrictChange(val);
                    }}
                  >
                    <SelectTrigger id="custDistrict">
                      <SelectValue placeholder="Select District" />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      {BANGLADESH_DISTRICTS.map(d => (
                        <SelectItem key={d.id} value={d.name}>
                          <div className="flex items-center justify-between w-full gap-4">
                            <span>
                              {d.name}{' '}
                              <span className="text-muted-foreground">
                                ({d.bnName})
                              </span>
                            </span>
                            <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                              Tk {d.deliveryCharge}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="custUpazila">Thana / Upazila / Area</Label>
                  <Input
                    id="custUpazila"
                    placeholder="e.g. Mirpur, Uttara, Kotwali..."
                    value={upazila}
                    onChange={e => setUpazila(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <Label htmlFor="custNotes">
                  Customer Order Notes (Optional)
                </Label>
                <Input
                  id="custNotes"
                  placeholder="Any customer preferences or requests..."
                  value={customerNotes}
                  onChange={e => setCustomerNotes(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Order Items Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-primary" />
                  Order Products
                </CardTitle>
                <CardDescription>
                  Select products, variants, and quantities for this order.
                </CardDescription>
              </div>
              <Badge variant="secondary">
                {orderItems.length} {orderItems.length === 1 ? 'item' : 'items'}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Add Item Builder Sub-section */}
              <div className="p-4 rounded-lg border bg-muted/30 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">
                    Add Item to Order
                  </h4>
                  {products.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-xs h-7 text-primary hover:text-primary"
                      onClick={() => setIsCustomMode(!isCustomMode)}
                    >
                      {isCustomMode
                        ? '← Choose Catalog Product'
                        : '+ Enter Custom Product'}
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  {/* Product Field (Catalog Select vs Custom Title) */}
                  <div className="md:col-span-6 space-y-1">
                    <Label className="text-xs">
                      Product {isCustomMode ? 'Title *' : ''}
                    </Label>
                    {!isCustomMode && products.length > 0 ? (
                      <Select
                        value={selectedProductId}
                        onValueChange={val => {
                          if (val) handleProductSelect(val);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a product..." />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map(p => {
                            const pId = p._id || p.id || p.slug || '';
                            return (
                              <SelectItem key={pId} value={pId}>
                                {p.title} (Tk {p.price}
                                {p.stock !== undefined
                                  ? ` - Stock: ${p.stock}`
                                  : ''}
                                )
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        placeholder="e.g. Original Silk Saree / Oxford Shirt"
                        value={customTitle}
                        onChange={e => setCustomTitle(e.target.value)}
                      />
                    )}
                  </div>

                  {/* Color Variant */}
                  <div className="md:col-span-3 space-y-1">
                    <Label className="text-xs">Color</Label>
                    {!isCustomMode &&
                    (activeProduct as any)?.colors &&
                    (activeProduct as any).colors.length > 0 ? (
                      <Select
                        value={selectedColor}
                        onValueChange={val => setSelectedColor(val || '')}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Color" />
                        </SelectTrigger>
                        <SelectContent>
                          {(activeProduct as any).colors.map((c: any) => (
                            <SelectItem key={c.name} value={c.name}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        placeholder="e.g. Black, Blue"
                        value={selectedColor}
                        onChange={e => setSelectedColor(e.target.value)}
                      />
                    )}
                  </div>

                  {/* Size Variant */}
                  <div className="md:col-span-3 space-y-1">
                    <Label className="text-xs">Size</Label>
                    {!isCustomMode &&
                    (activeProduct as any)?.sizes &&
                    (activeProduct as any).sizes.length > 0 ? (
                      <Select
                        value={selectedSize}
                        onValueChange={val => setSelectedSize(val || '')}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Size" />
                        </SelectTrigger>
                        <SelectContent>
                          {(activeProduct as any).sizes.map((s: string) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        placeholder="e.g. M, L, XL"
                        value={selectedSize}
                        onChange={e => setSelectedSize(e.target.value)}
                      />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  {/* Unit Price */}
                  <div className="md:col-span-4 space-y-1">
                    <Label className="text-xs">Unit Price (Tk) *</Label>
                    <Input
                      type="number"
                      min="0"
                      placeholder="Price"
                      value={customPrice}
                      onChange={e =>
                        setCustomPrice(
                          e.target.value === '' ? '' : Number(e.target.value),
                        )
                      }
                    />
                  </div>

                  {/* Quantity */}
                  <div className="md:col-span-4 space-y-1">
                    <Label className="text-xs">Quantity</Label>
                    <Input
                      type="number"
                      min="1"
                      value={itemQuantity}
                      onChange={e =>
                        setItemQuantity(Math.max(1, Number(e.target.value)))
                      }
                    />
                  </div>

                  {/* Add Button */}
                  <div className="md:col-span-4">
                    <Button
                      type="button"
                      variant="secondary"
                      className="w-full"
                      onClick={handleAddItem}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add to Order
                    </Button>
                  </div>
                </div>
              </div>

              {/* Items List Table */}
              {orderItems.length === 0 ? (
                <div className="p-8 text-center border rounded-lg border-dashed text-muted-foreground space-y-2">
                  <Package className="h-8 w-8 mx-auto text-muted-foreground/60" />
                  <p className="text-sm font-medium">No products added yet</p>
                  <p className="text-xs text-muted-foreground">
                    Use the product selector above to add items to this order.
                  </p>
                </div>
              ) : (
                <div className="rounded-lg border overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 border-b">
                      <tr className="text-left text-muted-foreground text-xs">
                        <th className="p-3">Product</th>
                        <th className="p-3 text-center">Price</th>
                        <th className="p-3 text-center">Qty</th>
                        <th className="p-3 text-right">Subtotal</th>
                        <th className="p-3 text-center w-12">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {orderItems.map((item, idx) => (
                        <tr key={idx} className="hover:bg-muted/20">
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="h-10 w-10 rounded object-cover border"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded bg-muted flex items-center justify-center text-xs text-muted-foreground font-mono">
                                  ITEM
                                </div>
                              )}
                              <div>
                                <p className="font-medium leading-tight">
                                  {item.title}
                                </p>
                                <div className="text-xs text-muted-foreground flex gap-2 mt-0.5">
                                  {item.color && (
                                    <span>Color: {item.color}</span>
                                  )}
                                  {item.size && <span>Size: {item.size}</span>}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-center">
                            Tk {item.unitPrice}
                          </td>
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() =>
                                  handleUpdateItemQty(idx, item.quantity - 1)
                                }
                              >
                                -
                              </Button>
                              <span className="w-8 text-center font-medium">
                                {item.quantity}
                              </span>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() =>
                                  handleUpdateItemQty(idx, item.quantity + 1)
                                }
                              >
                                +
                              </Button>
                            </div>
                          </td>
                          <td className="p-3 text-right font-medium">
                            Tk {item.unitPrice * item.quantity}
                          </td>
                          <td className="p-3 text-center">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:bg-destructive/10"
                              onClick={() => handleRemoveItem(idx)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right 1 Column: Settings, Courier, Financials & Actions */}
        <div className="space-y-6">
          {/* Order Status & Channel Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Tag className="h-4 w-4 text-primary" />
                Order Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Order Channel */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="orderSource"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"
                  >
                    <Globe className="h-3.5 w-3.5 text-slate-500" />
                    Sales Channel
                  </Label>
                  <span className="text-[10px] text-muted-foreground uppercase font-semibold bg-muted px-1.5 py-0.5 rounded border border-border/50">
                    Origin
                  </span>
                </div>
                <Select
                  value={orderSource}
                  onValueChange={val => {
                    if (val) setOrderSource(val as OrderSource);
                  }}
                >
                  <SelectTrigger
                    id="orderSource"
                    className="w-full h-11 px-3 bg-background border hover:border-foreground/30 transition-colors"
                  >
                    <SelectValue>
                      {(() => {
                        const meta =
                          ORDER_SOURCES[orderSource] || ORDER_SOURCES.WEB;
                        const IconComp = meta.icon;
                        return (
                          <div className="flex items-center gap-2.5">
                            <div
                              className={cn(
                                'w-7 h-7 rounded-md flex items-center justify-center shrink-0 border',
                                meta.tileClass,
                              )}
                            >
                              <IconComp
                                className={cn('h-3.5 w-3.5', meta.iconColor)}
                              />
                            </div>
                            <div className="flex flex-col items-start leading-none text-left">
                              <span className="text-xs font-semibold text-foreground">
                                {meta.label}
                              </span>
                              <span className="text-[11px] text-muted-foreground mt-0.5">
                                {meta.shortLabel}
                              </span>
                            </div>
                          </div>
                        );
                      })()}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="w-80 p-1.5" align="end">
                    <div className="px-2 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider border-b mb-1">
                      Choose Customer Sales Origin
                    </div>
                    {(Object.keys(ORDER_SOURCES) as OrderSource[]).map(
                      chKey => {
                        const ch = ORDER_SOURCES[chKey];
                        const IconComp = ch.icon;
                        const isSelected = orderSource === chKey;
                        return (
                          <SelectItem
                            key={ch.source}
                            value={ch.source}
                            className={cn(
                              'py-2.5 px-2.5 cursor-pointer rounded-lg my-0.5 transition-all',
                              isSelected && 'bg-accent/80 font-medium',
                            )}
                          >
                            <div className="flex items-start gap-3 w-full">
                              <div
                                className={cn(
                                  'w-8 h-8 rounded-md flex items-center justify-center shrink-0 mt-0.5 border shadow-2xs',
                                  ch.tileClass,
                                )}
                              >
                                <IconComp
                                  className={cn('h-4 w-4', ch.iconColor)}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-semibold text-foreground">
                                    {ch.label}
                                  </span>
                                  {isSelected && (
                                    <Check className="h-3.5 w-3.5 text-primary shrink-0 ml-1.5" />
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                                  {ch.desc}
                                </p>
                              </div>
                            </div>
                          </SelectItem>
                        );
                      },
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Order Status */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="orderStatus"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"
                  >
                    <Tag className="h-3.5 w-3.5 text-blue-500" />
                    Lifecycle Status
                  </Label>
                  <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded border border-blue-200/50">
                    Workflow
                  </span>
                </div>
                <Select
                  value={orderStatus}
                  onValueChange={val => {
                    if (val) setOrderStatus(val as OrderStatus);
                  }}
                >
                  <SelectTrigger
                    id="orderStatus"
                    className={cn(
                      'w-full h-12 px-3 bg-background border shadow-2xs hover:border-foreground/30 transition-all',
                      ORDER_STATUSES[orderStatus]?.leftBorderClass,
                    )}
                  >
                    <SelectValue>
                      {(() => {
                        const meta =
                          ORDER_STATUSES[orderStatus] || ORDER_STATUSES.PENDING;
                        return (
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  'h-2.5 w-2.5 rounded-full shrink-0',
                                  meta.dotClass,
                                )}
                              />
                              <span
                                className={cn(
                                  'text-xs font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider',
                                  meta.badgeClass,
                                )}
                              >
                                {meta.label}
                              </span>
                            </div>
                            <span className="text-xs text-muted-foreground hidden sm:inline font-normal truncate max-w-35">
                              {meta.description}
                            </span>
                          </div>
                        );
                      })()}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="w-88 p-1.5" align="end">
                    <div className="px-2 py-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Active Order Pipeline
                    </div>
                    {(
                      [
                        'PENDING',
                        'CONFIRMED',
                        'PROCESSING',
                        'SHIPPED',
                        'DELIVERED',
                      ] as OrderStatus[]
                    ).map(st => {
                      const meta = ORDER_STATUSES[st];
                      const IconComp = meta.Icon;
                      const isSelected = orderStatus === st;
                      return (
                        <SelectItem
                          key={st}
                          value={st}
                          className={cn(
                            'py-2 px-2.5 cursor-pointer rounded-lg my-0.5 transition-all',
                            isSelected && 'bg-accent/80 font-medium',
                          )}
                        >
                          <div className="flex items-start gap-2.5 w-full">
                            <div
                              className={cn(
                                'w-7 h-7 rounded-md flex items-center justify-center shrink-0 mt-0.5 border',
                                meta.badgeClass,
                              )}
                            >
                              <IconComp className="h-3.5 w-3.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span
                                  className={cn(
                                    'text-xs font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider',
                                    meta.badgeClass,
                                  )}
                                >
                                  {meta.label}
                                </span>
                                {isSelected && (
                                  <Check className="h-3.5 w-3.5 text-primary shrink-0 ml-1.5" />
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-1 leading-snug">
                                {meta.description}
                              </p>
                            </div>
                          </div>
                        </SelectItem>
                      );
                    })}

                    <div className="px-2 pt-2.5 pb-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider border-t mt-1.5">
                      Exceptions & Closures
                    </div>
                    {(['RETURNED', 'CANCELLED'] as OrderStatus[]).map(st => {
                      const meta = ORDER_STATUSES[st];
                      const IconComp = meta.Icon;
                      const isSelected = orderStatus === st;
                      return (
                        <SelectItem
                          key={st}
                          value={st}
                          className={cn(
                            'py-2 px-2.5 cursor-pointer rounded-lg my-0.5 transition-all',
                            isSelected && 'bg-accent/80 font-medium',
                          )}
                        >
                          <div className="flex items-start gap-2.5 w-full">
                            <div
                              className={cn(
                                'w-7 h-7 rounded-md flex items-center justify-center shrink-0 mt-0.5 border',
                                meta.badgeClass,
                              )}
                            >
                              <IconComp className="h-3.5 w-3.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span
                                  className={cn(
                                    'text-xs font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider',
                                    meta.badgeClass,
                                  )}
                                >
                                  {meta.label}
                                </span>
                                {isSelected && (
                                  <Check className="h-3.5 w-3.5 text-primary shrink-0 ml-1.5" />
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-1 leading-snug">
                                {meta.description}
                              </p>
                            </div>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Courier Information */}
              <div className="space-y-3">
                <Label className="text-xs uppercase text-muted-foreground font-semibold flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5" />
                  Courier & Delivery
                </Label>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="courierProvider"
                    className="text-xs text-muted-foreground font-medium"
                  >
                    Courier Partner
                  </Label>
                  <Select
                    value={courierProvider}
                    onValueChange={val => {
                      if (val) setCourierProvider(val as any);
                    }}
                  >
                    <SelectTrigger
                      id="courierProvider"
                      className="w-full h-10 px-3 bg-background hover:border-foreground/30 transition-colors"
                    >
                      <SelectValue>
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <Truck className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span>
                            {courierProvider === 'STEADFAST' &&
                              'Steadfast Courier'}
                            {courierProvider === 'PATHAO' && 'Pathao Courier'}
                            {courierProvider === 'REDX' && 'RedX Delivery'}
                            {courierProvider === 'MANUAL' &&
                              'Manual / In-House Delivery'}
                          </span>
                        </div>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="w-72 p-1.5" align="end">
                      <SelectItem
                        value="STEADFAST"
                        className="py-2.5 px-3 cursor-pointer rounded-md"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-red-500 mt-1 shrink-0" />
                          <div>
                            <span className="text-sm font-semibold">
                              Steadfast Courier
                            </span>
                            <p className="text-xs text-muted-foreground">
                              Automated API booking & doorstep COD
                            </p>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="PATHAO"
                        className="py-2.5 px-3 cursor-pointer rounded-md"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-red-600 mt-1 shrink-0" />
                          <div>
                            <span className="text-sm font-semibold">
                              Pathao Courier
                            </span>
                            <p className="text-xs text-muted-foreground">
                              On-demand city express delivery
                            </p>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="REDX"
                        className="py-2.5 px-3 cursor-pointer rounded-md"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-orange-500 mt-1 shrink-0" />
                          <div>
                            <span className="text-sm font-semibold">
                              RedX Delivery
                            </span>
                            <p className="text-xs text-muted-foreground">
                              Nationwide district delivery network
                            </p>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="MANUAL"
                        className="py-2.5 px-3 cursor-pointer rounded-md"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-slate-400 mt-1 shrink-0" />
                          <div>
                            <span className="text-sm font-semibold">
                              Manual / In-House Delivery
                            </span>
                            <p className="text-xs text-muted-foreground">
                              Store staff delivery or customer showroom pickup
                            </p>
                          </div>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="trackingCode"
                    className="text-xs text-muted-foreground"
                  >
                    Tracking Code / Number
                  </Label>
                  <Input
                    id="trackingCode"
                    placeholder="e.g. SF-94827104"
                    value={trackingCode}
                    onChange={e => setTrackingCode(e.target.value)}
                    className="h-9 font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="consignmentId"
                    className="text-xs text-muted-foreground"
                  >
                    Consignment ID (Optional)
                  </Label>
                  <Input
                    id="consignmentId"
                    placeholder="e.g. CID-00918"
                    value={consignmentId}
                    onChange={e => setConsignmentId(e.target.value)}
                    className="h-9 font-mono text-xs"
                  />
                </div>
              </div>

              <Separator />

              {/* Payment Details */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-xs uppercase text-muted-foreground font-bold tracking-wider flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5 text-emerald-600" />
                    Financial Settlement
                  </Label>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-200/50">
                    Accounting
                  </span>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="paymentMethod"
                    className="text-xs text-muted-foreground font-medium"
                  >
                    Payment Method
                  </Label>
                  <Select
                    value={paymentMethod}
                    onValueChange={val => {
                      if (val) setPaymentMethod(val as any);
                    }}
                  >
                    <SelectTrigger
                      id="paymentMethod"
                      className="w-full h-10 px-3 bg-background hover:border-foreground/30 transition-colors"
                    >
                      <SelectValue>
                        <div className="flex items-center gap-2 text-sm font-medium">
                          {paymentMethod === 'COD' && (
                            <div className="flex items-center gap-2">
                              <Banknote className="h-4 w-4 text-slate-600" />
                              <span>Cash on Delivery (COD)</span>
                            </div>
                          )}
                          {paymentMethod === 'BKASH' && (
                            <div className="flex items-center gap-2">
                              <span className="h-2 w-2 rounded-full bg-pink-500" />
                              <span className="text-pink-600 dark:text-pink-400 font-bold">
                                bKash Payment
                              </span>
                            </div>
                          )}
                          {paymentMethod === 'NAGAD' && (
                            <div className="flex items-center gap-2">
                              <span className="h-2 w-2 rounded-full bg-orange-500" />
                              <span className="text-orange-600 dark:text-orange-400 font-bold">
                                Nagad Payment
                              </span>
                            </div>
                          )}
                          {paymentMethod === 'SSLCOMMERZ' && (
                            <div className="flex items-center gap-2">
                              <CreditCard className="h-4 w-4 text-blue-600" />
                              <span className="text-blue-600 dark:text-blue-400 font-semibold">
                                SSLCOMMERZ / Card
                              </span>
                            </div>
                          )}
                          {paymentMethod === 'BANK_TRANSFER' && (
                            <div className="flex items-center gap-2">
                              <Building2 className="h-4 w-4 text-emerald-600" />
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                Bank Wire / Transfer
                              </span>
                            </div>
                          )}
                        </div>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="w-72 p-1.5" align="end">
                      <SelectItem
                        value="COD"
                        className="py-2.5 px-3 cursor-pointer rounded-md"
                      >
                        <div className="flex items-center gap-2.5">
                          <Banknote className="h-4 w-4 text-slate-600" />
                          <div>
                            <span className="text-sm font-medium">
                              Cash on Delivery (COD)
                            </span>
                            <p className="text-xs text-muted-foreground">
                              Collected by courier at doorstep
                            </p>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="BKASH"
                        className="py-2.5 px-3 cursor-pointer rounded-md"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-pink-500 shrink-0" />
                          <div>
                            <span className="text-sm font-bold text-pink-600 dark:text-pink-400">
                              bKash
                            </span>
                            <p className="text-xs text-muted-foreground">
                              Merchant / Personal TrxID
                            </p>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="NAGAD"
                        className="py-2.5 px-3 cursor-pointer rounded-md"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-orange-500 shrink-0" />
                          <div>
                            <span className="text-sm font-bold text-orange-600 dark:text-orange-400">
                              Nagad
                            </span>
                            <p className="text-xs text-muted-foreground">
                              Postal mobile banking TrxID
                            </p>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="SSLCOMMERZ"
                        className="py-2.5 px-3 cursor-pointer rounded-md"
                      >
                        <div className="flex items-center gap-2.5">
                          <CreditCard className="h-4 w-4 text-blue-500 shrink-0" />
                          <div>
                            <span className="text-sm font-medium">
                              SSLCOMMERZ / Card
                            </span>
                            <p className="text-xs text-muted-foreground">
                              Visa, Mastercard, Amex, Internet Banking
                            </p>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="BANK_TRANSFER"
                        className="py-2.5 px-3 cursor-pointer rounded-md"
                      >
                        <div className="flex items-center gap-2.5">
                          <Building2 className="h-4 w-4 text-emerald-500 shrink-0" />
                          <div>
                            <span className="text-sm font-medium">
                              Bank Wire / Transfer
                            </span>
                            <p className="text-xs text-muted-foreground">
                              Direct deposit into company bank account
                            </p>
                          </div>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="paymentStatus"
                    className="text-xs text-muted-foreground font-medium"
                  >
                    Payment Status (Settlement)
                  </Label>
                  <Select
                    value={paymentStatus}
                    onValueChange={val => {
                      if (val) setPaymentStatus(val as PaymentStatus);
                    }}
                  >
                    <SelectTrigger
                      id="paymentStatus"
                      className="w-full h-11 px-3 bg-background hover:border-foreground/30 transition-colors"
                    >
                      <SelectValue>
                        {(() => {
                          const meta =
                            PAYMENT_STATUSES[paymentStatus] ||
                            PAYMENT_STATUSES.UNPAID;
                          return (
                            <div className="flex items-center justify-between w-full">
                              <div className="flex items-center gap-2">
                                <span
                                  className={cn(
                                    'text-xs font-bold uppercase px-2 py-0.5 rounded border tracking-wider',
                                    meta.stampClass,
                                  )}
                                >
                                  {meta.shortLabel}
                                </span>
                              </div>
                              <span className="text-xs text-muted-foreground hidden sm:inline font-normal truncate max-w-37.5">
                                {meta.description}
                              </span>
                            </div>
                          );
                        })()}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="w-80 p-1.5" align="end">
                      <div className="px-2 py-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider border-b mb-1">
                        Settlement & Ledger Status
                      </div>
                      {(Object.keys(PAYMENT_STATUSES) as PaymentStatus[]).map(
                        pstKey => {
                          const pst = PAYMENT_STATUSES[pstKey];
                          const IconComp = pst.Icon;
                          const isSelected = paymentStatus === pstKey;
                          return (
                            <SelectItem
                              key={pst.status}
                              value={pst.status}
                              className={cn(
                                'py-2.5 px-3 cursor-pointer rounded-lg my-0.5 transition-all',
                                isSelected && 'bg-accent/80 font-medium',
                              )}
                            >
                              <div className="flex items-start gap-2.5 w-full">
                                <div
                                  className={cn(
                                    'w-7 h-7 rounded-md flex items-center justify-center shrink-0 mt-0.5 border',
                                    pst.stampClass,
                                  )}
                                >
                                  <IconComp className="h-3.5 w-3.5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <span
                                      className={cn(
                                        'text-xs font-bold uppercase px-2 py-0.5 rounded border tracking-wider',
                                        pst.stampClass,
                                      )}
                                    >
                                      {pst.label}
                                    </span>
                                    {isSelected && (
                                      <Check className="h-3.5 w-3.5 text-primary shrink-0 ml-1.5" />
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-1 leading-snug">
                                    {pst.description}
                                  </p>
                                </div>
                              </div>
                            </SelectItem>
                          );
                        },
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {paymentStatus !== 'UNPAID' && (
                  <div className="space-y-3 p-3 bg-muted/40 rounded-lg border">
                    <div className="space-y-1">
                      <Label htmlFor="txId" className="text-xs">
                        Transaction ID (TrxID)
                      </Label>
                      <Input
                        id="txId"
                        placeholder="e.g. 9JA28XLE9"
                        value={transactionId}
                        onChange={e => setTransactionId(e.target.value)}
                      />
                    </div>
                    {paymentStatus === 'PARTIAL' && (
                      <div className="space-y-1">
                        <Label htmlFor="partialAmt" className="text-xs">
                          Paid Advance Amount (Tk)
                        </Label>
                        <Input
                          id="partialAmt"
                          type="number"
                          placeholder="e.g. 200"
                          value={partialAmount}
                          onChange={e =>
                            setPartialAmount(
                              e.target.value === ''
                                ? ''
                                : Number(e.target.value),
                            )
                          }
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Separator />

              {/* Internal Notes */}
              <div className="space-y-2">
                <Label htmlFor="internalNotes" className="text-xs">
                  Internal Staff Notes (Private)
                </Label>
                <Textarea
                  id="internalNotes"
                  placeholder="Notes for packing team or courier..."
                  value={internalNotes}
                  onChange={e => setInternalNotes(e.target.value)}
                  className="resize-none h-16 text-xs"
                />
              </div>
            </CardContent>
          </Card>

          {/* Courier Logistics Partner Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                Courier Logistics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs">Preferred Courier Service</Label>
                <Select
                  value={courierProvider}
                  onValueChange={(val: any) => setCourierProvider(val)}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Select Courier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="STEADFAST" className="text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                        <span className="font-medium">Steadfast Courier (Doorstep COD)</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="PATHAO" className="text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-600 shrink-0" />
                        <span className="font-medium">Pathao Courier (Express Delivery)</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="REDX" className="text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
                        <span>RedX Delivery</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="MANUAL" className="text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
                        <span>Manual / Store Pickup</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Confirming this order will auto-dispatch parcel to this courier partner.
                </p>
              </div>

              {isEdit && (
                <div className="grid grid-cols-2 gap-2 pt-1 border-t">
                  <div className="space-y-1">
                    <Label htmlFor="consignmentId" className="text-[11px]">
                      Consignment ID
                    </Label>
                    <Input
                      id="consignmentId"
                      placeholder="e.g. 19283"
                      value={consignmentId}
                      onChange={e => setConsignmentId(e.target.value)}
                      className="h-8 text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="trackingCode" className="text-[11px]">
                      Tracking Code
                    </Label>
                    <Input
                      id="trackingCode"
                      placeholder="e.g. 9812A"
                      value={trackingCode}
                      onChange={e => setTrackingCode(e.target.value)}
                      className="h-8 text-xs font-mono"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Financial Calculation Card */}
          <Card className="border-primary/20 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                Financial Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Items Subtotal</span>
                <span className="font-medium">Tk {subtotal}</span>
              </div>

              <div className="flex items-center justify-between text-sm gap-2">
                <span className="text-muted-foreground">Delivery Charge</span>
                <div className="flex items-center gap-1 w-24">
                  <span className="text-xs text-muted-foreground">Tk</span>
                  <Input
                    type="number"
                    min="0"
                    value={deliveryCharge}
                    onChange={e =>
                      setDeliveryCharge(Number(e.target.value) || 0)
                    }
                    className="h-8 text-right px-2"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-sm gap-2">
                <span className="text-muted-foreground">Special Discount</span>
                <div className="flex items-center gap-1 w-24">
                  <span className="text-xs text-muted-foreground">Tk</span>
                  <Input
                    type="number"
                    min="0"
                    value={discount}
                    onChange={e => setDiscount(Number(e.target.value) || 0)}
                    className="h-8 text-right px-2 text-green-600 font-medium"
                  />
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex justify-between items-center text-lg font-bold">
                <span>Net Total</span>
                <span className="text-primary text-xl">Tk {total}</span>
              </div>

              <Button
                type="submit"
                className="w-full mt-4 h-11"
                disabled={isSubmitting || orderItems.length === 0}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEdit ? 'Saving Changes...' : 'Placing Order...'}
                  </>
                ) : isEdit ? (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save & Update Order
                  </>
                ) : (
                  'Confirm & Create Order'
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}

// Backwards compatibility alias
export const CreateOrderForm = OrderForm;
