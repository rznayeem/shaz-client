import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import {
  FaFacebookF,
  FaInstagram,
  FaRegCommentDots,
  FaTiktok,
} from 'react-icons/fa';
import Container from '../global/Container';

const socialLinks = [
  {
    icon: <FaFacebookF size={20} />,
    href: 'https://www.facebook.com/shazbd',
    label: 'Facebook',
  },
  {
    icon: <FaInstagram size={22} />,
    href: 'https://www.instagram.com/shazbd',
    label: 'Instagram',
  },
  {
    icon: <FaRegCommentDots size={22} />,
    href: 'https://wa.me/8801752375728',
    label: 'WhatsApp Message',
  },
  {
    icon: <FaTiktok size={20} />,
    href: 'https://www.tiktok.com/@shazbd',
    label: 'TikTok',
  },
];

const informationLinks = [
  { name: 'ABOUT US', href: '/about' },
  { name: 'BLOG', href: '/blogs' },
  { name: 'PRIVACY POLICY', href: '/privacy-policy' },
  { name: 'SHIPPING POLICY', href: '/shipping-policy' },
  { name: 'REFUND POLICY', href: '/refund-policy' },
  { name: 'CONTACT US', href: '/contact' },
];

const shopByLinks = [
  { name: 'KASHMIRI SHAWLS', href: '/shop/mens/kashmiri-shawl' },
  { name: 'PAISLEY BORDER SHAWLS', href: '/shop/mens/paisley-shawl' },
  { name: 'KANI WEAVE SHAWLS', href: '/shop/mens/kani-shawl' },
  { name: 'HERITAGE WRAPS', href: '/shop/womens/kashmiri-shawl' },
  { name: 'NEW ARRIVALS', href: '/shop/new-arrival' },
];

export function Footer() {
  return (
    <footer className="bg-[#1E0E0C] text-white">
      <Container>
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 pt-12 pb-12 lg:pt-16 lg:pb-16">
          {/* Column 1: Brand */}
          <div className="flex flex-col">
            <Link href="/" prefetch={true} className="inline-block">
              <Image
                src="/logos/main-logo.svg"
                alt="SHAZ"
                width={160}
                height={40}
                className="w-36 sm:w-44 h-auto object-contain brightness-0 invert"
              />
            </Link>

            <div className="mt-6 sm:mt-8 flex flex-col gap-0.5">
              <p className="font-medium text-[#E6E6E6] leading-[160%] text-[14px] sm:text-[16px]">
                Dhaka, Bangladesh
              </p>
              <p className="font-medium text-[#E6E6E6] leading-[160%] text-[14px] sm:text-[16px]">
                Luxury Kashmiri Shawls & Heritage Attire
              </p>
              <Link
                href="https://maps.app.goo.gl/"
                target="_blank"
                className="text-[#D4A373] leading-[160%] hover:underline text-[14px] sm:text-[16px]"
              >
                Open the Maps
              </Link>
            </div>

            <div className="mt-5 sm:mt-6 flex flex-col gap-0.5">
              <a
                href="mailto:shazbd@gmail.com"
                className="text-[#E6E6E6] leading-[160%] hover:text-white transition-colors font-medium text-[14px] sm:text-[16px]"
              >
                shazbd@gmail.com
              </a>
              <a
                href="tel:+8801752375728"
                className="text-[#E6E6E6] leading-[160%] hover:text-white transition-colors font-medium text-[14px] sm:text-[16px]"
              >
                +880 1752-375728
              </a>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-2.5 mt-5 sm:mt-6">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-11 h-11 sm:w-12.5 sm:h-12.5 rounded-full border border-[#D4A373] flex items-center justify-center text-[#D4A373] hover:bg-[#54231F] hover:border-[#54231F] hover:text-white transition-colors shrink-0"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Links wrapper: 2 columns on mobile for compact readability, contents on sm+ so desktop grid is unchanged */}
          <div className="grid grid-cols-2 gap-6 sm:contents">
            {/* Column 2: Information */}
            <div>
              <h3 className="font-semibold leading-normal uppercase text-[#D4A373] mb-4 sm:mb-6 text-[16px] sm:text-[18px]">
                INFORMATION
              </h3>
              <ul className="flex flex-col gap-3 sm:gap-3.5">
                {informationLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-2 text-[12px] sm:text-[13px] text-[#E6E6E6] hover:text-white transition-colors uppercase font-medium"
                    >
                      <span className="bg-[#D4A373] w-3.5 sm:w-4.5 h-px shrink-0"></span>
                      <span className="line-clamp-1">{link.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Shop By */}
            <div>
              <h3 className="font-semibold leading-normal uppercase text-[#D4A373] mb-4 sm:mb-6 text-[16px] sm:text-[18px]">
                SHOP BY
              </h3>
              <ul className="flex flex-col gap-3 sm:gap-3.5">
                {shopByLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-2 text-[12px] sm:text-[13px] text-[#E6E6E6] hover:text-white transition-colors uppercase font-medium"
                    >
                      <span className="bg-[#D4A373] w-3.5 sm:w-4.5 h-px shrink-0"></span>
                      <span className="line-clamp-1">{link.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 4: Newsletter */}
          <div className="sm:col-span-2 lg:col-span-1">
            <h3 className="font-semibold leading-normal uppercase text-[#D4A373] mb-3 sm:mb-4 text-[16px] sm:text-[18px]">
              NEWSLETTER
            </h3>
            <p className="text-[13px] text-[#E6E6E6] leading-[160%] mb-4">
              Subscribe for new Kashmiri shawl arrivals and seasonal offers.
            </p>

            {/* Email Input */}
            <div className="flex items-center bg-[#331B18] rounded-full p-1.5 w-full mt-2 max-w-md border border-[#54231F]/60">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 bg-transparent px-4 sm:px-5 py-2 text-[14px] sm:text-[15px] text-white placeholder:text-[#B89F9A] outline-none min-w-0"
              />
              <button
                type="button"
                aria-label="Subscribe"
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center bg-[#54231F] text-white hover:bg-[#3D1815] transition-colors shrink-0 cursor-pointer"
              >
                <ArrowUpRight
                  size={20}
                  className="sm:w-5.5 sm:h-5.5"
                  strokeWidth={1.5}
                />
              </button>
            </div>

            <p className="mt-4 text-[12px] text-[#9E8883] leading-[160%] max-w-md">
              By clicking subscribe, you agree to the{' '}
              <Link
                href="/terms"
                className="underline hover:text-white transition-colors"
              >
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link
                href="/privacy-policy"
                className="underline hover:text-white transition-colors"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[#3A201D] py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[12px] sm:text-[13px] text-[#B89F9A] leading-normal text-center md:text-left">
            ©2026 SHAZ. All Rights Reserved.
          </p>

          {/* Payment Methods - Flex wrap ensures no horizontal overflow on mobile */}
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2.5 sm:gap-3">
            {/* Mastercard */}
            <div className="w-11 sm:w-12.5 h-7 sm:h-8 bg-white rounded flex items-center justify-center shrink-0 shadow-xs">
              <svg
                width="26"
                height="16"
                className="sm:w-7.5 sm:h-4.5"
                viewBox="0 0 30 18"
                fill="none"
              >
                <circle cx="11" cy="9" r="8" fill="#EB001B" />
                <circle cx="19" cy="9" r="8" fill="#F79E1B" />
                <path
                  d="M15 2.8a8 8 0 0 1 0 12.4A8 8 0 0 1 15 2.8z"
                  fill="#FF5F00"
                />
              </svg>
            </div>

            {/* Visa */}
            <div className="w-11 sm:w-12.5 h-7 sm:h-8 bg-white rounded flex items-center justify-center shrink-0 shadow-xs">
              <span className="text-[#1A1F71] font-bold italic text-[11px] sm:text-[13px]">
                VISA
              </span>
            </div>

            {/* bKash */}
            <div className="w-11 sm:w-12.5 h-7 sm:h-8 bg-white rounded flex items-center justify-center shrink-0 shadow-xs">
              <span className="text-[#E2136E] text-[10px] sm:text-[11px] font-bold">
                bKash
              </span>
            </div>

            {/* Nagad */}
            <div className="w-11 sm:w-12.5 h-7 sm:h-8 bg-white rounded flex items-center justify-center shrink-0 shadow-xs">
              <span className="text-[#F6921E] text-[10px] sm:text-[11px] font-bold">
                Nagad
              </span>
            </div>

            {/* Cash on Delivery */}
            <div className="border border-[#555] rounded px-3 sm:px-4 py-1 sm:py-1.5 shrink-0">
              <span className="text-[11px] sm:text-[12px] text-white whitespace-nowrap font-medium">
                Cash on Delivery
              </span>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
