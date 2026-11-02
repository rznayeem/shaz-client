import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { AuthErrorNotifier } from '@/components/global/AuthErrorNotifier';
import React from 'react';

const LandingLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
      <Navbar />
      <AuthErrorNotifier />
      <main className="min-h-screen ">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
};


export default LandingLayout;
