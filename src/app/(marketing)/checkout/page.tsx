import { CheckoutForm } from '@/components/checkout/checkout-form';

export const metadata = {
  title: 'Checkout - SHAZ',
  description: 'Complete your order securely at SHAZ.',
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen pt-36 sm:pt-38 md:pt-40 pb-20 max-w-6xl mx-auto px-4 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-serif">
          Secure Checkout
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Complete your delivery details to place your order with SHAZ.
        </p>
      </div>

      <CheckoutForm />
    </div>
  );
}
