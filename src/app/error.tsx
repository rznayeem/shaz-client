'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application Error:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-14 h-14 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-4">
        <AlertCircle size={28} />
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
        Something went wrong
      </h1>
      <p className="text-gray-500 max-w-md mt-2 text-sm sm:text-base">
        An unexpected error occurred while processing your request. Please try again or return to the homepage.
      </p>

      {error?.digest && (
        <span className="text-xs font-mono text-gray-400 mt-2 bg-gray-100 px-2 py-1 rounded">
          Error ID: {error.digest}
        </span>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-black text-white text-sm font-medium hover:bg-gray-800 transition-colors cursor-pointer"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-gray-300 text-gray-900 text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          <Home size={16} />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
