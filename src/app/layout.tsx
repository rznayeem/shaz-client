import type { Metadata } from "next";
import { Hind_Siliguri, Libre_Franklin } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const libreFranklin = Libre_Franklin({
  subsets: ["latin"],
  variable: "--font-sans",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bangla",
});

export const metadata: Metadata = {
  title: {
    default: "SHAZ — Luxury Kashmiri Shawls & Heritage Apparel",
    template: "%s | SHAZ",
  },
  description:
    "Discover SHAZ's 100% pure Kashmiri paisley border shawls, Kani weaves, and heritage winter wraps. Hand-loomed craftsmanship with fast nationwide delivery across Bangladesh.",
  keywords: [
    "shawl",
    "kashmiri shawl",
    "paisley shawl",
    "pashmina shawl",
    "winter chador",
    "Bangladesh",
    "men shawl",
    "women shawl",
    "SHAZ",
  ],
  authors: [{ name: "SHAZ" }],
  creator: "SHAZ",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  openGraph: {
    type: "website",
    locale: "en_BD",
    url: "https://shazbd.com",
    siteName: "SHAZ",
    title: "SHAZ — Luxury Kashmiri Shawls & Heritage Apparel",
    description:
      "Discover SHAZ's 100% pure Kashmiri paisley border shawls, Kani weaves, and heritage winter wraps.",
  },
};

import { Suspense } from "react";
import { GoogleTagManager } from "@next/third-parties/google";
import { Toaster } from "sonner";
import { GTMPageTracker } from "@/components/analytics/GTMPageTracker";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "GTM-533C9J3L";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        "font-sans",
        libreFranklin.variable,
        hindSiliguri.variable
      )}
      suppressHydrationWarning
    >
      <GoogleTagManager gtmId={GTM_ID} />
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Suspense fallback={null}>
          <GTMPageTracker />
        </Suspense>
        {children}
        <Toaster richColors position="top-right" closeButton />
      </body>
    </html>
  );
}
