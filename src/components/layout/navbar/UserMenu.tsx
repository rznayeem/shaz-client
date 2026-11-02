'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  LogOut,
  Package,
  Settings,
  ChevronDown,
  MapPin,
  Shield,
  UserPlus,
  ArrowRight,
} from 'lucide-react';
import { useSession, signOut } from '@/lib/auth-client';

export function UserMenu() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close on escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch {}
    setIsOpen(false);
    window.location.href = '/';
  };

  // Loading state — skeleton
  if (isPending) {
    return (
      <div className="w-10 h-10 rounded-full bg-neutral-100 animate-pulse" />
    );
  }

  // ─── Not authenticated ───────────────────────────────────
  if (!session?.user) {
    return (
      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Account menu"
          className="flex items-center justify-center gap-1.5 p-2 rounded-full text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 transition-all"
        >
          <User size={20} strokeWidth={1.8} />
        </button>

        {/* Guest dropdown */}
        {isOpen && (
          <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-neutral-100 overflow-hidden z-50">
            {/* Header */}
            <div className="px-5 pt-5 pb-4">
              <h3 className="text-base font-semibold text-neutral-900">
                Welcome to SHAZ
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Sign in for the best shopping experience
              </p>
            </div>

            {/* Actions */}
            <div className="px-4 pb-4 space-y-2">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 transition-all active:scale-[0.98]"
              >
                Sign in
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/register"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 border border-neutral-200 text-neutral-700 rounded-xl text-sm font-medium hover:bg-neutral-50 transition-all"
              >
                <UserPlus size={15} />
                Create account
              </Link>
            </div>

            {/* Quick links */}
            <div className="border-t border-neutral-100 px-2 py-2">
              <Link
                href="/orders"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 text-sm text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-colors"
              >
                <Package size={16} className="text-neutral-400" />
                Track my order
              </Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─── Authenticated ───────────────────────────────────────
  const user = session.user;
  const initials = user.name
    ? user.name
        .split(' ')
        .map(n => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Account menu"
        className="flex items-center gap-2 py-1.5 pl-1.5 pr-3 rounded-full hover:bg-neutral-50 transition-colors"
      >
        {/* Avatar */}
        {user.image ? (
          <img
            src={user.image}
            alt={user.name || 'User'}
            className="w-8 h-8 rounded-full object-cover ring-2 ring-neutral-100"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-neutral-900 text-white flex items-center justify-center text-xs font-semibold">
            {initials}
          </div>
        )}
        <span className="hidden xl:block text-sm font-medium text-neutral-700 max-w-25 truncate">
          {user.name?.split(' ')[0]}
        </span>
        <ChevronDown
          size={14}
          className={`text-neutral-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Authenticated dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-neutral-100 overflow-hidden z-50">
          {/* User info header */}
          <div className="px-5 py-4 bg-neutral-50/50 border-b border-neutral-100">
            <div className="flex items-center gap-3">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name || 'User'}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-white"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-neutral-900 text-white flex items-center justify-center text-sm font-semibold ring-2 ring-white">
                  {initials}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-neutral-900 truncate">
                  {user.name}
                </p>
                <p className="text-xs text-neutral-500 truncate">
                  {user.email}
                </p>
              </div>
            </div>
          </div>

          {/* Menu items */}
          <div className="px-2 py-2">
            {['admin', 'moderator'].includes((user as any)?.role) && (
              <Link
                href="/dashboard"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors mb-1"
              >
                <Shield size={16} className="text-amber-600" />
                Admin Dashboard
              </Link>
            )}
            <Link
              href="/account"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-colors"
            >
              <Settings size={16} className="text-neutral-400" />
              My Account
            </Link>

            <Link
              href="/orders"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-colors"
            >
              <Package size={16} className="text-neutral-400" />
              My Orders
            </Link>

            <Link
              href="/account?tab=addresses"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-colors"
            >
              <MapPin size={16} className="text-neutral-400" />
              Addresses
            </Link>
          </div>

          {/* Logout */}
          <div className="border-t border-neutral-100 px-2 py-2">
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors w-full text-left"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
