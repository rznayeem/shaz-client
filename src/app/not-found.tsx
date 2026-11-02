import Link from 'next/link';
import { ArrowLeft, ShoppingBag } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <span className="text-8xl font-black text-gray-200 tracking-tighter select-none">
        404
      </span>
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-4">
        Page Not Found
      </h1>
      <p className="text-gray-500 max-w-md mt-2 text-sm sm:text-base">
        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-black text-white text-sm font-medium hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-gray-300 text-gray-900 text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          <ShoppingBag size={16} />
          Explore Shop
        </Link>
      </div>
    </div>
  );
}
