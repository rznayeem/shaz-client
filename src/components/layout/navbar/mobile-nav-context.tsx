'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { usePathname } from 'next/navigation';

export type MobileNavView = 'closed' | 'menu' | 'search' | 'categories';

interface MobileNavContextType {
  activeView: MobileNavView;
  isOpen: boolean;
  openView: (view: MobileNavView) => void;
  closeAll: () => void;
  toggleView: (view: MobileNavView) => void;
}

const MobileNavContext = createContext<MobileNavContextType | undefined>(
  undefined,
);

export function MobileNavProvider({ children }: { children: React.ReactNode }) {
  const [activeView, setActiveView] = useState<MobileNavView>('closed');
  const pathname = usePathname();

  // Close mobile navigation immediately on route changes
  useEffect(() => {
    setActiveView('closed');
  }, [pathname]);

  // Lock body scroll cleanly when a mobile drawer/sheet is open
  useEffect(() => {
    if (activeView !== 'closed') {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [activeView]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeView !== 'closed') {
        setActiveView('closed');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeView]);

  const openView = useCallback((view: MobileNavView) => {
    setActiveView(view);
  }, []);

  const closeAll = useCallback(() => {
    setActiveView('closed');
  }, []);

  const toggleView = useCallback((view: MobileNavView) => {
    setActiveView(prev => (prev === view ? 'closed' : view));
  }, []);

  return (
    <MobileNavContext.Provider
      value={{
        activeView,
        isOpen: activeView !== 'closed',
        openView,
        closeAll,
        toggleView,
      }}
    >
      {children}
    </MobileNavContext.Provider>
  );
}

export function useMobileNav(): MobileNavContextType {
  const context = useContext(MobileNavContext);
  if (!context) {
    return {
      activeView: 'closed',
      isOpen: false,
      openView: () => {},
      closeAll: () => {},
      toggleView: () => {},
    };
  }
  return context;
}
