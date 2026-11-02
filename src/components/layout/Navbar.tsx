import { Suspense } from 'react';
import Link from 'next/link';
import Container from '../global/Container';
import Logo from '../global/Logo';
import { Phone } from 'lucide-react';

import { NavbarShell } from './navbar/NavbarShell';
import { NavbarSearch } from './navbar/NavbarSearch';
import { MobileSearchToggle } from './navbar/MobileSearchToggle';
import { CartButton } from './navbar/CartButton';
import { UserMenu } from './navbar/UserMenu';
import { MobileMenu } from './navbar/MobileMenu';
import { MobileCategoryDrawer } from './navbar/MobileCategoryDrawer';
import { getCategoriesAction } from '@/actions/categoryActions';
import { buildDynamicNavLinks } from '@/lib/searchCategories';

const navLinks = [
  { label: 'All Shawls', href: '/shop' },
  { label: 'Kashmiri Shawls', href: '/shop/mens/kashmiri-shawl' },
  { label: 'Paisley Border', href: '/shop/mens/paisley-shawl' },
  { label: 'Heritage Wraps', href: '/shop/womens/kashmiri-shawl' },
  { label: 'New Arrival', href: '/shop/new-arrival' },
  { label: 'Seasonal', href: '/shop/seasonal' },
  { label: 'About Us', href: '/about' },
  { label: 'Blogs', href: '/blogs' },
  { label: 'Contact', href: '/contact' },
];

export async function Navbar() {
  const categoriesRes = await getCategoriesAction({ isActive: true });
  const dbCategories = Array.isArray(categoriesRes?.data) ? categoriesRes.data : [];
  const categoryLinks = buildDynamicNavLinks(dbCategories);

  return (
    <NavbarShell>
      {/* ── Primary Bar (child[0]): Logo | Search | Icons ── */}
      <Container className="flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="shrink-0">
          <Logo />
        </div>

        {/* Search Bar - Desktop (center) */}
        <div className="hidden md:flex flex-1 max-w-xl mx-auto">
          <Suspense fallback={<div className="h-11 w-full bg-gray-100 rounded-full animate-pulse" />}>
            <NavbarSearch categories={dbCategories} />
          </Suspense>
        </div>

        {/* Right icons */}
        <div className="hidden lg:flex items-center gap-2">
          <CartButton />
          <UserMenu />
        </div>

        {/* Mobile: Search + Cart + Hamburger */}
        <div className="flex lg:hidden items-center gap-1">
          <MobileSearchToggle categories={dbCategories} />
          <CartButton />
          <MobileMenu navLinks={navLinks} categories={dbCategories} />
        </div>
      </Container>

      {/* ── Secondary Bar (child[1]): Categories | Call Support ── */}
      <>
        {/* Desktop category list */}
        <Container className="hidden md:flex items-center justify-between">
          <div className="flex items-center gap-4 lg:gap-8 overflow-x-auto scrollbar-none py-1">
            {categoryLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                className="text-[13px] font-medium tracking-wide text-gray-700 hover:text-black whitespace-nowrap transition-colors py-3"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Call Free Support */}
          <a
            href="tel:+8801838373314"
            className="hidden lg:flex items-center gap-2 text-gray-600 hover:text-black transition-colors shrink-0"
          >
            <Phone size={14} />
            <span className="text-[13px] font-medium">
              Call Free Support: 01838-373314
            </span>
          </a>
        </Container>

        {/* Mobile category drawer (client island) */}
        <MobileCategoryDrawer categoryLinks={categoryLinks} categories={dbCategories} />
      </>
    </NavbarShell>
  );
}
