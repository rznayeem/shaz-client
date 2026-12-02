'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ArrowRight,
  ArrowDown,
  Minus,
  Plus,
  Loader2,
  MapPin,
  User,
  Phone,
  FileText,
  PhoneCall,
  ShoppingBag,
  Check,
  Ruler,
  Palette,
  ShieldCheck,
  Truck,
  RefreshCw,
  Sparkles,
  Layers,
  Star,
  MessageCircle,
  BadgeCheck,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import Container from '@/components/global/Container';
import { useCartStore } from '@/store/cartStore';
import { createOrderAction } from '@/actions/orderActions';
import { checkProductStockAction } from '@/actions/productActions';
import { normalizeSizeChart } from '@/lib/sizeChart';
import {
  getDetectedOrderSource,
  resolveOrderProductRef,
  trackViewItem,
  trackAddToCart,
  trackBeginCheckout,
  trackAddShippingInfo,
  trackContactClick,
} from '@/lib/gtm';
import { STORE_CONTACT, buildStoreWhatsAppHref } from '@/constant/CONTACT';
import type { ProductDetail } from '@/types/productDetail';
import type { Product } from '@/types/product';

interface KidsProductLandingPageProps {
  product: ProductDetail;
  relatedProducts?: Product[];
}

// Bangladesh Standard Kids Clothing Sizes (Age + Tag Size)
const BD_KIDS_SIZE_META: Record<
  string,
  { ageBn: string; tagBn: string; tagNum: string }
> = {
  '2-3 Yrs (20)': { ageBn: '২–৩ বছর', tagBn: 'সাইজ ২০', tagNum: '20' },
  '3-4 Yrs (22)': { ageBn: '৩–৪ বছর', tagBn: 'সাইজ ২২', tagNum: '22' },
  '5-6 Yrs (24)': { ageBn: '৫–৬ বছর', tagBn: 'সাইজ ২৪', tagNum: '24' },
  '7-8 Yrs (26)': { ageBn: '৭–৮ বছর', tagBn: 'সাইজ ২৬', tagNum: '26' },
  '9-10 Yrs (28)': { ageBn: '৯–১০ বছর', tagBn: 'সাইজ ২৮', tagNum: '28' },
  '11-12 Yrs (30)': { ageBn: '১১–১২ বছর', tagBn: 'সাইজ ৩০', tagNum: '30' },
};

// 4 refined hand-drawn wavy-sided SVG paths for colorful feature cards (calibrated gentle amplitude)
const ORGANIC_CARD_PATHS = [
  'M 26,9 C 88,3 152,13 216,7 C 260,3 288,13 292,42 C 297,112 288,192 293,268 C 296,308 278,327 244,330 C 176,335 110,325 38,331 C 12,333 5,312 8,274 C 13,196 4,116 10,44 C 13,18 18,11 26,9 Z',
  'M 28,8 C 96,14 166,4 236,9 C 276,12 292,26 291,58 C 287,132 296,204 290,280 C 287,314 268,330 234,328 C 164,323 96,334 34,328 C 11,325 6,304 9,266 C 14,190 5,118 9,46 C 11,20 17,7 28,8 Z',
  'M 25,10 C 92,4 170,13 244,7 C 278,4 293,20 292,54 C 288,126 296,206 291,278 C 288,312 270,331 236,330 C 166,326 94,335 30,328 C 10,325 5,305 8,268 C 13,195 6,118 10,46 C 12,21 16,12 25,10 Z',
  'M 30,8 C 100,13 176,4 246,10 C 280,13 293,28 292,62 C 288,136 296,210 291,282 C 288,315 266,332 232,329 C 160,324 90,334 30,329 C 10,327 6,306 8,270 C 13,192 5,116 10,44 C 12,19 19,7 30,8 Z',
];

// Gentle calibrated organic outline paths for review cards (400x320, minimal inset so text never crowds)
const ORGANIC_OUTLINE_PATHS = [
  'M 30,10 C 132,4 256,14 366,8 C 388,7 394,20 393,48 C 389,134 396,216 392,286 C 390,308 376,313 348,311 C 236,305 124,315 32,310 C 12,309 6,294 8,266 C 13,184 5,104 10,38 C 12,18 18,11 30,10 Z',
  'M 28,9 C 134,14 260,5 368,10 C 389,11 395,24 392,52 C 388,138 395,218 391,288 C 388,309 372,313 344,311 C 232,304 120,314 30,309 C 11,307 6,290 8,262 C 14,180 6,100 10,36 C 12,17 18,8 28,9 Z',
  'M 28,11 C 130,5 254,13 364,8 C 386,7 394,19 393,48 C 390,132 396,212 392,284 C 390,307 374,313 346,311 C 234,306 122,314 32,309 C 12,308 6,292 8,264 C 13,182 5,104 10,40 C 12,19 18,12 28,11 Z',
];

// High-resolution gentle organic border path for large containers (Size Table & Direct Order Form)
// Curve inset stays <= 10/1000 so strokes stay crisp with non-scaling-stroke and never pinch corners
const LARGE_ORGANIC_FRAME_PATH =
  'M 42,8 C 220,2 410,13 610,6 C 780,1 895,11 958,8 C 984,7 993,22 992,48 C 989,220 996,420 991,680 C 990,730 980,750 952,752 C 770,757 570,746 370,753 C 200,758 100,748 44,752 C 18,754 8,736 9,704 C 13,520 5,320 10,62 C 11,24 19,9 42,8 Z';

// 4 Core Colorful Feature Cards (minimalistic, non-repetitive, kids-clothing focused)
const KIDS_FEATURE_CARDS = [
  {
    fill: '#FF745C',
    title: 'মাখন-নরম কটন ফেব্রিক',
    desc: '১০০% স্কিন-ফ্রেন্ডলি ও বাতাস চলাচল উপযোগী কটন-ব্লেন্ড কাপড়—বাচ্চার কোমল ত্বকে কোনো র‍্যাশ বা অস্বস্তি হয় না।',
    iconType: 'fabric',
  },
  {
    fill: '#2EE09B',
    title: 'রঙ ও প্রিন্টের গ্যারান্টি',
    desc: 'উন্নত ডাইং ও এক্সপোর্ট-গ্রেড ফিনিশিংয়ের কারণে বারবার ধোয়ার পরও রঙ ও প্রিন্ট থাকে নতুনের মতো উজ্জ্বল।',
    iconType: 'colorlock',
  },
  {
    fill: '#FFD166',
    title: 'বাংলাদেশি পারফেক্ট ফিট',
    desc: '২–১২ বছর বয়সী বাংলাদেশি সোনামণিদের স্ট্যান্ডার্ড মাপ (সাইজ ২০–৩০) ও নরম ইলাস্টিক কোমর ডিজাইন।',
    iconType: 'fit',
  },
  {
    fill: '#BCEE55',
    title: 'ড্রেস দেখে পেমেন্ট (COD)',
    desc: 'অগ্রিম ১ টাকাও দিতে হবে না! ডেলিভারি ম্যানের সামনে পোশাক হাতে পেয়ে চেক করে তারপর মূল্য পরিশোধ করুন।',
    iconType: 'cod',
  },
];

// 6-item Minimalist "What We Offer" Specification & Guarantee Grid (clean Lucide icons)
const WHAT_WE_OFFER_ITEMS = [
  {
    title: '১০০% স্কিন-ফ্রেন্ডলি ফেব্রিক',
    desc: 'বাংলাদেশের আবহাওয়ায় বাচ্চার সংবেদনশীল ত্বকের জন্য সারাদিন আরামদায়ক ও শ্বাসপ্রশ্বাসযোগ্য।',
    bg: '#FFE8EC',
    iconColor: '#E11D48',
    Icon: Sparkles,
  },
  {
    title: '২-পিস কমপ্লিট কম্বো সেট',
    desc: 'ম্যাচিং টপ এবং প্যান্ট একসাথে—আলাদা করে মিলিয়ে কেনার ঝামেলা ছাড়াই পরিপূর্ণ লুক।',
    bg: '#E0F4FE',
    iconColor: '#0284C7',
    Icon: Layers,
  },
  {
    title: 'এক্সপোর্ট-গ্রেড সেলাই ও ফিনিশিং',
    desc: 'ডাবল-স্টিচিং ও আল্ট্রা-সফট কোমরের ইলাস্টিক, যা বাচ্চাদের সারাদিনের ছোটাছুটিতেও টেকসই।',
    bg: '#FEF3C7',
    iconColor: '#D97706',
    Icon: ShieldCheck,
  },
  {
    title: 'বাংলাদেশি বয়সভিত্তিক সাইজ',
    desc: '২ বছর থেকে ১২ বছর বয়সী বাচ্চাদের জন্য ৬টি নিখুঁত সাইজ (২০–৩০), স্পষ্ট ইঞ্চি মাপসহ।',
    bg: '#DCFCE7',
    iconColor: '#059669',
    Icon: Ruler,
  },
  {
    title: '৭ দিনের সহজ সাইজ এক্সচেঞ্জ',
    desc: 'সাইজ ছোট বা বড় হলে কোনো ঝামেলা ছাড়াই ডেলিভারির ৭ দিনের মধ্যে পরিবর্তন করে নিতে পারবেন।',
    bg: '#F3E8FF',
    iconColor: '#7C3AED',
    Icon: RefreshCw,
  },
  {
    title: 'সারা বাংলাদেশে ক্যাশ অন ডেলিভারি',
    desc: '৬৪ জেলায় দ্রুত হোম ডেলিভারি—ঢাকায় ১–২ দিন এবং ঢাকার বাইরে ২–৪ দিনের মধ্যে হাতে পাবেন।',
    bg: '#FFEDD5',
    iconColor: '#EA580C',
    Icon: Truck,
  },
];

// 3 Verified Parent Reviews
const PARENT_REVIEWS = [
  {
    name: 'ফারজানা আক্তার',
    role: '৫ বছরের মেয়ের মা • উত্তরা, ঢাকা',
    avatarBg: '#FF6448',
    borderColor: '#F299B1',
    comment:
      'আমার ৫ বছরের মেয়ের জন্য ল্যাভেন্ডার কালারটা (সাইজ ২৪) নিয়েছি। মাশাআল্লাহ ছবির চেয়েও বাস্তবে কাপড়টা অনেক বেশি সফট এবং প্রিমিয়াম! ডেলিভারি ম্যানের সামনে চেক করে নিয়েছি।',
  },
  {
    name: 'তানভীর আহমেদ',
    role: '৭ বছরের মেয়ের বাবা • চট্টগ্রাম',
    avatarBg: '#7C99EE',
    borderColor: '#44B6E8',
    comment:
      'লাল রঙের সেটটা অর্ডার করেছিলাম আমার মেয়ের জন্মদিনের জন্য। সেলাই ও ফিনিশিং একদম এক্সপোর্ট কোয়ালিটির। বারবার ধোয়ার পরেও রঙ একদম নতুনের মতো আছে।',
  },
  {
    name: 'নুসরাত জাহান',
    role: 'দুই সন্তানের মা • জিন্দাবাজার, সিলেট',
    avatarBg: '#FBBF24',
    borderColor: '#F5C451',
    comment:
      'বাচ্চাদের ড্রেস অনলাইনে কিনলে সাইজ নিয়ে ভয় থাকে, কিন্তু এদের বয়স অনুযায়ী সাইজ চার্টটা একদম নিখুঁত। ৭–৮ বছরের সাইজ ২৬ আমার মেয়ের গায়ে একদম সুন্দর ফিট হয়েছে!',
  },
];

// Custom Kids-Clothing Sticker Illustrations (authentic apparel themes)
function StickerIllustration({ type }: { type: string }) {
  switch (type) {
    case 'fabric':
      return (
        <svg viewBox="0 0 100 90" className="w-20 h-18 mx-auto mb-4" aria-hidden="true">
          <path
            d="M18,48 C14,24 32,12 54,14 C76,16 88,30 84,54 C82,72 66,80 46,78 C24,76 20,66 18,48 Z"
            fill="#FFFFFF"
          />
          {/* Cute Kid Top / T-shirt Silhouette */}
          <path
            d="M36 28 L43 24 Q50 30 57 24 L64 28 L72 38 L64 44 L61 40 L61 65 L39 65 L39 40 L36 44 L28 38 Z"
            fill="#FFE4E6"
            stroke="#0D1B3E"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Little Heart on Chest */}
          <path
            d="M50 48 C50 48 44 44 44 40.5 C44 38.5 46 37.5 47.5 38.5 C48.8 39.2 49.5 40.3 50 41 C50.5 40.3 51.2 39.2 52.5 38.5 C54 37.5 56 38.5 56 40.5 C56 44 50 48 50 48 Z"
            fill="#FF6448"
          />
          {/* Softness Sparkle */}
          <path d="M74 22 L76 26 L80 28 L76 30 L74 34 L72 30 L68 28 L72 26 Z" fill="#FFBE0B" />
        </svg>
      );
    case 'colorlock':
      return (
        <svg viewBox="0 0 100 90" className="w-20 h-18 mx-auto mb-4" aria-hidden="true">
          <path
            d="M20,46 C18,22 36,10 58,14 C80,18 88,36 82,58 C76,76 58,82 38,78 C22,74 22,62 20,46 Z"
            fill="#FFFFFF"
          />
          {/* Color Palette Swatch Fan */}
          <circle cx="50" cy="46" r="22" fill="#FFF7ED" stroke="#0D1B3E" strokeWidth="2.4" />
          <circle cx="42" cy="39" r="5" fill="#FF6448" stroke="#0D1B3E" strokeWidth="1.6" />
          <circle cx="56" cy="37" r="5" fill="#A855F7" stroke="#0D1B3E" strokeWidth="1.6" />
          <circle cx="61" cy="50" r="5" fill="#38BDF8" stroke="#0D1B3E" strokeWidth="1.6" />
          <circle cx="46" cy="54" r="5" fill="#FACC15" stroke="#0D1B3E" strokeWidth="1.6" />
          <path d="M73 20 L75 24 L79 26 L75 28 L73 32 L71 28 L67 26 L71 24 Z" fill="#05D586" />
        </svg>
      );
    case 'fit':
      return (
        <svg viewBox="0 0 100 90" className="w-20 h-18 mx-auto mb-4" aria-hidden="true">
          <circle cx="50" cy="45" r="33" fill="#FFFFFF" />
          {/* Happy Kid Face */}
          <circle cx="50" cy="44" r="19" fill="#FDE68A" stroke="#0D1B3E" strokeWidth="2.4" />
          <path
            d="M32 39 C35 24 65 24 68 39 C61 34 39 34 32 39 Z"
            fill="#1E293B"
            stroke="#0D1B3E"
            strokeWidth="1.8"
          />
          <circle cx="43.5" cy="44" r="2.2" fill="#0D1B3E" />
          <circle cx="56.5" cy="44" r="2.2" fill="#0D1B3E" />
          <circle cx="39" cy="48.5" r="3" fill="#FDA4AF" opacity="0.7" />
          <circle cx="61" cy="48.5" r="3" fill="#FDA4AF" opacity="0.7" />
          <path
            d="M44 51 Q50 56 56 51"
            stroke="#0D1B3E"
            strokeWidth="2.3"
            fill="none"
            strokeLinecap="round"
          />
          {/* Mini Size Tag */}
          <rect
            x="62"
            y="54"
            width="22"
            height="13"
            rx="4"
            fill="#38BDF8"
            stroke="#0D1B3E"
            strokeWidth="2"
          />
          <line x1="67" y1="60.5" x2="79" y2="60.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 100 90" className="w-20 h-18 mx-auto mb-4" aria-hidden="true">
          <path
            d="M18,48 C14,24 34,12 56,14 C78,16 88,32 82,56 C78,74 60,80 42,78 C22,76 20,64 18,48 Z"
            fill="#FFFFFF"
          />
          {/* Delivery Box + Verified Check Shield */}
          <path
            d="M30 35 L50 25 L70 35 L70 59 L50 69 L30 59 Z"
            fill="#FEF3C7"
            stroke="#0D1B3E"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M30 35 L50 45 L70 35 M50 45 L50 69" stroke="#0D1B3E" strokeWidth="2.2" />
          <circle cx="67" cy="56" r="12" fill="#10B981" stroke="#0D1B3E" strokeWidth="2.2" />
          <path
            d="M62 56 L65.5 59.5 L72.5 52.5"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

// Illustrated Parent Avatar
function ParentAvatarIllustration({ index, bg }: { index: number; bg: string }) {
  return (
    <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0 drop-shadow-2xs" aria-hidden="true">
      <circle cx="28" cy="28" r="26" fill={bg} />
      {index === 0 && (
        <>
          <path d="M14 48c3-10 25-10 28 0" fill="#B91C1C" />
          <path d="M16 28c0-9 5-15 12-15s12 6 12 15c0 5-2 8-4 9H20c-2-1-4-4-4-9z" fill="#3B1D11" />
          <circle cx="28" cy="28" r="8" fill="#F6AD55" />
          <circle cx="25" cy="27" r="1.2" fill="#1A202C" />
          <circle cx="31" cy="27" r="1.2" fill="#1A202C" />
          <path d="M26 31q2 2 4 0" stroke="#1A202C" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </>
      )}
      {index === 1 && (
        <>
          <path d="M14 48c3-10 25-10 28 0" fill="#EA580C" />
          <circle cx="28" cy="28" r="8.5" fill="#C05621" />
          <path d="M19 24c2-6 16-6 18 0l4 2H19z" fill="#2563EB" />
          <circle cx="25" cy="28" r="1.2" fill="#FFF" />
          <circle cx="31" cy="28" r="1.2" fill="#FFF" />
        </>
      )}
      {index === 2 && (
        <>
          <path d="M14 48c3-10 25-10 28 0" fill="#D97706" />
          <circle cx="28" cy="28" r="8.5" fill="#FBD38D" />
          <path d="M20 23c2-7 14-7 16 0" fill="#92400E" />
          <circle cx="25" cy="27" r="1.2" fill="#1A202C" />
          <circle cx="31" cy="27" r="1.2" fill="#1A202C" />
          <path d="M26 31q2 2 4 0" stroke="#1A202C" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export default function KidsProductLandingPage({
  product,
  relatedProducts = [],
}: KidsProductLandingPageProps) {
  const router = useRouter();
  const addItem = useCartStore(state => state.addItem);

  const colors = useMemo(
    () =>
      product.colors && product.colors.length > 0
        ? product.colors
        : [{ name: 'Default', labelBn: 'ডিফল্ট কালার', hex: '#9B7EDE', image: product.image }],
    [product.colors, product.image],
  );

  const sizes = useMemo(
    () =>
      product.sizes && product.sizes.length > 0
        ? product.sizes
        : [
            '2-3 Yrs (20)',
            '3-4 Yrs (22)',
            '5-6 Yrs (24)',
            '7-8 Yrs (26)',
            '9-10 Yrs (28)',
            '11-12 Yrs (30)',
          ],
    [product.sizes],
  );

  const allImages = useMemo(
    () =>
      Array.from(
        new Set(
          [
            product.image,
            ...(product.images || []),
            ...colors.map(c => c.image).filter(Boolean),
          ].filter(Boolean) as string[],
        ),
      ),
    [product.image, product.images, colors],
  );

  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(
    sizes[1] || sizes[0] || '3-4 Yrs (22)',
  );
  const selectedColor = colors[selectedColorIndex] || colors[0];
  const activeImage =
    selectedColor?.image || allImages[selectedColorIndex] || product.image;
  const [quantity, setQuantity] = useState(1);

  // Direct Order Form state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<'inside' | 'sub' | 'outside'>('inside');
  const [customerNotes, setCustomerNotes] = useState('');
  const [showNoteField, setShowNoteField] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Sticky Mobile CTA visibility (hides automatically when order form is in view)
  const [showStickyMobileBar, setShowStickyMobileBar] = useState(false);
  const initiateCheckoutTrackedRef = useRef(false);

  // Track GTM view_item (maps to Meta ViewContent + GA4 view_item)
  useEffect(() => {
    trackViewItem({
      id: product.slug || product.sku || product._id || product.title,
      name: product.title,
      category: product.category || 'kids',
      price: product.price,
    });
  }, [product._id, product.category, product.price, product.sku, product.slug, product.title]);

  useEffect(() => {
    const orderEl = document.getElementById('kids-direct-order-section');
    if (!orderEl) return;

    const handleScroll = () => {
      const scrolledPastHero = window.scrollY > 360;
      const rect = orderEl.getBoundingClientRect();
      const orderVisible = rect.top < window.innerHeight - 100 && rect.bottom > 100;
      setShowStickyMobileBar(scrolledPastHero && !orderVisible);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const hasVariants = Boolean(product.variants && product.variants.length > 0);

  const getSizeStock = (sizeName: string, colorName: string = selectedColor.name) => {
    if (!hasVariants) {
      return product.stock ?? 50;
    }
    const match = product.variants?.find(
      v =>
        v.color.trim().toLowerCase() === colorName.trim().toLowerCase() &&
        v.size.trim().toLowerCase() === sizeName.trim().toLowerCase(),
    );
    return match ? match.stock : 0;
  };

  const currentVariantStock = getSizeStock(selectedSize, selectedColor.name);
  const isOutOfStock = currentVariantStock <= 0;
  const effectiveQuantity =
    currentVariantStock > 0 ? Math.min(quantity, currentVariantStock) : 1;

  const handleSelectSize = (sizeName: string) => {
    setSelectedSize(sizeName);
    const szStock = getSizeStock(sizeName, selectedColor.name);
    if (szStock > 0 && quantity > szStock) {
      setQuantity(szStock);
    } else if (szStock <= 0) {
      setQuantity(1);
    }
  };

  const handleSelectColor = (index: number) => {
    setSelectedColorIndex(index);
    const chosen = colors[index];

    // Auto-select first available size if current size is sold out for this color
    let targetSize = selectedSize;
    if (chosen && hasVariants && getSizeStock(selectedSize, chosen.name) <= 0) {
      const firstAvailableSize = sizes.find(sz => getSizeStock(sz, chosen.name) > 0);
      if (firstAvailableSize) {
        targetSize = firstAvailableSize;
        setSelectedSize(firstAvailableSize);
      }
    }
    if (chosen) {
      const nextStock = getSizeStock(targetSize, chosen.name);
      if (nextStock > 0 && quantity > nextStock) {
        setQuantity(nextStock);
      } else if (nextStock <= 0) {
        setQuantity(1);
      }
    }
  };

  const fireInitiateCheckoutOnce = () => {
    if (initiateCheckoutTrackedRef.current) return;
    initiateCheckoutTrackedRef.current = true;
    trackBeginCheckout({
      checkoutType: 'kids_landing_direct',
      value: subtotal,
      items: [
        {
          item_id: product.slug || product.sku || product._id || product.title,
          item_name: product.title,
          item_brand: 'SHAZ',
          item_category: product.category || 'kids',
          item_variant: `${selectedColor.name} / ${selectedSize}`,
          price: product.price,
          quantity: effectiveQuantity,
        },
      ],
    });
  };

  const sizeChart = useMemo(
    () => normalizeSizeChart(product.sizeChart, product.title),
    [product.sizeChart, product.title],
  );

  const compactMeasurementSummary = useMemo(() => {
    if (!sizeChart) return null;
    return sizeChart.rows
      .slice(0, 3)
      .map(row => {
        const shortLabel = row.point.includes('বডি')
          ? 'বডি'
          : row.point.includes('টপ')
            ? 'টপ লম্বা'
            : row.point.includes('প্যান্ট')
              ? 'প্যান্ট লম্বা'
              : row.point.replace(/\(IN\)/gi, '').trim();
        return `${shortLabel}: ${row.values[selectedSize] ?? '—'}"`;
      })
      .join('  •  ');
  }, [sizeChart, selectedSize]);

  // Delivery rates
  const insideRate = product.deliveryRates?.isCustom
    ? (product.deliveryRates.insideDhaka ?? 80)
    : 80;
  const subRate = product.deliveryRates?.isCustom
    ? (product.deliveryRates.subDhaka ?? 100)
    : 100;
  const outsideRate = product.deliveryRates?.isCustom
    ? (product.deliveryRates.outsideDhaka ?? 130)
    : 130;

  const deliveryCharge =
    deliveryZone === 'inside'
      ? insideRate
      : deliveryZone === 'sub'
        ? subRate
        : outsideRate;

  const subtotal = product.price * effectiveQuantity;
  const totalPayable = subtotal + deliveryCharge;
  const savingsPerUnit =
    product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice - product.price
      : 0;
  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToOrderForm = () => scrollToSection('kids-direct-order-section');

  const whatsappOrderHref = useMemo(() => {
    const text = `আসসালামু আলাইকুম, আমি "${product.title}" (${selectedColor.labelBn || selectedColor.name}, সাইজ: ${selectedSize}, ${effectiveQuantity} পিস) অর্ডার করতে চাই।`;
    return buildStoreWhatsAppHref(text);
  }, [product.title, selectedColor.labelBn, selectedColor.name, selectedSize, effectiveQuantity]);

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error('এই কালার ও সাইজটি বর্তমানে স্টকে নেই। অনুগ্রহ করে অন্য সাইজ বেছে নিন।');
      return;
    }
    addItem({
      productId: product._id || product.id || product.slug,
      slug: product.slug,
      name: product.title,
      price: product.price,
      image: activeImage || product.image,
      color: selectedColor.name,
      size: selectedSize,
      quantity: effectiveQuantity,
      maxStock: Math.max(currentVariantStock, 1),
      deliveryRates: product.deliveryRates,
    });
    trackAddToCart({
      id: product.slug || product.sku || product._id || product.title,
      name: product.title,
      category: product.category || 'kids',
      variant: `${selectedColor.name} / ${selectedSize}`,
      price: product.price,
      quantity: effectiveQuantity,
    });
    toast.success(
      `${selectedColor.labelBn || selectedColor.name} (${selectedSize}) ব্যাগে যোগ করা হয়েছে!`,
    );
  };

  const handleDirectOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isOutOfStock) {
      toast.error('এই কালার ও সাইজটি বর্তমানে স্টকে নেই। অনুগ্রহ করে অন্য সাইজ বেছে নিন।');
      return;
    }

    const trimmedName = customerName.trim();
    const trimmedPhone = customerPhone.trim().replace(/\s+/g, '');
    const trimmedAddress = customerAddress.trim();

    if (!trimmedName) {
      toast.error('অনুগ্রহ করে আপনার নাম লিখুন');
      return;
    }
    if (!/^(\+?880|0)1[3-9]\d{8}$/.test(trimmedPhone)) {
      toast.error('সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন (যেমন: 017XXXXXXXX)');
      return;
    }
    if (trimmedAddress.length < 5) {
      toast.error('অনুগ্রহ করে আপনার সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন');
      return;
    }

    fireInitiateCheckoutOnce();
    trackAddShippingInfo({
      shippingTier:
        deliveryZone === 'inside'
          ? 'Inside Dhaka'
          : deliveryZone === 'sub'
            ? 'Sub-Dhaka'
            : 'Outside Dhaka',
      shippingCost: deliveryCharge,
      value: totalPayable,
      items: [
        {
          item_id: product.slug || product.sku || product._id || product.title,
          item_name: product.title,
          item_brand: 'SHAZ',
          item_category: product.category || 'kids',
          item_variant: `${selectedColor.name} / ${selectedSize}`,
          price: product.price,
          quantity: effectiveQuantity,
        },
      ],
    });
    setIsSubmittingOrder(true);
    try {
      // Pre-flight live stock validation to prevent overselling during Meta Ad bursts
      try {
        const stockRes = await checkProductStockAction(
          product.slug,
          selectedColor.name,
          selectedSize,
        );
        if (stockRes.data) {
          if (!stockRes.data.inStock) {
            toast.error('দুঃখিত! এই কালার ও সাইজটির স্টক এইমাত্র শেষ হয়ে গেছে।');
            setIsSubmittingOrder(false);
            return;
          }
          if (stockRes.data.stock < quantity) {
            toast.error(
              `দুঃখিত! এই সাইজের মাত্র ${stockRes.data.stock} পিস স্টকে আছে। পরিমাণ কমিয়ে অর্ডার করুন।`,
            );
            setQuantity(Math.max(1, stockRes.data.stock));
            setIsSubmittingOrder(false);
            return;
          }
        }
      } catch {
        // Non-blocking: server enforces authoritative atomic stock deduction inside transaction
      }

      // Map zone strictly to match shaz-server resolveShippingZone() rules
      const districtLabel =
        deliveryZone === 'inside'
          ? 'Dhaka'
          : deliveryZone === 'sub'
            ? 'Gazipur'
            : 'Outside City';

      const upazilaLabel =
        deliveryZone === 'inside'
          ? 'Dhaka City'
          : deliveryZone === 'sub'
            ? 'Sub-Dhaka (Gazipur/Narayanganj)'
            : 'Outside Dhaka';

      const productRef = resolveOrderProductRef(product._id, product.slug);

      const res = await createOrderAction({
        customer: {
          name: trimmedName,
          phone: trimmedPhone,
          address: trimmedAddress,
          district: districtLabel,
          upazila: upazilaLabel,
        },
        items: [
          {
            product: productRef,
            title: product.title,
            sku: product.sku || 'SHZ-KIDS',
            quantity: effectiveQuantity,
            unitPrice: product.price,
            color: selectedColor.name,
            size: selectedSize,
            image: activeImage || product.image,
          },
        ],
        financials: {
          subtotal,
          deliveryCharge,
          discount: 0,
          total: totalPayable,
        },
        payment: {
          method: 'COD',
          status: 'UNPAID',
        },
        source: getDetectedOrderSource(),
        customerNotes: customerNotes.trim() || undefined,
      });

      if (res.success) {
        const orderId = res.data?.orderId || res.data?._id || 'SHZ-KIDS-ORDER';
        toast.success('অভিনন্দন! আপনার অর্ডারটি সফলভাবে সম্পন্ন হয়েছে');
        router.push(`/checkout/success?orderId=${encodeURIComponent(orderId)}`);
      } else {
        toast.error(
          res.message || 'অর্ডার সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন বা কল করুন।',
        );
      }
    } catch {
      toast.error('অর্ডার সম্পন্ন করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।');
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="font-bangla min-h-screen bg-[#FFFDF7] text-[#0D1B3E] overflow-x-hidden pb-20 lg:pb-0">
      {/* Global SVG ClipPaths for Organic Wavy-Sided Photo Frames */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <clipPath id="organic-photo-clip-1" clipPathUnits="objectBoundingBox">
            <path d="M 0.06,0.025 C 0.32,0.006 0.68,0.032 0.93,0.015 C 0.98,0.012 0.994,0.048 0.986,0.13 C 0.97,0.42 0.994,0.68 0.982,0.90 C 0.974,0.97 0.925,0.992 0.85,0.988 C 0.56,0.97 0.30,0.994 0.075,0.982 C 0.022,0.978 0.008,0.925 0.016,0.83 C 0.03,0.55 0.008,0.28 0.02,0.10 C 0.025,0.045 0.04,0.03 0.06,0.025 Z" />
          </clipPath>
          <clipPath id="organic-photo-clip-2" clipPathUnits="objectBoundingBox">
            <path d="M 0.06,0.02 C 0.35,0.038 0.65,0.008 0.92,0.022 C 0.975,0.026 0.992,0.065 0.986,0.15 C 0.972,0.45 0.994,0.72 0.982,0.91 C 0.974,0.975 0.915,0.99 0.84,0.986 C 0.54,0.97 0.28,0.994 0.07,0.978 C 0.02,0.972 0.008,0.915 0.016,0.825 C 0.03,0.52 0.008,0.25 0.02,0.09 C 0.025,0.04 0.04,0.018 0.06,0.02 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 1: SCREEN-SIZED CONVERSION-FOCUSED HERO
         ═══════════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[100svh] flex flex-col justify-center pt-32 sm:pt-36 lg:pt-36 pb-24 sm:pb-32 lg:pb-34 bg-[#FFFDF7] overflow-hidden">
        <Container className="relative z-10 my-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT (6 cols): Eyebrow + Headline + Copy + Price + CTA + Trust Micro-Bar */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              {/* Wavy-Edged Cyan Eyebrow Badge */}
              <div className="relative inline-flex items-center justify-center px-6 py-2">
                <svg
                  viewBox="0 0 260 52"
                  preserveAspectRatio="none"
                  className="w-full h-full absolute inset-0 drop-shadow-xs"
                  aria-hidden="true"
                >
                  <path
                    d="M 14,5 C 55,1 95,8 135,4 C 175,1 215,7 248,4 C 256,4 258,12 257,26 C 255,39 257,47 246,48 C 205,51 165,45 125,49 C 85,51 45,45 12,48 C 4,49 2,41 3,26 C 5,13 5,6 14,5 Z"
                    fill="#00B9E8"
                  />
                </svg>
                <span className="relative z-10 text-white text-xs sm:text-[13px] font-bold tracking-wide">
                  সোনামণিদের স্পেশাল কালেকশন • ২–১২ বছর
                </span>
              </div>

              {/* Bold Display Headline */}
              <h1 className="text-[34px] sm:text-5xl xl:text-[54px] font-bold text-[#0D1B3E] leading-[1.18] tracking-tight">
                হাসি, খেলা ও আনন্দে
                <br />
                সোনামণির{' '}
                <span className="relative inline-block px-1">
                  <span className="relative z-10">নতুন সাজ!</span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1.5 left-0 right-0 h-3.5 sm:h-4 bg-[#C4F750]/85 rounded-xs -z-0"
                  />
                </span>
              </h1>

              {/* Clean Product Summary */}
              <p className="text-[15px] sm:text-[17px] text-[#4B5873] max-w-xl mx-auto lg:mx-0 leading-[1.75]">
                <strong className="text-[#0D1B3E] font-bold">{product.title}</strong> — ১০০% মাখন-নরম ও
                স্কিন-ফ্রেন্ডলি ফেব্রিকে তৈরি ২-পিস কম্বো সেট। সারাদিনের খেলাধুলা কিংবা দাওয়াতে
                সোনামণিকে রাখবে প্রাণবন্ত ও হাসিখুশি।
              </p>

              {/* Prominent Price + Savings Strip */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <span className="text-3xl sm:text-[36px] font-bold text-[#0D1B3E] tracking-tight">
                  ৳{product.price.toLocaleString()}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-base sm:text-lg text-slate-400 line-through font-medium">
                    ৳{product.originalPrice.toLocaleString()}
                  </span>
                )}
                {savingsPerUnit > 0 && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#047857] text-xs sm:text-[13px] font-bold">
                    সাশ্রয় ৳{savingsPerUnit.toLocaleString()} ({discountPercent}% ছাড়)
                  </span>
                )}
              </div>

              {/* Primary Wavy Coral CTA + Secondary Clean Link */}
              <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <button
                  type="button"
                  onClick={scrollToOrderForm}
                  className="group relative inline-flex items-center justify-center gap-2.5 px-8 py-4 text-white font-bold text-[15px] sm:text-base cursor-pointer hover:-translate-y-0.5 transition-transform"
                >
                  <svg
                    viewBox="0 0 220 60"
                    preserveAspectRatio="none"
                    className="w-full h-full absolute inset-0 drop-shadow-[0_12px_22px_rgba(255,100,72,0.34)]"
                    aria-hidden="true"
                  >
                    <path
                      d="M 22,5 C 75,2 145,8 198,5 C 212,4 217,15 216,30 C 214,45 210,54 196,55 C 140,58 80,52 24,55 C 9,56 3,45 4,30 C 6,15 10,6 22,5 Z"
                      fill="#FF6448"
                    />
                  </svg>
                  <span className="relative z-10">এখনই অর্ডার করুন</span>
                  <ArrowDown className="w-4 h-4 relative z-10 group-hover:translate-y-0.5 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('kids-color-gallery-section')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-[#DCE3EE] bg-white hover:border-[#0D1B3E] text-[#0D1B3E] text-sm sm:text-[15px] font-semibold transition-colors cursor-pointer"
                >
                  <span>সব কালার দেখুন</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Minimalist BD Conversion Trust Micro-Strip */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-[13px] font-semibold text-[#3B4861]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                  অগ্রিম ছাড়া অর্ডার (COD)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                  ড্রেস দেখে পেমেন্ট
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                  ৭ দিনে সাইজ এক্সচেঞ্জ
                </span>
              </div>
            </div>

            {/* RIGHT (6 cols): Balanced Floating Product Stage */}
            <div className="lg:col-span-6 relative flex flex-col items-center justify-center">
              {/* Soft Pastel Organic Backdrop Blob */}
              <svg
                viewBox="0 0 500 460"
                className="w-full max-w-[490px] absolute -z-0 opacity-95 pointer-events-none"
                aria-hidden="true"
              >
                <path
                  d="M 85,75 C 175,15 340,10 420,85 C 495,155 490,305 415,385 C 340,460 165,455 85,380 C 10,305 15,135 85,75 Z"
                  fill="#FFF0F4"
                />
              </svg>

              {/* Cute Smiling Sun Accent (Top Right) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 90 90"
                className="w-14 h-14 sm:w-18 sm:h-18 absolute -top-3 right-2 sm:right-6 z-20 pointer-events-none"
              >
                <circle cx="45" cy="45" r="21" fill="#FFD026" />
                <circle cx="39" cy="42" r="2" fill="#0D1B3E" />
                <circle cx="51" cy="42" r="2" fill="#0D1B3E" />
                <path
                  d="M41 48q4 4 8 0"
                  stroke="#0D1B3E"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M45 11v7M45 72v7M11 45h7M72 45h7M21 21l5 5M64 64l5 5M69 21l-5 5M26 64l-5 5"
                  stroke="#FFB300"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>

              {/* Soft Star Accent (Top Left) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 60 60"
                className="w-10 h-10 sm:w-12 sm:h-12 absolute top-3 left-4 sm:left-8 z-20 pointer-events-none"
              >
                <path
                  d="M30 6 L35 22 L52 24 L38 34 L42 50 L30 40 L18 50 L22 34 L8 24 L25 22 Z"
                  fill="#FFCB6B"
                />
              </svg>

              {/* Organic White-Framed Product Showcase */}
              <div className="relative z-10 w-full max-w-[360px] sm:max-w-[390px]">
                <div className="relative p-2.5 sm:p-3 bg-white/95 rounded-[34px] shadow-[0_22px_55px_rgba(13,27,62,0.10)] border border-[#F5EBF0]">
                  <div
                    style={{ clipPath: 'url(#organic-photo-clip-1)' }}
                    className="relative aspect-[3/4] w-full bg-[#FFF9FA] overflow-hidden"
                  >
                    <Image
                      key={activeImage}
                      src={activeImage}
                      alt={product.title}
                      fill
                      preload
                      quality={100}
                      sizes="(max-width: 768px) 100vw, 860px"
                      className="object-cover object-center transition-all duration-500"
                    />
                  </div>

                  {/* Verified Rating Floating Pill (replaces generic template block) */}
                  <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/95 backdrop-blur-xs border border-amber-100 shadow-[0_8px_24px_rgba(13,27,62,0.10)] absolute -bottom-3 -left-4 z-20">
                    <span className="w-7 h-7 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    </span>
                    <div className="leading-tight">
                      <div className="text-xs font-bold text-[#0D1B3E]">
                        {product.rating?.toFixed(1) || '4.9'}/5 রেটিং
                      </div>
                      <div className="text-[11px] font-medium text-[#5A657D]">
                        ৫,২০০+ খুশি অভিভাবক
                      </div>
                    </div>
                  </div>
                </div>

                {/* Interactive Color Switcher Pills under the Hero Image */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  {colors.map((c, idx) => {
                    const isSelected = idx === selectedColorIndex;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => handleSelectColor(idx)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-[13px] font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#0D1B3E] text-white shadow-sm ring-2 ring-[#0D1B3E]/15'
                            : 'bg-white text-[#0D1B3E] border border-slate-200 hover:border-[#0D1B3E]/60'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.labelBn || c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </Container>

        {/* Fluffy 2-Layer Meadow Green Scalloped Bottom Divider */}
        <div className="absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-none pointer-events-none">
          <svg
            viewBox="0 0 1440 110"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-12 sm:h-18 lg:h-22 block"
            preserveAspectRatio="none"
          >
            <path
              d="M0 72 C55 28, 120 28, 175 66 C225 18, 310 18, 365 66 C420 32, 495 32, 550 70 C610 16, 705 16, 765 66 C820 28, 900 28, 955 66 C1015 18, 1105 18, 1165 66 C1220 28, 1300 28, 1355 66 C1390 38, 1420 38, 1440 62 L1440 110 L0 110 Z"
              fill="#B9F05A"
            />
            <path
              d="M0 80 C45 42, 105 42, 150 76 C195 32, 275 32, 325 76 C375 44, 445 44, 495 78 C550 28, 640 28, 695 76 C745 42, 820 42, 870 76 C925 30, 1010 30, 1065 76 C1115 42, 1190 42, 1240 76 C1295 34, 1375 34, 1440 74 L1440 110 L0 110 Z"
              fill="#9CE237"
            />
          </svg>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 2: 4 COLORFUL ORGANIC WAVY FEATURE CARDS
         ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-20 sm:py-24 lg:py-28 bg-[#FFFDF7]">
        <Container>
          {/* Centered Heading with Lime Highlighter Bar */}
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#0D1B3E] leading-[1.24] tracking-tight">
              সোনামণির জন্য আমাদের{' '}
              <span className="relative inline-block px-1.5">
                <span className="relative z-10">ড্রেসের বিশেষত্ব</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 left-0 right-0 h-3 bg-[#C4F750] rounded-xs -z-0"
                />
              </span>
            </h2>
            <p className="text-[15px] sm:text-base text-[#52607A] mt-3.5 leading-[1.75]">
              বাংলাদেশের আবহাওয়া এবং বাচ্চাদের সংবেদনশীল ত্বকের কথা মাথায় রেখে প্রতিটি ড্রেস সর্বোচ্চ
              যত্নে তৈরি করা হয়েছে।
            </p>
          </div>

          {/* Clean 4-Card Colorful Organic Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {KIDS_FEATURE_CARDS.map((card, idx) => {
              const svgPath = ORGANIC_CARD_PATHS[idx % ORGANIC_CARD_PATHS.length];
              return (
                <div
                  key={card.title}
                  className="relative px-8 py-9 sm:py-10 text-center flex flex-col items-center justify-between min-h-[310px] hover:-translate-y-1.5 transition-transform duration-300"
                >
                  <svg
                    viewBox="0 0 300 340"
                    preserveAspectRatio="none"
                    className="w-full h-full absolute inset-0 -z-0 drop-shadow-[0_12px_26px_rgba(13,27,62,0.08)]"
                    aria-hidden="true"
                  >
                    <path d={svgPath} fill={card.fill} />
                  </svg>

                  <div className="relative z-10 w-full">
                    <StickerIllustration type={card.iconType} />
                    <h3 className="text-lg sm:text-[19px] font-bold text-[#0D1B3E] mb-2.5 leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-sm text-[#162238]/90 leading-[1.7] font-medium">
                      {card.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={scrollToOrderForm}
                    className="relative z-10 mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#0D1B3E] hover:translate-x-1 transition-transform cursor-pointer"
                  >
                    <span>অর্ডার করুন</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 3: BLUSH PINK STORY SECTION (PROPER SAFE WAVE PADDING)
         ═══════════════════════════════════════════════════════════════════ */}
      <section className="relative bg-[#FFF0F4] pt-24 sm:pt-32 lg:pt-36 pb-16 sm:pb-24 overflow-hidden">
        {/* Top Smooth S-Curve Wave from Cream into Blush Pink */}
        <div className="absolute top-0 left-0 right-0 w-full overflow-hidden leading-none pointer-events-none">
          <svg
            viewBox="0 0 1440 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-12 sm:h-18 lg:h-20 block"
            preserveAspectRatio="none"
          >
            <path
              d="M0 0 H1440 V28 C1180 82 920 -6 640 40 C360 82 180 18 0 50 V0 Z"
              fill="#FFFDF7"
            />
          </svg>
        </div>

        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center max-w-6xl mx-auto">
            {/* Left (6 cols): Organic White-Framed Product Photo + Paper Plane Doodle */}
            <div className="lg:col-span-6 relative pt-4">
              {/* Hand-drawn Paper Plane Doodle inside safe area */}
              <svg
                aria-hidden="true"
                viewBox="0 0 90 80"
                className="w-14 h-12 sm:w-18 sm:h-16 absolute -top-5 left-2 sm:left-4 z-20 text-[#0D1B3E]/85 pointer-events-none"
                fill="none"
              >
                <path
                  d="M25 28L78 10L56 60L44 38L25 28Z"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path d="M78 10L44 38" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M8 68 C 16 52, 32 56, 26 42"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeDasharray="3 3"
                  strokeLinecap="round"
                />
              </svg>

              {/* Clean White Organic Frame with balanced padding so outfit is never cut awkwardly */}
              <div className="relative p-4 sm:p-5 bg-white rounded-[32px] shadow-[0_18px_45px_rgba(13,27,62,0.08)] border border-white max-w-[440px] mx-auto">
                <div
                  style={{ clipPath: 'url(#organic-photo-clip-2)' }}
                  className="relative aspect-[3/4] w-full bg-[#FFF8FA] overflow-hidden"
                >
                  <Image
                    src={activeImage}
                    alt={product.title}
                    fill
                    quality={95}
                    sizes="(max-width: 1024px) 100vw, 860px"
                    className="object-cover object-center"
                  />
                </div>
              </div>
            </div>

            {/* Right (6 cols): Well-Scaled Bangla Story Copy + Quick Bullets + CTA */}
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/90 border border-pink-200/70 text-[#BE185D] text-xs font-bold">
                শিশুদের কোমল ত্বকের সর্বোচ্চ যত্ন
              </span>

              <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#0D1B3E] leading-[1.24] tracking-tight">
                বাচ্চাদের পোশাকে আরাম ও কোয়ালিটি কেন সবচেয়ে জরুরি?
              </h2>

              <p className="text-[15px] sm:text-[17px] text-[#475569] leading-[1.8]">
                শিশুদের ত্বক বড়দের তুলনায় অনেক বেশি সংবেদনশীল। সাধারণ খসখসে বা সিন্থেটিক কাপড়ে
                বাচ্চারা দ্রুত ঘেমে যায় এবং ত্বকে র‍্যাশ দেখা দেয়। তাই আমাদের এই ২-পিস সেটে ব্যবহার
                করা হয়েছে এক্সপোর্ট-গ্রেড সফট কটন-ব্লেন্ড ফেব্রিক।
              </p>

              <p className="text-[15px] sm:text-[17px] text-[#475569] leading-[1.8]">
                ঘরে পরা, বিকেলের খেলাধুলা কিংবা যেকোনো দাওয়াতে—আপনার সোনামণি থাকবে সারাদিন হাসিখুশি ও
                প্রাণবন্ত।
              </p>

              {/* 3 Quick Scannable Points */}
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-sm font-semibold text-[#0D1B3E]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6448] shrink-0" />
                  <span>ঘাম শুষে নেয়, গরম লাগে না</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6448] shrink-0" />
                  <span>কোমরে আল্ট্রা-সফট ইলাস্টিক</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6448] shrink-0" />
                  <span>ধোয়ার পরও রঙ নতুনের মতো</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6448] shrink-0" />
                  <span>ডেলিভারির সময় দেখে নেওয়ার সুযোগ</span>
                </li>
              </ul>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={scrollToOrderForm}
                  className="group relative inline-flex items-center justify-center gap-2 px-8 py-3.5 text-white font-bold text-sm sm:text-[15px] cursor-pointer hover:-translate-y-0.5 transition-transform"
                >
                  <svg
                    viewBox="0 0 210 54"
                    preserveAspectRatio="none"
                    className="w-full h-full absolute inset-0 drop-shadow-[0_10px_20px_rgba(255,100,72,0.32)]"
                    aria-hidden="true"
                  >
                    <path
                      d="M 20,5 C 70,1 140,8 192,4 C 204,3 208,14 206,27 C 204,41 200,49 188,50 C 135,53 75,47 22,50 C 7,51 2,41 4,27 C 6,13 9,6 20,5 Z"
                      fill="#FF6448"
                    />
                  </svg>
                  <span className="relative z-10">অর্ডার সেকশনে যান</span>
                  <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 3B: 5-LAYER OCEAN WAVE STATS BAND (WAVY TOP & WAVY BOTTOM!)
         ═══════════════════════════════════════════════════════════════════ */}
      <section className="relative bg-[#FFF0F4] overflow-hidden select-none">
        <div className="relative min-h-[300px] sm:min-h-[340px] flex items-center">
          {/* Full-bleed 5-layer Ocean Wave SVG with Smooth Wavy Bottom Cutout into #FFFDF7 */}
          <svg
            viewBox="0 0 1440 360"
            preserveAspectRatio="none"
            className="w-full h-full absolute inset-0 block"
            aria-hidden="true"
          >
            {/* Wave Layer 1: Top Bright Cyan Crest */}
            <path
              d="M0,44 C120,6 240,6 360,44 C480,82 600,82 720,44 C840,6 960,6 1080,44 C1200,82 1320,82 1440,44 L1440,360 L0,360 Z"
              fill="#53D3FF"
            />
            {/* Wave Layer 2: Calm Mid-Deep Sky Cyan Band (generous vertical center for text legibility) */}
            <path
              d="M0,96 C120,64 240,64 360,96 C480,128 600,128 720,96 C840,64 960,64 1080,96 C1200,128 1320,128 1440,96 L1440,360 L0,360 Z"
              fill="#3EC6F8"
            />
            {/* Wave Layer 3: Soft Aqua Band (sits cleanly below stats) */}
            <path
              d="M0,224 C120,196 240,196 360,224 C480,252 600,252 720,224 C840,196 960,196 1080,224 C1200,252 1320,252 1440,224 L1440,360 L0,360 Z"
              fill="#8CE4FF"
            />
            {/* Wave Layer 4: Pale Ice Blue Band */}
            <path
              d="M0,264 C120,238 240,238 360,264 C480,290 600,290 720,264 C840,238 960,238 1080,264 C1200,290 1320,290 1440,264 L1440,360 L0,360 Z"
              fill="#B6EEFF"
            />
            {/* Wave Layer 5: Softest Ice Crest */}
            <path
              d="M0,296 C120,272 240,272 360,296 C480,320 600,320 720,296 C840,272 960,272 1080,296 C1200,320 1320,320 1440,296 L1440,360 L0,360 Z"
              fill="#D4F5FF"
            />
            {/* Bottom Organic Wavy Mask transitioning cleanly into #FFFDF7 (eliminates straight cut!) */}
            <path
              d="M0,322 C120,296 240,348 360,322 C480,296 600,348 720,322 C840,296 960,348 1080,322 C1200,296 1320,348 1440,322 L1440,360 L0,360 Z"
              fill="#FFFDF7"
            />
          </svg>

          {/* Cute Purple Octopus Illustration on Left */}
          <svg
            aria-hidden="true"
            viewBox="0 0 80 80"
            className="hidden md:block w-14 h-14 lg:w-18 lg:h-18 absolute top-12 left-6 lg:left-14 z-10 pointer-events-none"
          >
            <ellipse cx="40" cy="30" rx="16" ry="15" fill="#B794F4" stroke="#2D1B4E" strokeWidth="2" />
            <circle cx="34" cy="24" r="1.8" fill="#E9D8FD" />
            <circle cx="44" cy="21" r="1.5" fill="#E9D8FD" />
            <circle cx="35" cy="30" r="2" fill="#2D1B4E" />
            <circle cx="45" cy="30" r="2" fill="#2D1B4E" />
            <path d="M37 34q3 3 6 0" stroke="#2D1B4E" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path
              d="M26 40c-8 6-6 16 2 14M33 43c-3 10 0 16 4 14M46 43c3 10 8 14 12 10M52 40c8 4 12 10 6 14"
              stroke="#B794F4"
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
            />
          </svg>

          {/* Cute Blue/Yellow Fish + 3 Bubbles on Top Right */}
          <svg
            aria-hidden="true"
            viewBox="0 0 110 95"
            className="hidden md:block w-20 h-18 lg:w-24 lg:h-22 absolute top-6 right-8 lg:right-24 z-10 pointer-events-none"
          >
            <circle cx="62" cy="18" r="5" fill="#38BDF8" stroke="#0D1B3E" strokeWidth="1.6" />
            <circle cx="78" cy="10" r="4.5" fill="#38BDF8" stroke="#0D1B3E" strokeWidth="1.6" />
            <circle cx="76" cy="30" r="6" fill="#38BDF8" stroke="#0D1B3E" strokeWidth="1.6" />
            <path
              d="M28 58c10-14 32-14 42 0-10 14-32 14-42 0z"
              fill="#2563EB"
              stroke="#0D1B3E"
              strokeWidth="2"
            />
            <polygon points="28,58 14,48 16,68" fill="#FFD026" stroke="#0D1B3E" strokeWidth="2" />
            <circle cx="58" cy="55" r="2.2" fill="#FFF" />
          </svg>

          {/* Cute Jellyfish safely positioned above the bottom wave curve */}
          <svg
            aria-hidden="true"
            viewBox="0 0 60 60"
            className="hidden lg:block w-12 h-12 absolute bottom-10 right-12 z-10 pointer-events-none"
          >
            <path
              d="M14 28c0-10 7-16 16-16s16 6 16 16H14z"
              fill="#818CF8"
              stroke="#1E1B4B"
              strokeWidth="2"
            />
            <circle cx="25" cy="22" r="1.5" fill="#FFF" />
            <circle cx="35" cy="22" r="1.5" fill="#FFF" />
            <path
              d="M20 28v14M26 28v16M34 28v16M40 28v14"
              stroke="#4338CA"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          {/* 4 Stats Counters Centered Cleanly inside the Calm Aqua Band */}
          <Container className="relative z-20 py-20 sm:py-24">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center max-w-4xl mx-auto">
              <div className="px-2">
                <div className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#0D1B3E] leading-none">
                  ৫,২০০+
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#0D1B3E]/90 mt-2">
                  খুশি অভিভাবক
                </div>
              </div>
              <div className="px-2">
                <div className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#0D1B3E] leading-none">
                  ২০–৩০
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#0D1B3E]/90 mt-2">
                  বয়সভিত্তিক সাইজ (২–১২ বছর)
                </div>
              </div>
              <div className="px-2">
                <div className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#0D1B3E] leading-none">
                  ৬৪ জেলা
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#0D1B3E]/90 mt-2">
                  সারা বাংলাদেশে ডেলিভারি
                </div>
              </div>
              <div className="px-2">
                <div className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#0D1B3E] leading-none">
                  ৭ দিন
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#0D1B3E]/90 mt-2">
                  সহজ সাইজ এক্সচেঞ্জ
                </div>
              </div>
            </div>
          </Container>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 4: "WHAT WE OFFER" MINIMALIST 2x3 GUARANTEE GRID
         ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-20 sm:py-24 lg:py-28 bg-[#FFFDF7]">
        <Container>
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#0D1B3E] leading-[1.24]">
              <span className="relative inline-block px-2">
                <span className="relative z-10">আমরা যা দিচ্ছি</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 left-0 right-0 h-3 bg-[#C4F750] rounded-xs -z-0"
                />
              </span>
            </h2>
            <p className="text-[15px] sm:text-base text-[#52607A] mt-3.5 leading-[1.75]">
              সোনামণির আরাম এবং অভিভাবকদের শতভাগ সন্তুষ্টির জন্য আমাদের বিশেষ সুবিধা
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-10 gap-y-9 max-w-5xl mx-auto">
            {WHAT_WE_OFFER_ITEMS.map(item => {
              const IconComp = item.Icon;
              return (
                <div key={item.title} className="flex items-start gap-4">
                  <div
                    style={{ backgroundColor: item.bg, color: item.iconColor }}
                    className="w-13 h-13 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs"
                  >
                    <IconComp className="w-6 h-6" strokeWidth={2.2} />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-[18px] font-bold text-[#0D1B3E] mb-1.5 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#52607A] leading-[1.7]">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 5: WAVY PASTEL GREEN COLOR GALLERY (SMOOTH TOP & BOTTOM WAVES)
         ═══════════════════════════════════════════════════════════════════ */}
      <section
        id="kids-color-gallery-section"
        className="relative pt-24 sm:pt-32 pb-24 sm:pb-32 bg-[#F2F8E4] overflow-hidden"
      >
        {/* Top Smooth Wave from Cream into Pastel Green */}
        <div className="absolute top-0 left-0 right-0 w-full overflow-hidden leading-none pointer-events-none">
          <svg
            viewBox="0 0 1440 60"
            fill="none"
            className="w-full h-10 sm:h-14 block"
            preserveAspectRatio="none"
          >
            <path d="M0 0 H1440 V20 C1080 62 360 -8 0 36 V0 Z" fill="#FFFDF7" />
          </svg>
        </div>

        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-12">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#0D1B3E] leading-[1.24]">
                <span className="relative inline-block px-1">
                  <span className="relative z-10">সবগুলো কালার</span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-0 right-0 h-3 bg-[#C4F750] rounded-xs -z-0"
                  />
                </span>{' '}
                এক নজরে ({colors.length}টি কালার)
              </h2>
              <p className="text-[15px] sm:text-base text-[#52607A] mt-2.5">
                যেকোনো কালারের ছবির ওপর ক্লিক করলে সেটি আপনার অর্ডারের জন্য সিলেক্ট হয়ে যাবে
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToOrderForm}
              className="relative self-start sm:self-auto inline-flex items-center justify-center gap-2 px-7 py-3 text-white text-sm font-bold cursor-pointer hover:-translate-y-0.5 transition-transform"
            >
              <svg
                viewBox="0 0 180 48"
                preserveAspectRatio="none"
                className="w-full h-full absolute inset-0 drop-shadow-xs"
                aria-hidden="true"
              >
                <path
                  d="M 16,4 C 60,1 120,7 164,4 C 175,3 178,12 176,24 C 174,36 171,43 160,44 C 115,47 65,41 18,44 C 6,45 2,36 4,24 C 6,12 8,5 16,4 Z"
                  fill="#FF6448"
                />
              </svg>
              <span className="relative z-10">অর্ডার সেকশনে যান</span>
            </button>
          </div>

          <div
            className={`grid gap-7 lg:gap-8 ${
              colors.length === 1
                ? 'grid-cols-1 max-w-md mx-auto'
                : colors.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto'
                  : 'grid-cols-1 sm:grid-cols-3'
            }`}
          >
            {colors.map((color, idx) => {
              const imgUrl = color.image || allImages[idx] || product.image;
              const isSelected = idx === selectedColorIndex;
              const clipId =
                idx % 2 === 0 ? 'url(#organic-photo-clip-1)' : 'url(#organic-photo-clip-2)';
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => {
                    handleSelectColor(idx);
                    scrollToOrderForm();
                  }}
                  className="group text-left cursor-pointer hover:-translate-y-1.5 transition-transform duration-300"
                >
                  {/* Clean White Organic Frame */}
                  <div
                    className={`p-2.5 bg-white rounded-[30px] shadow-[0_14px_34px_rgba(13,27,62,0.07)] transition-all ${
                      isSelected ? 'ring-2 ring-[#FF6448]' : 'border border-white'
                    }`}
                  >
                    <div
                      style={{ clipPath: clipId }}
                      className="relative aspect-[3/4] w-full bg-[#FAFBF7] overflow-hidden"
                    >
                      <Image
                        src={imgUrl}
                        alt={`${product.title} - ${color.name}`}
                        fill
                        quality={95}
                        sizes="(max-width: 768px) 100vw, 640px"
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                      {isSelected && (
                        <span className="absolute top-4 right-4 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FF6448] text-white text-xs font-bold shadow-xs">
                          <Check className="w-3.5 h-3.5" /> নির্বাচিত
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between px-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-5 h-5 rounded-full border-2 border-white shadow-xs shrink-0"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="text-base sm:text-[17px] font-bold text-[#0D1B3E]">
                        {color.labelBn || color.name}
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-[#FF6448] group-hover:underline">
                      এই কালার নিন →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </Container>

        {/* Bottom Smooth Wave from Pastel Green into Warm Peach Strip */}
        <div className="absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-none pointer-events-none">
          <svg
            viewBox="0 0 1440 60"
            fill="none"
            className="w-full h-10 sm:h-14 block"
            preserveAspectRatio="none"
          >
            <path d="M0 36 C420 -8 1020 62 1440 20 V60 H0 Z" fill="#FFE6B8" />
          </svg>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 6: WARM PEACH ASSURANCE STRIP (SMOOTH BOTTOM WAVE)
         ═══════════════════════════════════════════════════════════════════ */}
      <section className="relative pt-10 sm:pt-12 pb-20 sm:pb-24 bg-[#FFE6B8] overflow-hidden">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 max-w-5xl mx-auto">
            {[
              {
                fill: '#A3E635',
                textClass: 'text-[#0D1B3E]',
                title: '১০০% ক্যাশ অন ডেলিভারি',
                sub: 'ড্রেস হাতে পেয়ে দেখে পেমেন্ট করুন',
              },
              {
                fill: '#FFC64B',
                textClass: 'text-[#0D1B3E]',
                title: '৭ দিনের সহজ এক্সচেঞ্জ',
                sub: 'সাইজ ছোট-বড় হলে দ্রুত পরিবর্তনযোগ্য',
              },
              {
                fill: '#FF6B52',
                textClass: 'text-white',
                title: 'দ্রুততম হোম ডেলিভারি',
                sub: 'ঢাকায় ১–২ দিন, ঢাকার বাইরে ২–৪ দিন',
              },
            ].map(pill => (
              <div
                key={pill.title}
                className={`relative px-7 py-5 flex items-center gap-3.5 ${pill.textClass}`}
              >
                <svg
                  viewBox="0 0 320 88"
                  preserveAspectRatio="none"
                  className="w-full h-full absolute inset-0 drop-shadow-xs"
                  aria-hidden="true"
                >
                  <path
                    d="M 22,5 C 105,2 215,8 298,5 C 312,4 316,18 315,44 C 313,70 308,82 294,83 C 210,85 105,79 24,83 C 9,84 4,70 5,44 C 7,18 10,6 22,5 Z"
                    fill={pill.fill}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <CheckCircle2 className="w-6 h-6 shrink-0 relative z-10" />
                <div className="relative z-10 leading-snug">
                  <div className="text-[15px] font-bold">{pill.title}</div>
                  <div className="text-xs font-medium opacity-90 mt-0.5">{pill.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </Container>

        {/* Smooth Bottom Wave into Cream */}
        <div className="absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-none pointer-events-none">
          <svg
            viewBox="0 0 1440 60"
            fill="none"
            className="w-full h-10 sm:h-14 block"
            preserveAspectRatio="none"
          >
            <path d="M0 24 C360 64 1080 -8 1440 34 V60 H0 Z" fill="#FFFDF7" />
          </svg>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 7: INTERACTIVE BD SIZE GUIDE (GENEROUS SAFE BORDER PADDING)
         ═══════════════════════════════════════════════════════════════════ */}
      {sizeChart && (
        <section id="kids-size-chart-section" className="py-20 sm:py-24 lg:py-28 bg-[#FFFDF7]">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left (5 cols): Checklist + SHAZ KIDS Blocks */}
              <div className="lg:col-span-5 space-y-6">
                <h2 className="text-3xl sm:text-4xl font-bold text-[#0D1B3E] leading-[1.24]">
                  বাংলাদেশি বাচ্চাদের জন্য{' '}
                  <span className="relative inline-block px-1">
                    <span className="relative z-10">পারফেক্ট সাইজ গাইড</span>
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 left-0 right-0 h-3 bg-[#C4F750] rounded-xs -z-0"
                    />
                  </span>
                </h2>

                <ul className="space-y-3.5 text-[15px] font-semibold text-[#1E293B]">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00B9E8] shrink-0 mt-0.5" />
                    <span>২–৩ বছর থেকে ১১–১২ বছর (স্ট্যান্ডার্ড সাইজ ২০–৩০)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00B9E8] shrink-0 mt-0.5" />
                    <span>ইঞ্চিতে বডি, টপ লম্বা ও প্যান্টের নিখুঁত মাপ</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00B9E8] shrink-0 mt-0.5" />
                    <span>বাচ্চার স্বাস্থ্য একটু ভালো হলে ১ সাইজ বড় অর্ডার করুন</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00B9E8] shrink-0 mt-0.5" />
                    <span>টেবিলের যেকোনো সাইজে ক্লিক করে সরাসরি সিলেক্ট করুন</span>
                  </li>
                </ul>

                {/* Playful Brand Letter Blocks */}
                <div className="pt-2 flex flex-col gap-2.5 select-none" aria-hidden="true">
                  <div className="flex items-center gap-2.5">
                    <span className="w-10 h-10 rounded-xl bg-[#FF856D] text-white font-bold text-lg flex items-center justify-center rotate-[-5deg] shadow-xs">
                      S
                    </span>
                    <span className="w-10 h-10 rounded-xl bg-[#53D2FF] text-white font-bold text-lg flex items-center justify-center rotate-[4deg] shadow-xs">
                      H
                    </span>
                    <span className="w-10 h-10 rounded-xl bg-[#BCEE55] text-[#0D1B3E] font-bold text-lg flex items-center justify-center rotate-[-3deg] shadow-xs">
                      A
                    </span>
                    <span className="w-10 h-10 rounded-xl bg-[#2EE09B] text-white font-bold text-lg flex items-center justify-center rotate-[5deg] shadow-xs">
                      Z
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 pl-6">
                    <span className="w-10 h-10 rounded-xl bg-[#7CC6FE] text-white font-bold text-lg flex items-center justify-center rotate-[4deg] shadow-xs">
                      K
                    </span>
                    <span className="w-10 h-10 rounded-xl bg-[#FF6448] text-white font-bold text-lg flex items-center justify-center rotate-[-4deg] shadow-xs">
                      I
                    </span>
                    <span className="w-10 h-10 rounded-xl bg-[#FFD166] text-[#0D1B3E] font-bold text-lg flex items-center justify-center rotate-[3deg] shadow-xs">
                      D
                    </span>
                    <span className="w-10 h-10 rounded-xl bg-[#F299B1] text-white font-bold text-lg flex items-center justify-center rotate-[-5deg] shadow-xs">
                      S
                    </span>
                  </div>
                </div>
              </div>

              {/* Right (7 cols): Interactive Size Table inside Calibrated Wavy Blue Outline with Safe Padding */}
              <div className="lg:col-span-7 relative p-6 sm:p-9 lg:p-10">
                <svg
                  viewBox="0 0 1000 760"
                  preserveAspectRatio="none"
                  className="w-full h-full absolute inset-0 drop-shadow-[0_14px_34px_rgba(13,27,62,0.06)]"
                  aria-hidden="true"
                >
                  <path
                    d={LARGE_ORGANIC_FRAME_PATH}
                    fill="#FFFFFF"
                    stroke="#5CC3EC"
                    strokeWidth="2.4"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>

                <div className="relative z-10 overflow-x-auto rounded-2xl border border-sky-100">
                  <table className="w-full text-left border-collapse min-w-[480px]">
                    <thead>
                      <tr className="bg-[#EBF8FF] text-[#0D1B3E] border-b border-sky-100">
                        <th className="py-3.5 px-4 text-xs sm:text-[13px] font-bold">
                          মাপ (ইঞ্চি)
                        </th>
                        {sizeChart.columns.map(col => {
                          const isSelected = col === selectedSize;
                          const meta = BD_KIDS_SIZE_META[col];
                          return (
                            <th
                              key={col}
                              onClick={() => setSelectedSize(col)}
                              className={`py-3.5 px-3 text-center text-xs sm:text-[13px] font-bold cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-[#00B9E8] text-white'
                                  : 'hover:bg-sky-100/70'
                              }`}
                            >
                              <div>{meta ? meta.ageBn : col}</div>
                              <div
                                className={`text-[11px] font-semibold mt-0.5 ${
                                  isSelected ? 'text-white/90' : 'text-sky-700'
                                }`}
                              >
                                {meta ? meta.tagBn : col}
                              </div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-100/80 text-xs sm:text-[13px]">
                      {sizeChart.rows.map(row => (
                        <tr key={row.point} className="hover:bg-sky-50/40">
                          <td className="py-3.5 px-4 font-bold text-[#0D1B3E] bg-sky-50/25">
                            {row.point}
                          </td>
                          {sizeChart.columns.map(col => {
                            const isSelected = col === selectedSize;
                            return (
                              <td
                                key={col}
                                onClick={() => setSelectedSize(col)}
                                className={`py-3.5 px-3 text-center font-semibold cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#E6FAFC] text-[#0E7490] font-bold'
                                    : 'text-[#334155]'
                                }`}
                              >
                                {row.values[col] ?? '—'}&quot;
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {sizeChart.notes && (
                  <p className="relative z-10 mt-4 text-xs sm:text-[13px] text-[#52607A] leading-relaxed">
                    * {sizeChart.notes}
                  </p>
                )}
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 8: VERIFIED PARENT REVIEWS (CALIBRATED WAVY OUTLINES)
         ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-20 sm:py-24 lg:py-28 bg-[#FFFDF7]">
        <Container>
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#0D1B3E] leading-[1.24]">
              <span className="relative inline-block px-2">
                <span className="relative z-10">সম্মানিত অভিভাবকদের মতামত</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 left-0 right-0 h-3 bg-[#C4F750] rounded-xs -z-0"
                />
              </span>
            </h2>
            <p className="text-[15px] sm:text-base text-[#52607A] mt-3.5 leading-[1.75]">
              সারা বাংলাদেশের হাজারো বাবা-মা তাঁদের সোনামণির জন্য আমাদের পোশাকের ওপর আস্থা রেখেছেন।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8 max-w-6xl mx-auto">
            {PARENT_REVIEWS.map((rev, i) => (
              <div
                key={rev.name}
                className="relative px-8 py-9 sm:px-9 sm:py-10 flex flex-col justify-between transition-transform hover:-translate-y-1"
              >
                <svg
                  viewBox="0 0 400 320"
                  preserveAspectRatio="none"
                  className="w-full h-full absolute inset-0"
                  aria-hidden="true"
                >
                  <path
                    d={ORGANIC_OUTLINE_PATHS[i % ORGANIC_OUTLINE_PATHS.length]}
                    fill="#FFFFFF"
                    stroke={rev.borderColor}
                    strokeWidth="2.2"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>

                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[...Array(5)].map((_, s) => (
                        <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#047857] bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      <BadgeCheck className="w-3.5 h-3.5" /> ভেরিফায়েড ক্রেতা
                    </span>
                  </div>

                  <p className="text-sm sm:text-[15px] text-[#334155] leading-[1.8]">
                    “{rev.comment}”
                  </p>
                </div>

                <div className="relative z-10 flex items-center gap-3.5 pt-5 mt-5 border-t border-slate-100">
                  <ParentAvatarIllustration index={i} bg={rev.avatarBg} />
                  <div>
                    <h3 className="text-[15px] sm:text-base font-bold text-[#0D1B3E] leading-snug">
                      {rev.name}
                    </h3>
                    <p className="text-xs font-medium text-[#5A657D] mt-0.5">{rev.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 9: DEDICATED DIRECT ORDER SECTION (CLEAN SAFE PADDING + HIGH BD CONVERSION)
         ═══════════════════════════════════════════════════════════════════ */}
      <section
        id="kids-direct-order-section"
        className="pt-20 sm:pt-24 pb-16 sm:pb-22 bg-[#FFF0F4] relative overflow-hidden scroll-mt-16"
      >
        {/* Top Smooth Wave into Order Section */}
        <div className="absolute top-0 left-0 right-0 w-full overflow-hidden leading-none pointer-events-none">
          <svg
            viewBox="0 0 1440 60"
            fill="none"
            className="w-full h-9 sm:h-14 block"
            preserveAspectRatio="none"
          >
            <path d="M0 0 H1440 V22 C1080 64 360 -6 0 38 V0 Z" fill="#FFFDF7" />
          </svg>
        </div>

        <Container>
          {/* Outer Organic Pink Frame sized for clean single-viewport checkout with safe border clearance */}
          <div className="max-w-6xl mx-auto relative px-5 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-11">
            <svg
              viewBox="0 0 1000 760"
              preserveAspectRatio="none"
              className="w-full h-full absolute inset-0 drop-shadow-[0_24px_60px_rgba(13,27,62,0.09)]"
              aria-hidden="true"
            >
              <path
                d={LARGE_ORGANIC_FRAME_PATH}
                fill="#FFFFFF"
                stroke="#F299B1"
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            <div className="relative z-10">
              {/* Compact Editorial Header */}
              <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-7">
                <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#00B9E8] text-white text-xs sm:text-[13px] font-bold mb-2.5 shadow-2xs">
                  <ShieldCheck className="w-4 h-4" />
                  ১০০% ক্যাশ অন ডেলিভারি • অগ্রিম ১ টাকাও লাগবে না
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0D1B3E] leading-[1.25]">
                  কালার ও সাইজ সিলেক্ট করে{' '}
                  <span className="relative inline-block px-1.5">
                    <span className="relative z-10">অর্ডার সম্পন্ন করুন</span>
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 left-0 right-0 h-3 bg-[#C4F750] rounded-xs -z-0"
                    />
                  </span>
                </h2>
              </div>

              <form
                onSubmit={handleDirectOrderSubmit}
                className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start"
              >
                {/* LEFT COLUMN (6 cols): Horizontal Product Card + Compact Color Swatches + Size Picker */}
                <div className="lg:col-span-6 flex flex-col gap-4">
                  {/* Compact Horizontal Selected Product Summary Card */}
                  <div className="rounded-2xl bg-[#FFFDF9] p-3.5 sm:p-4 border border-[#EFE6D8] flex items-center gap-4">
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-white border border-slate-100 shrink-0 shadow-2xs">
                      <Image
                        key={activeImage}
                        src={activeImage}
                        alt={product.title}
                        fill
                        sizes="112px"
                        className="object-cover object-center transition-all duration-300"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      <h3 className="text-[15px] sm:text-base font-bold text-[#0D1B3E] leading-snug line-clamp-2">
                        {product.title}
                      </h3>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="text-xl sm:text-2xl font-bold text-[#FF6448]">
                            ৳{product.price.toLocaleString()}
                          </span>
                          {product.originalPrice && product.originalPrice > product.price && (
                            <span className="text-xs sm:text-sm text-slate-400 line-through font-medium">
                              ৳{product.originalPrice.toLocaleString()}
                            </span>
                          )}
                          {savingsPerUnit > 0 && (
                            <span className="text-xs font-bold text-[#047857] bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
                              সাশ্রয় ৳{savingsPerUnit.toLocaleString()}
                            </span>
                          )}
                        </div>

                        {/* Inline Quantity Stepper */}
                        <div className="inline-flex items-center border border-slate-200 bg-white rounded-xl p-0.5 shrink-0 shadow-2xs">
                          <button
                            type="button"
                            onClick={() => setQuantity(q => Math.max(1, q - 1))}
                            className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-[#0D1B3E] cursor-pointer transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center font-bold text-sm text-[#0D1B3E]">
                            {effectiveQuantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setQuantity(q => Math.min(currentVariantStock || 10, q + 1))
                            }
                            className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-[#0D1B3E] cursor-pointer transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 1. Compact Visual Color Switcher (Full Bangla visibility, half the vertical bulk) */}
                  <div className="rounded-2xl bg-[#FFFDF9] p-4 border border-[#EFE6D8] space-y-3">
                    <div className="flex items-center justify-between gap-2 text-sm font-bold text-[#0D1B3E]">
                      <span className="inline-flex items-center gap-2">
                        <Palette className="w-4 h-4 text-[#FF6448]" />
                        ১. পছন্দের কালার সিলেক্ট করুন
                      </span>
                      <span className="text-[13px] font-bold text-[#FF6448]">
                        {selectedColor.labelBn || selectedColor.name}
                      </span>
                    </div>

                    <div
                      className={`grid gap-2.5 ${
                        colors.length === 1
                          ? 'grid-cols-1 max-w-[180px]'
                          : colors.length === 2
                            ? 'grid-cols-2'
                            : 'grid-cols-3'
                      }`}
                    >
                      {colors.map((c, idx) => {
                        const isSelected = idx === selectedColorIndex;
                        const thumb = c.image || allImages[idx] || product.image;
                        return (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => handleSelectColor(idx)}
                            className={`relative p-2 rounded-xl border-2 text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                              isSelected
                                ? 'border-[#FF6448] bg-[#FFF5F3] shadow-xs'
                                : 'border-slate-200/90 bg-white hover:border-pink-300'
                            }`}
                          >
                            {isSelected && (
                              <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#FF6448] text-white flex items-center justify-center shadow-xs">
                                <Check className="w-3 h-3" strokeWidth={3} />
                              </span>
                            )}
                            <div className="relative w-full h-18 sm:h-20 rounded-lg overflow-hidden bg-slate-50">
                              <Image
                                src={thumb}
                                alt={c.name}
                                fill
                                sizes="140px"
                                className="object-cover object-center"
                              />
                            </div>
                            <div className="flex items-center justify-center gap-1.5 pt-0.5">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10"
                                style={{ backgroundColor: c.hex }}
                              />
                              <span className="text-[13px] font-bold text-[#0D1B3E] leading-snug">
                                {c.labelBn || c.name}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Interactive Bangladesh Kids Size Switcher */}
                  <div className="rounded-2xl bg-[#FFFDF9] p-4 border border-[#EFE6D8] space-y-3">
                    <div className="flex items-center justify-between gap-2 text-sm font-bold text-[#0D1B3E]">
                      <span className="inline-flex items-center gap-2">
                        <Ruler className="w-4 h-4 text-[#00B9E8]" />
                        ২. বাচ্চার বয়স ও সাইজ সিলেক্ট করুন
                      </span>
                      <a
                        href="#kids-size-chart-section"
                        className="text-xs font-bold text-[#0284C7] hover:underline shrink-0"
                      >
                        সাইজ চার্ট দেখুন ↑
                      </a>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {sizes.map(sz => {
                        const isSelected = sz === selectedSize;
                        const szStock = getSizeStock(sz);
                        const szSoldOut = hasVariants && szStock <= 0;
                        const meta = BD_KIDS_SIZE_META[sz];
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => handleSelectSize(sz)}
                            className={`relative py-2 px-2.5 rounded-xl border-2 text-center transition-all cursor-pointer ${
                              isSelected
                                ? szSoldOut
                                  ? 'border-rose-400 bg-rose-50 text-[#0D1B3E] shadow-2xs'
                                  : 'border-[#00B9E8] bg-[#E8FAFE] text-[#0D1B3E] shadow-2xs'
                                : szSoldOut
                                  ? 'border-dashed border-slate-200 bg-slate-50/70 text-slate-400'
                                  : 'border-slate-200/90 bg-white text-[#334155] hover:border-sky-300'
                            }`}
                          >
                            <div className="text-[13px] font-bold leading-snug">
                              {meta ? meta.ageBn : sz}
                            </div>
                            <div
                              className={`text-[11px] font-semibold mt-0.5 ${
                                szSoldOut ? 'text-rose-500' : 'text-[#0E7490]'
                              }`}
                            >
                              {szSoldOut ? 'স্টক শেষ' : meta ? meta.tagBn : sz}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {compactMeasurementSummary && (
                      <div className="px-3 py-2 rounded-xl bg-white border border-sky-100 text-xs sm:text-[13px] font-semibold text-[#0D1B3E] flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5">
                          <Ruler className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                          {compactMeasurementSummary}
                        </span>
                        {isOutOfStock ? (
                          <span className="text-rose-600 font-bold inline-flex items-center gap-1 shrink-0">
                            <AlertCircle className="w-3.5 h-3.5" /> স্টক শেষ
                          </span>
                        ) : (
                          <span className="text-[#059669] font-bold inline-flex items-center gap-1 shrink-0">
                            <Check className="w-3.5 h-3.5" /> স্টকে আছে
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT COLUMN (6 cols): Compact Delivery Form + Bill + Primary CTA (Zero Blank Space!) */}
                <div className="lg:col-span-6 rounded-2xl bg-[#FFFDF9] p-4 sm:p-5 border border-[#EFE6D8] space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EFE6D8]">
                    <h3 className="text-base sm:text-lg font-bold text-[#0D1B3E]">
                      ৩. আপনার ডেলিভারি তথ্য দিন
                    </h3>
                    <span className="text-xs font-bold text-[#047857] bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                      অগ্রিম ছাড়া অর্ডার
                    </span>
                  </div>

                  {/* Name & Phone Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="kids-customer-name"
                        className="block text-[13px] font-bold text-[#0D1B3E] mb-1"
                      >
                        আপনার নাম *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          id="kids-customer-name"
                          type="text"
                          required
                          value={customerName}
                          onFocus={fireInitiateCheckoutOnce}
                          onChange={e => setCustomerName(e.target.value)}
                          placeholder="আপনার পূর্ণ নাম লিখুন"
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-slate-300/90 focus:border-[#FF6448] focus:ring-4 focus:ring-[#FF6448]/10 focus:outline-hidden text-sm font-medium transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="kids-customer-phone"
                        className="block text-[13px] font-bold text-[#0D1B3E] mb-1"
                      >
                        মোবাইল নাম্বার (১১ ডিজিট) *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          id="kids-customer-phone"
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={e => setCustomerPhone(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-slate-300/90 focus:border-[#FF6448] focus:ring-4 focus:ring-[#FF6448]/10 focus:outline-hidden text-sm font-medium transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Delivery Area Selector */}
                  <div>
                    <label className="block text-[13px] font-bold text-[#0D1B3E] mb-1.5">
                      ডেলিভারি এলাকা সিলেক্ট করুন *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        {
                          id: 'inside' as const,
                          label: 'ঢাকার ভেতরে',
                          rate: insideRate,
                          eta: '১–২ দিন',
                        },
                        {
                          id: 'sub' as const,
                          label: 'ঢাকা সাব-এরিয়া',
                          rate: subRate,
                          eta: '২–৩ দিন',
                        },
                        {
                          id: 'outside' as const,
                          label: 'ঢাকার বাইরে',
                          rate: outsideRate,
                          eta: '২–৪ দিন',
                        },
                      ].map(zone => {
                        const active = deliveryZone === zone.id;
                        return (
                          <button
                            key={zone.id}
                            type="button"
                            onClick={() => setDeliveryZone(zone.id)}
                            className={`px-2.5 py-2 rounded-xl border-2 text-left cursor-pointer transition-all ${
                              active
                                ? 'border-[#00B9E8] bg-[#E8FAFE] shadow-2xs'
                                : 'border-slate-200 bg-white hover:border-sky-300'
                            }`}
                          >
                            <div className="text-[13px] font-bold text-[#0D1B3E] leading-snug">
                              {zone.label}
                            </div>
                            <div className="flex items-baseline justify-between gap-1 mt-0.5">
                              <span className="text-sm font-bold text-[#0E7490]">
                                ৳{zone.rate}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500">
                                {zone.eta}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Address + Progressive-Disclosure Optional Note */}
                  <div className="space-y-2">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label
                          htmlFor="kids-customer-address"
                          className="block text-[13px] font-bold text-[#0D1B3E]"
                        >
                          সম্পূর্ণ ঠিকানা (বাসা/রোড, থানা, জেলা) *
                        </label>
                        {!showNoteField && (
                          <button
                            type="button"
                            onClick={() => setShowNoteField(true)}
                            className="text-xs font-bold text-[#0284C7] hover:underline cursor-pointer shrink-0"
                          >
                            + নোট যোগ করুন
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          id="kids-customer-address"
                          type="text"
                          required
                          value={customerAddress}
                          onChange={e => setCustomerAddress(e.target.value)}
                          placeholder="যেমন: বাসা ১২, রোড ৫, মিরপুর ১০, ঢাকা"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300/90 focus:border-[#FF6448] focus:ring-4 focus:ring-[#FF6448]/10 focus:outline-hidden text-sm font-medium transition-all"
                        />
                      </div>
                    </div>

                    {showNoteField && (
                      <div className="relative">
                        <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          id="kids-customer-notes"
                          type="text"
                          value={customerNotes}
                          onChange={e => setCustomerNotes(e.target.value)}
                          placeholder="বিশেষ কোনো নির্দেশনা থাকলে লিখুন (ঐচ্ছিক)"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300/90 focus:border-[#FF6448] focus:ring-4 focus:ring-[#FF6448]/10 focus:outline-hidden text-sm font-medium transition-all"
                        />
                      </div>
                    )}
                  </div>

                  {/* Compact Itemized Bill Summary */}
                  <div className="p-3.5 rounded-xl bg-white border border-[#EAE2D3] space-y-1.5 text-[13px]">
                    <div className="flex justify-between gap-2 font-medium text-slate-600">
                      <span>
                        {selectedColor.labelBn || selectedColor.name} •{' '}
                        {BD_KIDS_SIZE_META[selectedSize]?.ageBn || selectedSize} (
                        {effectiveQuantity} পিস)
                      </span>
                      <span className="font-bold text-[#0D1B3E] shrink-0">
                        ৳{subtotal.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 font-medium text-slate-600">
                      <span>ডেলিভারি চার্জ</span>
                      <span className="font-bold text-[#0D1B3E] shrink-0">
                        ৳{deliveryCharge.toLocaleString()}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline gap-2 text-[15px] sm:text-base font-bold text-[#0D1B3E]">
                      <span>সর্বমোট প্রদেয় (হাতে পেয়ে দিবেন)</span>
                      <span className="text-lg text-[#FF6448] shrink-0">
                        ৳{totalPayable.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Primary Wavy-Edged Confirm Order Button */}
                  <button
                    type="submit"
                    disabled={isSubmittingOrder || isOutOfStock}
                    className="relative w-full py-3.5 px-6 disabled:opacity-60 text-white font-bold text-base flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <svg
                      viewBox="0 0 360 60"
                      preserveAspectRatio="none"
                      className="w-full h-full absolute inset-0 drop-shadow-[0_10px_22px_rgba(255,100,72,0.36)]"
                      aria-hidden="true"
                    >
                      <path
                        d="M 22,5 C 120,1 240,8 338,4 C 352,3 357,15 356,30 C 354,45 349,54 335,55 C 235,58 125,52 24,55 C 9,56 3,45 4,30 C 6,15 10,6 22,5 Z"
                        fill={isOutOfStock ? '#94A3B8' : '#FF6448'}
                      />
                    </svg>
                    {isSubmittingOrder ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin relative z-10" />
                        <span className="relative z-10">অর্ডার প্রসেস হচ্ছে...</span>
                      </>
                    ) : isOutOfStock ? (
                      <>
                        <AlertCircle className="w-5 h-5 relative z-10" />
                        <span className="relative z-10">এই সাইজটি বর্তমানে স্টকে নেই</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5 relative z-10" />
                        <span className="relative z-10">
                          অর্ডার কনফার্ম করুন — ৳{totalPayable.toLocaleString()}
                        </span>
                      </>
                    )}
                  </button>

                  {/* Secondary Action Row: Add to Bag + Call + WhatsApp */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0D1B3E] font-bold text-xs sm:text-[13px] transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                      <span>ব্যাগে যোগ</span>
                    </button>

                    <a
                      href={STORE_CONTACT.telHref}
                      onClick={() =>
                        trackContactClick({
                          method: 'phone',
                          location: 'kids_landing_order_form',
                          productName: product.title,
                          productId: product.slug,
                          value: totalPayable,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100/80 text-sky-950 font-bold text-xs sm:text-[13px] transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      <span>কল করুন</span>
                    </a>

                    <a
                      href={whatsappOrderHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackContactClick({
                          method: 'whatsapp',
                          location: 'kids_landing_order_form',
                          productName: product.title,
                          productId: product.slug,
                          value: totalPayable,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 hover:bg-emerald-100 text-emerald-950 font-bold text-xs sm:text-[13px] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>হোয়াটসঅ্যাপ</span>
                    </a>
                  </div>

                  {/* Single-Line Checkout Guarantee Strip */}
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#475569]">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      পণ্য চেক করে পেমেন্ট
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      ৭ দিনে সহজ এক্সচেঞ্জ
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#FF6448] shrink-0" />
                      {STORE_CONTACT.phoneLocal}
                    </span>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </Container>
      </section>

      {/* Related Kids Products */}
      {relatedProducts.length > 0 && (
        <section className="py-16 bg-[#FFFDF7] border-t border-[#F1EAE0]">
          <Container>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0D1B3E]">
                সোনামণিদের আরও পছন্দের ড্রেস
              </h2>
              <Link
                href="/shop/kids"
                className="text-sm font-bold text-[#FF6448] hover:underline"
              >
                সবগুলো দেখুন →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedProducts.slice(0, 3).map(rel => (
                <Link
                  key={rel.slug}
                  href={`/product/${rel.slug}`}
                  className="group rounded-2xl border border-slate-200/80 hover:border-[#FF6448] bg-white p-3.5 transition-all flex items-center gap-4 shadow-2xs"
                >
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-50 shrink-0">
                    <Image
                      src={rel.image}
                      alt={rel.title}
                      fill
                      sizes="80px"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#0D1B3E] line-clamp-2 group-hover:text-[#FF6448] transition-colors leading-snug">
                      {rel.title}
                    </h3>
                    <div className="flex items-baseline gap-2 mt-1.5">
                      <span className="text-base font-bold text-[#FF6448]">
                        ৳{rel.price.toLocaleString()}
                      </span>
                      {rel.originalPrice && (
                        <span className="text-xs text-slate-400 line-through">
                          ৳{rel.originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Sticky Mobile Conversion Bar (Auto-hides when order section is in view) */}
      <div
        className={`lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 shadow-[0_-8px_28px_rgba(13,27,62,0.10)] transition-transform duration-300 ${
          showStickyMobileBar ? 'translate-y-0' : 'translate-y-full pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-[#0D1B3E]">
                ৳{product.price.toLocaleString()}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-slate-400 line-through">
                  ৳{product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>
            <div className="text-[11px] font-semibold text-[#059669]">
              ১০০% ক্যাশ অন ডেলিভারি
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToOrderForm}
            className="inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-full bg-[#FF6448] hover:bg-[#f25236] text-white text-sm font-bold shadow-[0_8px_18px_rgba(255,100,72,0.35)] cursor-pointer shrink-0"
          >
            <span>অর্ডার করুন</span>
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
