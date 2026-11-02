import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/dashboard/layout/app-sidebar';
import { Header } from '@/components/dashboard/layout/header';
import { TooltipProvider } from '@/components/ui/tooltip';
import { verifyDashboardAuth } from '@/lib/verify-dashboard-auth';

function DashboardLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium animate-pulse text-muted-foreground">
          Loading dashboard...
        </p>
      </div>
    </div>
  );
}

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // ─── Server-side auth + role guard ─────────────────────────────
  // Verifies identity and ensures user has admin/moderator role.
  // Unauthenticated users are redirected to login.
  // Logged-in non-admin customers are blocked from dashboard and redirected to storefront.
  const authResult = await verifyDashboardAuth();

  if (authResult.status === 'unauthenticated') {
    redirect('/login?callbackUrl=/dashboard');
  }

  if (authResult.status === 'forbidden') {
    // Logged-in customer attempting to access admin dashboard -> redirect to shop/home
    redirect('/?error=unauthorized_admin_access');
  }

  const user = authResult.user;


  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<DashboardLoading />}>
        <TooltipProvider>
          <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
              <Header />
              <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
                {children}
              </div>
            </SidebarInset>
          </SidebarProvider>
        </TooltipProvider>
      </Suspense>
    </div>
  );
}
