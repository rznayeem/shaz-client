'use client';

import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { MobileNavProvider, useMobileNav } from './mobile-nav-context';

function NavbarShellInner({ children }: { children: React.ReactNode }) {
  const [showSecondary, setShowSecondary] = useState(true);
  const lastScrollY = useRef(0);
  const { isOpen: isMobileNavOpen } = useMobileNav();

  useEffect(() => {
    const handleScroll = () => {
      // Keep secondary bar stable when any mobile drawer or modal is active
      if (isMobileNavOpen) return;

      const currentScrollY = window.scrollY;

      // Always show near top; guard against rubber-band pull on touch devices
      if (currentScrollY <= 60) {
        setShowSecondary(true);
        lastScrollY.current = Math.max(0, currentScrollY);
        return;
      }

      // Hysteresis threshold to eliminate micro-scroll jitter
      const delta = currentScrollY - lastScrollY.current;
      if (Math.abs(delta) < 12) return;

      if (delta > 0) {
        // Scrolling down
        setShowSecondary(false);
      } else {
        // Scrolling up
        setShowSecondary(true);
      }
      lastScrollY.current = Math.max(0, currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMobileNavOpen]);

  return (
    <nav className="fixed inset-x-0 top-0 z-50 bg-white/98 backdrop-blur-md shadow-xs">
      {/* Primary bar — always visible */}
      <div className="px-2 sm:px-4 md:px-8 py-2 md:py-3 transition-all duration-200">
        {Array.isArray(children) ? children[0] : children}
      </div>

      {/* Secondary bar — smooth hide/show */}
      <div
        className={cn(
          'border-b border-gray-100 transition-all duration-300 ease-in-out origin-top overflow-hidden',
          showSecondary
            ? 'max-h-16 md:max-h-14 opacity-100'
            : 'max-h-0 opacity-0 pointer-events-none border-transparent',
        )}
      >
        {Array.isArray(children) ? children[1] : null}
      </div>
    </nav>
  );
}

/**
 * Client island: wraps the entire nav with mobile state coordination
 * and handles scroll-based show/hide of the secondary category bar.
 */
export function NavbarShell({ children }: { children: React.ReactNode }) {
  return (
    <MobileNavProvider>
      <NavbarShellInner>{children}</NavbarShellInner>
    </MobileNavProvider>
  );
}
