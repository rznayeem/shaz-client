import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  Sparkles,
  ShieldCheck,
  Truck,
  RefreshCw,
  Scissors,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  Package,
  Layers,
  HeartHandshake,
  Award,
  Clock,
  Compass,
} from 'lucide-react';
import Container from '@/components/global/Container';

export const metadata: Metadata = {
  title: 'About Us | SHAZ — Luxury Kashmiri Shawls & Heritage Craftsmanship',
  description:
    'Discover the story behind SHAZ. We curate 100% pure export-quality Kashmiri shawls, Kani weaves, and artisanal paisley wraps with nationwide cash on delivery across Bangladesh.',
  openGraph: {
    title: 'About Us | SHAZ — Luxury Kashmiri Shawls & Heritage Craftsmanship',
    description:
      'Discover the story behind SHAZ. Combining pure Kashmiri wool, hand-woven paisley borders, and reliable nationwide delivery across all 64 districts.',
    images: ['/images/home/hero-image-1.png'],
  },
};

const STATS = [
  {
    value: '100%',
    label: 'Pure Kashmiri Wool',
    subtext: 'Export-quality softness & warmth',
    icon: HeartHandshake,
  },
  {
    value: '64',
    label: 'Districts Covered',
    subtext: 'Fast doorstep cash on delivery',
    icon: Truck,
  },
  {
    value: '2-Tier',
    label: 'In-House QC',
    subtext: 'Every shawl inspected before shipping',
    icon: ShieldCheck,
  },
  {
    value: '7-Day',
    label: 'Easy Exchanges',
    subtext: 'Guaranteed satisfaction peace of mind',
    icon: RefreshCw,
  },
];

const PILLARS = [
  {
    icon: Scissors,
    title: 'Pure Kashmiri Wool Curation',
    desc: 'We source export-grade Kashmiri wool and pashmina-touch yarns prized for their featherlight warmth, breathable insulation, and sumptuously soft hand-feel.',
  },
  {
    icon: Compass,
    title: 'Artisanal Paisley & Kani Borders',
    desc: 'Our signature shawls showcase intricate woven paisley medallions and Kani-inspired pallu borders that frame Panjabis, formal suits, and winter sarees with regal poise.',
  },
  {
    icon: Award,
    title: 'Direct-to-Connoisseur Luxury',
    desc: 'By partnering directly with heritage looms and eliminating excessive retail markups, SHAZ brings heirloom-worthy Kashmiri shawls to Bangladesh at honest, transparent prices.',
  },
  {
    icon: Package,
    title: 'Doorstep Inspection & Trust',
    desc: 'We respect every taka you spend. With trusted courier logistics across all 64 districts of Bangladesh, we offer cash on delivery and premium protective packaging.',
  },
];

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Fine Wool Selection',
    description:
      'We handpick high-grade Kashmiri wool fibers that prioritize natural warmth, ultra-soft drape, and long-lasting resilience.',
  },
  {
    step: '02',
    title: 'Jacquard & Kani Border Weaving',
    description:
      'Master weavers craft high-density paisley, floral, and medallion borders in rich mahogany, amber, and bronze tones.',
  },
  {
    step: '03',
    title: 'Soft Brushing & Fringe Finishing',
    description:
      'Each shawl is gently finished for a velvety touch and completed with neat hand-twisted fringe ends.',
  },
  {
    step: '04',
    title: 'Rigorous 2-Tier Quality Check',
    description:
      'Every single shawl undergoes strict weave-density checks, border inspection, and steam finishing before luxury boxing.',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white min-h-screen">
      {/* ── 1. Hero Section ── */}
      <section className="relative w-full border-b border-neutral-100 bg-linear-to-b from-neutral-50 via-white to-white pt-36 sm:pt-40 md:pt-44 lg:pt-48 pb-16 md:pb-24 overflow-hidden">
        {/* Subtle decorative background gradient glow */}
        <div
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-3/4 max-w-5xl h-80 bg-linear-to-br from-[#54231F]/10 via-[#F5F1E8]/40 to-transparent blur-3xl rounded-full"
          aria-hidden="true"
        />

        <Container className="relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            {/* Minimalist Clean Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center justify-center gap-2 text-xs font-medium text-neutral-500 mb-3"
            >
              <Link href="/" className="hover:text-black transition-colors">
                Home
              </Link>
              <span className="text-neutral-300">/</span>
              <span className="text-neutral-900 font-semibold">About Us</span>
            </nav>

            {/* Single Distinctive Luxury Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F5F1E8] border border-[#54231F]/20 text-[#54231F] text-[11px] font-bold uppercase tracking-widest mb-6 shadow-2xs">
              <Sparkles size={12} className="text-[#54231F]" />
              <span>Our Heritage & Craftsmanship</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-900 leading-[1.15]">
              Timeless Warmth & Regal{' '}
              <span className="text-[#54231F]">Kashmiri Shawl</span> Artistry
            </h1>

            <p className="mt-5 text-base sm:text-lg text-neutral-600 leading-relaxed max-w-2xl mx-auto">
              SHAZ was founded with a singular passion: to bring authentic,
              export-quality Kashmiri shawls and artisanal winter wraps to
              discerning customers across Bangladesh—combining centuries-old
              paisley weave traditions with effortless modern elegance.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#54231F] text-white text-sm font-semibold hover:bg-[#3D1815] transition-all active:scale-95 shadow-md shadow-[#54231F]/15"
              >
                <span>Explore Shawl Collection</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-neutral-300 bg-white text-neutral-800 text-sm font-semibold hover:bg-neutral-50 transition-all active:scale-95 shadow-2xs"
              >
                <span>Contact Our Team</span>
              </Link>
            </div>
          </div>

          {/* Visual Showcase Grid */}
          <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-12 gap-4 max-w-5xl mx-auto items-stretch">
            <div className="md:col-span-7 relative h-72 sm:h-96 rounded-3xl overflow-hidden shadow-lg border border-neutral-100 group">
              <Image
                src="/images/home/hero-image-1.png"
                alt="SHAZ luxury Kashmiri shawl collection"
                fill
                priority
                className="object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
                sizes="(max-width: 768px) 100vw, 60vw"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent flex items-end p-6">
                <div className="text-white">
                  <span className="text-xs uppercase font-bold tracking-widest text-amber-300">
                    Artisanal Heritage
                  </span>
                  <h3 className="text-lg font-bold mt-0.5">
                    100% Pure Kashmiri Wool & Paisley Borders
                  </h3>
                </div>
              </div>
            </div>

            <div className="md:col-span-5 grid grid-cols-2 md:grid-cols-1 gap-4">
              <div className="relative h-36 sm:h-48 rounded-3xl overflow-hidden shadow-md border border-neutral-100 group">
                <Image
                  src="/images/home/offer-section-image.png"
                  alt="SHAZ signature paisley border weave"
                  fill
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  sizes="(max-width: 768px) 50vw, 40vw"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent flex items-end p-4">
                  <span className="text-xs text-white font-semibold">
                    Intricate Jacquard Paisley Borders
                  </span>
                </div>
              </div>

              <div className="relative h-36 sm:h-48 rounded-3xl overflow-hidden shadow-md border border-neutral-100 group">
                <Image
                  src="/images/home/hero-image-2.png"
                  alt="SHAZ royal winter wraps"
                  fill
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  sizes="(max-width: 768px) 50vw, 40vw"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent flex items-end p-4">
                  <span className="text-xs text-white font-semibold">
                    Regal Full-Body Drapes
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── 2. The Numbers That Speak (Social Proof) ── */}
      <section className="py-12 md:py-16 bg-[#1E0E0C] text-white relative overflow-hidden">
        <Container>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {STATS.map(stat => {
              const IconComp = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="p-5 sm:p-6 rounded-2xl bg-[#2D1613]/80 border border-[#54231F]/60 flex flex-col justify-between hover:border-[#D4A373]/60 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#D4A373]/20 text-[#D4A373] flex items-center justify-center mb-4">
                    <IconComp size={20} />
                  </div>
                  <div>
                    <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                      {stat.value}
                    </div>
                    <div className="text-sm font-semibold text-[#D4A373] mt-1">
                      {stat.label}
                    </div>
                    <div className="text-xs text-neutral-300 mt-0.5">
                      {stat.subtext}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ── 3. Brand Story & Mission ── */}
      <section className="py-16 md:py-24 bg-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F1E8] text-[#54231F] text-xs font-bold uppercase tracking-wider">
                <Layers size={13} />
                <span>Our Heritage & Purpose</span>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 leading-snug">
                Curated for Connoisseurs of Authentic Kashmiri Shawls
              </h2>

              <div className="space-y-4 text-neutral-600 text-sm sm:text-base leading-relaxed">
                <p>
                  A fine Kashmiri shawl is more than winter attire—it is an
                  heirloom of culture, warmth, and quiet dignity. Yet finding
                  genuine export-quality Kashmiri wool shawls with authentic
                  woven paisley borders in Bangladesh has long meant choosing
                  between synthetic imitations or overpriced boutique imports.
                </p>
                <p>
                  <strong className="text-neutral-900 font-semibold">
                    SHAZ was founded to change that reality.
                  </strong>{' '}
                  We curate 100% pure export-quality Kashmiri shawls featuring
                  warm ivory bodies, rich mahogany and amber paisley borders,
                  and generous full-body dimensions.
                </p>
                <p>
                  Whether draped over a festive Panjabi at a winter wedding,
                  paired with a classic saree, or gifted to a respected elder,
                  every SHAZ shawl is selected to deliver lasting softness and
                  unmistakable distinction.
                </p>
              </div>

              {/* Guarantees checklist */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  '100% Export-Quality Kashmiri Wool',
                  'Intricate Woven Paisley & Kani Borders',
                  'Generous 40×80 & 45×90 Inch Drapes',
                  'Doorstep COD Across 64 Districts',
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 text-xs font-semibold text-neutral-800"
                  >
                    <CheckCircle2
                      size={16}
                      className="text-[#54231F] shrink-0"
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="relative h-96 sm:h-[480px] rounded-3xl overflow-hidden shadow-2xl border border-neutral-100">
                  <Image
                    src="/images/home/hero-image-3.png"
                    alt="SHAZ Kashmiri shawl craftsmanship"
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>

                {/* Floating Experience Card */}
                <div className="absolute -bottom-6 -left-4 sm:left-6 bg-white/95 backdrop-blur-md p-5 rounded-2xl shadow-xl border border-neutral-200/80 max-w-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#F5F1E8] text-[#54231F] flex items-center justify-center font-bold text-lg shrink-0">
                      ★
                    </div>
                    <div>
                      <p className="text-xs uppercase font-bold text-neutral-400 tracking-wider">
                        Customer Trust
                      </p>
                      <p className="text-sm font-bold text-neutral-900">
                        4.9/5 Positive Feedback
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        From verified shawl connoisseurs across BD
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── 4. Core Pillars (Why Shoppers Trust SHAZ) ── */}
      <section className="py-16 md:py-24 bg-[#FAF7F2] border-y border-neutral-200/60">
        <Container>
          <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs uppercase tracking-widest text-[#54231F] font-bold">
              The SHAZ Standard
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 mt-2">
              Why We Do Things Differently
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-600">
              Designed with obsessive attention to weave density, border artistry,
              and customer satisfaction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PILLARS.map(pillar => {
              const IconComp = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="p-6 bg-white rounded-3xl border border-neutral-200/80 shadow-xs hover:border-[#54231F]/40 hover:shadow-lg transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-[#F5F1E8] text-[#54231F] flex items-center justify-center mb-5 shadow-2xs">
                      <IconComp size={22} />
                    </div>
                    <h3 className="text-base font-bold text-neutral-900">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mt-2.5">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ── 5. Behind the Loom: The Craftsmanship Journey ── */}
      <section className="py-16 md:py-24 bg-white">
        <Container>
          <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs uppercase tracking-widest text-[#54231F] font-bold">
              Precision Process
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 mt-2">
              From Heritage Loom to Your Doorstep
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-600">
              From fine wool selection to luxury packaging, our 4-stage quality
              pipeline ensures perfection.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {PROCESS_STEPS.map(step => (
              <div
                key={step.step}
                className="relative p-6 rounded-3xl border border-neutral-200/70 bg-neutral-50/40 hover:bg-white hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-3xl font-extrabold text-[#54231F]/40 font-mono">
                      {step.step}
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#54231F]" />
                  </div>
                  <h3 className="text-base font-bold text-neutral-900">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-600 mt-2 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── 6. Showroom, Support & Headquarters ── */}
      <section className="py-16 md:py-20 bg-[#1E0E0C] text-white relative overflow-hidden">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs uppercase tracking-widest text-[#D4A373] font-bold">
                Physical Presence & Support
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
                Our Headquarters & Customer Concierge
              </h2>
              <p className="text-neutral-300 text-sm sm:text-base leading-relaxed max-w-xl">
                We believe luxury heritage attire must be backed by attentive
                customer service. Whether you have questions regarding shawl
                dimensions, gift packaging, or bulk orders, our concierge team is
                at your service.
              </p>

              <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-[#2D1613]/80 border border-[#54231F]/60">
                  <MapPin size={18} className="text-[#D4A373] mb-2" />
                  <p className="text-xs uppercase font-bold text-neutral-400">
                    Location
                  </p>
                  <p className="text-sm font-semibold text-white mt-0.5">
                    Dhaka, Bangladesh
                  </p>
                  <p className="text-xs text-neutral-400">Nationwide Delivery</p>
                </div>

                <div className="p-4 rounded-2xl bg-[#2D1613]/80 border border-[#54231F]/60">
                  <Phone size={18} className="text-[#D4A373] mb-2" />
                  <p className="text-xs uppercase font-bold text-neutral-400">
                    Hotline
                  </p>
                  <p className="text-sm font-semibold text-white mt-0.5 font-mono">
                    01838-373314
                  </p>
                  <p className="text-xs text-neutral-400">
                    Daily 10 AM – 10 PM
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#2D1613]/80 border border-[#54231F]/60">
                  <Mail size={18} className="text-[#D4A373] mb-2" />
                  <p className="text-xs uppercase font-bold text-neutral-400">
                    Inquiries
                  </p>
                  <p className="text-sm font-semibold text-white mt-0.5 truncate">
                    shazbd@gmail.com
                  </p>
                  <p className="text-xs text-neutral-400">24/7 Response Desk</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center">
              <div className="p-6 sm:p-8 rounded-3xl bg-[#2D1613] border border-[#54231F] shadow-xl space-y-4">
                <h3 className="text-lg font-bold text-white">
                  Have Questions or Feedback?
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  We are continually expanding our Kashmiri shawl and heritage
                  collections to serve you better. Reach out directly through
                  WhatsApp or our contact desk for instant assistance.
                </p>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <Link
                    href="https://wa.me/8801838373314"
                    target="_blank"
                    className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#25D366] text-black text-xs font-bold hover:bg-[#20ba59] transition-all"
                  >
                    <span>WhatsApp Concierge</span>
                  </Link>

                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl border border-[#54231F] bg-[#3A1C18] text-white text-xs font-semibold hover:bg-[#54231F] transition-all"
                  >
                    <span>Open Contact Page</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── 7. Luxury Editorial Call To Action ── */}
      <section className="py-16 md:py-24 bg-linear-to-b from-white via-[#FAF7F2] to-[#F5F1E8]/60">
        <Container>
          <div className="relative rounded-3xl sm:rounded-4xl bg-[#1E0E0C] text-white p-7 sm:p-10 lg:p-14 overflow-hidden shadow-2xl border border-[#54231F]/60">
            {/* Ambient Background Glows */}
            <div
              className="absolute -top-24 -right-24 w-96 h-96 bg-linear-to-bl from-[#54231F]/35 via-amber-500/10 to-transparent blur-3xl pointer-events-none rounded-full"
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-24 -left-24 w-80 h-80 bg-linear-to-tr from-[#54231F]/25 via-transparent to-transparent blur-3xl pointer-events-none rounded-full"
              aria-hidden="true"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column (7 cols): Content & CTAs */}
              <div className="lg:col-span-7 space-y-5 text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4A373]/20 border border-[#D4A373]/35 text-[#D4A373] text-[11px] font-bold uppercase tracking-widest">
                  <Sparkles size={12} />
                  <span>Elevate Your Winter Wardrobe</span>
                </div>

                <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                  Experience Authentic Kashmiri Shawl Luxury
                </h2>

                <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-xl">
                  From ivory paisley-border shawls to Kani-weave wraps and
                  pashmina-touch stoles, explore heirloom winter pieces crafted
                  for distinguished warmth and elegance.
                </p>

                {/* Instant Trust Badges */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-neutral-300">
                    <CheckCircle2
                      size={15}
                      className="text-[#D4A373] shrink-0"
                    />
                    <span>24–48h Dhaka Delivery</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-neutral-300">
                    <CheckCircle2
                      size={15}
                      className="text-[#D4A373] shrink-0"
                    />
                    <span>64 Districts COD</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-neutral-300">
                    <CheckCircle2
                      size={15}
                      className="text-[#D4A373] shrink-0"
                    />
                    <span>7-Day Easy Exchange</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    href="/shop/new-arrival"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#54231F] hover:bg-[#3D1815] text-white text-sm font-bold tracking-wide transition-all active:scale-95 shadow-lg shadow-[#54231F]/30 border border-[#D4A373]/30"
                  >
                    <span>Shop New Arrivals</span>
                    <ArrowRight size={15} />
                  </Link>
                  <Link
                    href="/shop/mens/kashmiri-shawl"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-[#54231F] bg-[#2D1613] text-white text-xs font-semibold hover:bg-[#3A1C18] transition-all active:scale-95"
                  >
                    <span>Men&apos;s Shawls</span>
                  </Link>
                  <Link
                    href="/shop/womens/kashmiri-shawl"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-[#54231F] bg-[#2D1613] text-white text-xs font-semibold hover:bg-[#3A1C18] transition-all active:scale-95"
                  >
                    <span>Women&apos;s Wraps</span>
                  </Link>
                </div>
              </div>

              {/* Right Column (5 cols): Visual Showcase Card */}
              <div className="lg:col-span-5 relative">
                <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden border border-[#54231F]/80 shadow-xl group">
                  <Image
                    src="/images/home/offer-section-image.png"
                    alt="SHAZ Signature Kashmiri Shawl Collection"
                    fill
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-5">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                      Signature Series
                    </span>
                    <p className="text-sm font-bold text-white mt-0.5">
                      100% Pure Kashmiri Wool & Paisley Borders
                    </p>
                    <p className="text-xs text-neutral-300 mt-1">
                      Need shawl styling or gifting advice?{' '}
                      <Link
                        href="https://wa.me/8801838373314"
                        target="_blank"
                        className="text-amber-300 hover:underline font-semibold"
                      >
                        Chat with our concierge →
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
