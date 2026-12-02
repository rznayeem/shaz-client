'use client';

import { Suspense, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  X,
  User,
  LogOut,
  Package,
  ArrowRight,
  UserPlus,
  Phone,
  Shield,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { NavbarSearch } from './NavbarSearch';
import type { CategoryItem } from '@/actions/categoryActions';
import { useSession, signOut } from '@/lib/auth-client';
import { useMobileNav } from './mobile-nav-context';
import Logo from '../../global/Logo';
import { cn } from '@/lib/utils';

interface NavLink {
  label: string;
  href: string;
}

interface MobileMenuProps {
  navLinks: NavLink[];
  categories?: CategoryItem[];
}

/**
 * Client island: Luxury off-canvas mobile navigation drawer
 * with animated morphing hamburger toggle and full state coordination.
 */
export function MobileMenu({ navLinks, categories }: MobileMenuProps) {
  const { activeView, toggleView, closeAll } = useMobileNav();
  const isOpen = activeView === 'menu';
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch {}
    closeAll();
    window.location.href = '/';
  };

  const user = session?.user;

  const isLinkActive = (href: string) => {
    if (href === '/shop') return pathname === '/shop';
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Animated 3-line morphing Hamburger Toggle Button */}
      <button
        type="button"
        onClick={() => toggleView('menu')}
        aria-label={isOpen ? 'Close menu' : 'Open navigation menu'}
        className="relative w-10 h-10 flex flex-col items-center justify-center gap-1.25 rounded-full hover:bg-gray-100/70 active:scale-95 transition-all cursor-pointer text-gray-800 shrink-0"
      >
        <span
          className={cn(
            'w-5 h-0.5 bg-current rounded-full transition-all duration-300 ease-out origin-center',
            isOpen && 'translate-y-1.75 rotate-45',
          )}
        />
        <span
          className={cn(
            'w-5 h-0.5 bg-current rounded-full transition-all duration-200 ease-out',
            isOpen && 'opacity-0 scale-x-0',
          )}
        />
        <span
          className={cn(
            'w-5 h-0.5 bg-current rounded-full transition-all duration-300 ease-out origin-center',
            isOpen && '-translate-y-1.75 -rotate-45',
          )}
        />
      </button>

      {/* Off-canvas luxury mobile drawer (Portaled to document.body) */}
      {isOpen && mounted && createPortal(
        <div className="lg:hidden">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity duration-300 animate-in fade-in"
            onClick={closeAll}
          />

          {/* Side Drawer Panel */}
          <div className="fixed inset-y-0 right-0 w-[88vw] max-w-sm bg-white z-50 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300 ease-out border-l border-gray-100">
            {/* Drawer Top Bar */}
            <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between shrink-0 bg-neutral-50/50">
              <Logo className="scale-90 origin-left" />
              <button
                type="button"
                onClick={closeAll}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 hover:text-black hover:bg-gray-200 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X size={17} />
              </button>
            </div>

            {/* Scrollable Drawer Body */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4 overscroll-contain">
              {/* 1. Instant Mobile Search */}
              <div className="w-full">
                <Suspense
                  fallback={
                    <div className="h-10 w-full bg-gray-100 rounded-full animate-pulse" />
                  }
                >
                  <NavbarSearch
                    variant="mobile"
                    categories={categories}
                    onSearchSubmit={closeAll}
                  />
                </Suspense>
              </div>

              {/* 2. Hotline Support Pill */}
              <a
                href="tel:+8801752375728"
                className="flex items-center justify-between py-2.5 px-3.5 bg-[#F5F1E8] border border-[#54231F]/20 rounded-2xl text-[#261210] transition-all hover:bg-[#EFE8DA] active:scale-98"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#54231F]/15 text-[#54231F] flex items-center justify-center shrink-0">
                    <Phone size={13} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-[#54231F] font-bold">
                      Customer Hotline
                    </span>
                    <span className="text-[13px] font-bold tracking-tight">
                      01752-375728
                    </span>
                  </div>
                </div>
                <span className="text-xs text-[#54231F] font-semibold bg-white/80 px-2 py-0.5 rounded-full border border-[#54231F]/20">
                  Call Free →
                </span>
              </a>

              {/* 3. Navigation Links */}
              <div className="bg-gray-50/50 border border-gray-100 rounded-2xl p-1.5 flex flex-col divide-y divide-gray-100">
                {navLinks.map(link => {
                  const active = isLinkActive(link.href);
                  const isNew = link.href.includes('new-arrival');
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      prefetch={true}
                      className={cn(
                        'flex items-center justify-between px-3.5 py-3 text-[14px] rounded-xl transition-all active:scale-98',
                        active
                          ? 'bg-black text-white font-semibold shadow-xs'
                          : 'text-gray-800 hover:text-black hover:bg-white',
                      )}
                      onClick={closeAll}
                    >
                      <div className="flex items-center gap-2">
                        <span>{link.label}</span>
                        {isNew && (
                          <span
                            className={cn(
                              'text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full flex items-center gap-1',
                              active
                                ? 'bg-amber-400 text-black'
                                : 'bg-[#54231F]/15 text-[#54231F]',
                            )}
                          >
                            <Sparkles size={10} />
                            Hot
                          </span>
                        )}
                      </div>
                      <ChevronRight
                        size={15}
                        className={active ? 'text-white/70' : 'text-gray-400'}
                      />
                    </Link>
                  );
                })}
              </div>

              {/* 4. Customer Account / Auth Section */}
              <div className="pt-1">
                {isPending ? (
                  <div className="h-14 w-full bg-neutral-100 rounded-2xl animate-pulse" />
                ) : user ? (
                  /* Authenticated User Card */
                  <div className="space-y-2 bg-neutral-50 p-3.5 rounded-2xl border border-neutral-100">
                    <div className="flex items-center gap-3 pb-2.5 border-b border-neutral-200/70">
                      {user.image ? (
                        <img
                          src={user.image}
                          alt={user.name || 'User'}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-white shadow-xs"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-neutral-900 text-white flex items-center justify-center text-xs font-semibold ring-2 ring-white shadow-xs">
                          {user.name
                            ? user.name
                                .split(' ')
                                .map(n => n[0])
                                .join('')
                                .slice(0, 2)
                                .toUpperCase()
                            : 'U'}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-neutral-900 truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-neutral-500 truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 pt-1">
                      {['admin', 'moderator'].includes((user as any)?.role) && (
                        <Link
                          href="/dashboard"
                          prefetch={true}
                          onClick={closeAll}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-xl transition-colors"
                        >
                          <Shield size={15} className="text-amber-600" />
                          Admin Dashboard
                        </Link>
                      )}

                      <Link
                        href="/account"
                        prefetch={true}
                        onClick={closeAll}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors"
                      >
                        <User size={15} className="text-neutral-400" />
                        My Profile & Settings
                      </Link>

                      <Link
                        href="/orders"
                        prefetch={true}
                        onClick={closeAll}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors"
                      >
                        <Package size={15} className="text-neutral-400" />
                        My Orders & Shipments
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors w-full text-left mt-1 cursor-pointer"
                      >
                        <LogOut size={15} />
                        Sign out
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Guest User Card */
                  <div className="space-y-2 bg-neutral-50/80 p-3.5 rounded-2xl border border-neutral-100">
                    <p className="text-xs font-semibold text-neutral-800">
                      SHAZ Member Account
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Link
                        href="/login"
                        prefetch={true}
                        onClick={closeAll}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 bg-[#54231F] text-white rounded-xl text-xs font-bold hover:bg-[#3D1815] transition-all active:scale-95"
                      >
                        <span>Sign in</span>
                        <ArrowRight size={13} />
                      </Link>
                      <Link
                        href="/register"
                        prefetch={true}
                        onClick={closeAll}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 border border-neutral-200 bg-white text-neutral-800 rounded-xl text-xs font-semibold hover:bg-neutral-50 transition-all active:scale-95"
                      >
                        <UserPlus size={13} />
                        <span>Sign up</span>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Safe-Area Footer */}
            <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/60 shrink-0 text-center pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <p className="text-[11px] text-gray-500 font-medium">
                © {new Date().getFullYear()} SHAZ. Luxury Kashmiri Shawls.
              </p>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
