import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'Account — SHAZ',
  description: 'Sign in or create your SHAZ account',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Panel — Brand Visual (desktop only) */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[50%] relative bg-[#1E0E0C] items-center justify-center overflow-hidden">
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-linear-to-br from-[#2D1613] via-[#1E0E0C] to-black" />

        {/* Subtle pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        {/* Content */}
        <div className="relative z-10 max-w-md px-12 text-center">
          <Link href="/" className="inline-block mb-12">
            <Image
              src="/logos/main-logo.svg"
              alt="SHAZ"
              width={160}
              height={60}
              className="invert brightness-200 w-32 h-auto"
            />
          </Link>

          <h1 className="text-3xl xl:text-4xl font-bold text-white mb-4 tracking-tight">
            Luxury Kashmiri Shawls
            <br />
            <span className="text-[#D4A373] font-normal">& Heritage Attire</span>
          </h1>

          <p className="text-neutral-300 text-sm leading-relaxed mb-8">
            Discover 100% pure Kashmiri wool shawls with artisanal paisley
            borders crafted for warmth and timeless elegance across Bangladesh.
          </p>

          {/* Trust indicators */}
          <div className="flex items-center justify-center gap-8 text-neutral-600">
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-300">100%</div>
              <div className="text-xs uppercase tracking-wider mt-1">
                Authentic
              </div>
            </div>
            <div className="w-px h-10 bg-neutral-800" />
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-300">COD</div>
              <div className="text-xs uppercase tracking-wider mt-1">
                Nationwide
              </div>
            </div>
            <div className="w-px h-10 bg-neutral-800" />
            <div className="text-center">
              <div className="text-2xl font-bold text-neutral-300">7-Day</div>
              <div className="text-xs uppercase tracking-wider mt-1">
                Returns
              </div>
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-black/50 to-transparent" />
      </div>

      {/* Right Panel — Auth Form */}
      <div className="flex-1 flex flex-col min-h-screen lg:min-h-0">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center justify-between px-5 py-4 border-b border-neutral-100">
          <Link href="/">
            <Image
              src="/logos/main-logo.svg"
              alt="SHAZ"
              width={80}
              height={40}
              className="w-16 h-auto"
            />
          </Link>
          <Link
            href="/"
            className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            ← Back to shop
          </Link>
        </div>

        {/* Form container */}
        <div className="flex-1 flex items-center justify-center px-5 py-10 sm:px-8 lg:px-12 xl:px-20">
          <div className="w-full max-w-110">{children}</div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 text-center text-xs text-neutral-400 border-t border-neutral-100">
          © {new Date().getFullYear()} SHAZ. All rights reserved.
        </div>
      </div>
    </div>
  );
}
