/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useState, type FormEvent} from 'react';
import {ArrowRight, ArrowUpRight, Check, ChevronRight, Menu, Minus, Plus, Star, X} from 'lucide-react';
import {
  AwardShieldRow,
  CourierLogoStrip,
  MandoobEmblem,
  QuoteCardLogo,
  SmallTileLogos,
} from '../components/BrandMarks';
import {
  CaseStudyVideoCard,
  DispatchFeedShowcase,
  DriverAlertShowcase,
  HeroStageVisual,
  HubScanShowcase,
  PlatformConcentricBand,
  ProblemSolutionDiagram,
  TrackingPageShowcase,
} from '../components/IncidentVisuals';
import {ScrollReveal} from '../components/ScrollReveal';

const NAV_LINKS = [
  {label: 'Products', href: '#platform'},
  {label: 'Solutions', href: '#solutions'},
  {label: 'Workflows', href: '#workflows'},
  {label: 'Customers', href: '#customers'},
  {label: 'Pricing', href: '#pricing'},
];

const PRICING = [
  {
    name: 'Demo',
    price: 'Free',
    note: '14-day guided sandbox',
    cta: 'Start free trial',
    highlight: false,
    items: ['Unlimited test shipments', 'Dispatcher & driver app preview', 'Workflow consultation'],
  },
  {
    name: 'Business',
    price: '$239',
    note: 'Per month · 1,500 deliveries',
    cta: 'Book a demo',
    highlight: true,
    items: ['Unlimited dispatcher seats', 'COD 3-party wallets & invoices', 'Merchant portal & live tracking'],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    note: 'Multi-branch & white-label',
    cta: 'Talk to sales',
    highlight: false,
    items: ['Full branded iOS & Android apps', 'Custom domain & WhatsApp sender', 'Multi-hub sorting & SLA support'],
  },
];

const FAQ_ITEMS = [
  {
    q: 'Is Mandoob built for courier companies or individual shoppers?',
    a: 'Mandoob is built strictly for courier fleets, express operators, and 3PL companies—giving your team dispatch, driver apps, hub sorting, and branded tracking portals.',
  },
  {
    q: 'How does Cash on Delivery (COD) reconciliation work?',
    a: 'Every COD parcel updates the driver shift wallet upon completion so branch cashiers can match cash and settle merchant balances in one click.',
  },
  {
    q: 'Can we run Mandoob under our own logo and domain?',
    a: 'Yes. Your merchant portal, tracking pages, WhatsApp/SMS sender name, and optional driver apps carry your courier brand.',
  },
  {
    q: 'Does it support multiple sorting hubs and branches?',
    a: 'Yes. Assign racks, scan inbound and outbound bags, track inter-branch transfers, and control staff access per depot.',
  },
];

const FOOTER_GROUPS = [
  {
    title: 'Product',
    links: [
      {label: 'Dispatch Console', href: '#platform'},
      {label: 'Driver App', href: '#solutions'},
      {label: 'Hub Scanning', href: '#solutions'},
      {label: 'Tracking Pages', href: '#solutions'},
      {label: 'Pricing', href: '#pricing'},
    ],
  },
  {
    title: 'Learn',
    links: [
      {label: 'On-Demand Express', href: '#workflows'},
      {label: 'Customer Stories', href: '#customers'},
      {label: 'COD Workflows', href: '#workflows'},
      {label: 'Platform Overview', href: '#platform'},
    ],
  },
  {
    title: 'Company',
    links: [
      {label: 'Book a Demo', href: '#demo'},
      {label: 'Privacy Policy', href: '#'},
      {label: 'Security & Compliance', href: '#'},
      {label: 'Terms of Service', href: '#'},
    ],
  },
];

export default function OptionOneIncident() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [openFooterGroup, setOpenFooterGroup] = useState<string>('Product');

  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [fleet, setFleet] = useState('15–50 drivers');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const openDemo = () => {
    setMobileMenu(false);
    setError('');
    setSent(false);
    setDemoOpen(true);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName.trim() || !company.trim()) {
      setError('Please enter your name and courier company.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-canvas text-ink">
      {/* 0. FLOATING NOON-YELLOW ANNOUNCEMENT STRIP */}
      <div className="mx-auto max-w-[1400px] px-3 sm:px-5 pt-2.5">
        <div className="rounded-lg bg-[#feee00] px-4 py-2 text-center text-[12px] tracking-[-0.01em] text-[#141414]">
          <span className="font-bold">NEW:</span>{' '}
          <a href="#solutions" className="font-semibold text-[#141414] underline decoration-[#141414]/35 underline-offset-2 hover:decoration-[#141414] transition-colors">
            Automated COD reconciliation &amp; multi-hub barcode scanning
          </a>
        </div>
      </div>

      {/* 1. CLEAN BORDERLESS 3-ZONE NAVBAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-rule/60 md:border-b-0">
        <div className="mx-auto flex h-[60px] sm:h-[72px] max-w-[1400px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-7">
          <a
            href="#top"
            className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] rounded-md"
            aria-label="Mandoob home"
          >
            <img
              src="/assets/aistudio/05_Ribbon_M_60703968.png"
              alt="Mandoob"
              className="h-9 sm:h-11 w-auto object-contain"
              width={710}
              height={285}
            />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[13.5px] font-semibold tracking-[-0.015em] text-[#1a1a1a]"
          >
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="hover:underline decoration-[#feee00] decoration-2 underline-offset-4 transition-colors whitespace-nowrap shrink-0">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={openDemo}
              className="sm:hidden inline-flex items-center justify-center rounded-full bg-flame px-3.5 min-h-[36px] text-[12px] font-bold text-[#141414] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book demo
            </button>
            <button
              type="button"
              onClick={openDemo}
              className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#f5f5f5] px-4.5 py-2 text-[13.5px] font-semibold tracking-[-0.01em] text-[#141414] hover:bg-[#feee00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              aria-label={mobileMenu ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenu}
              className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-rule text-ink cursor-pointer"
            >
              {mobileMenu ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>

        <div className="md:hidden accordion-panel bg-white" data-open={mobileMenu}>
          <div className="accordion-inner">
            <nav className="flex flex-col divide-y divide-rule/70 border-t border-rule px-4 py-2 text-[15px] font-semibold text-[#1a1a1a]">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenu(false)}
                  className="flex min-h-[48px] items-center justify-between px-1 hover:text-[#141414]"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                </a>
              ))}
              <div className="pt-3 pb-2">
                <button
                  type="button"
                  onClick={openDemo}
                  className="w-full min-h-[48px] rounded-full bg-flame py-2.5 text-sm font-bold text-[#141414] cursor-pointer"
                >
                  Book a demo
                </button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      <main id="top">
        {/* 2. HERO (Crisp 2-line regular editorial serif + delicate micro dots + dusk stage) */}
        <section className="relative overflow-hidden pt-10 pb-8 sm:pt-20 sm:pb-16 text-center anim-reveal">
          {/* Subtle floating confetti specks flanking the hero margins */}
          <div aria-hidden="true" className="pointer-events-none hidden lg:block">
            <span className="absolute left-[11%] top-[18%] h-2 w-2 rounded-full bg-flame" />
            <span className="absolute left-[16%] top-[34%] h-1.5 w-1.5 rounded-full bg-[#1a1a1a]/25" />
            <span className="absolute left-[8%] top-[48%] h-2.5 w-1.5 rotate-45 rounded-full bg-flame/80" />
            <span className="absolute right-[13%] top-[22%] h-2 w-2 rounded-full bg-flame" />
            <span className="absolute right-[9%] top-[36%] h-1.5 w-1.5 rounded-full bg-[#1a1a1a]/20" />
            <span className="absolute right-[17%] top-[15%] h-1.5 w-3 -rotate-12 rounded-full bg-flame/75" />
          </div>

          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h1 className="font-editorial mx-auto text-[clamp(2.2rem,8.4vw,5.15rem)] font-normal leading-[1.04] tracking-[-0.028em] text-[#141414]">
              With great dispatch,
              <br />
              comes great reliability
            </h1>

            <p className="mx-auto mt-4 sm:mt-5 max-w-[540px] text-[14.5px] sm:text-[15px] font-normal leading-[1.58] tracking-[-0.008em] text-ink-muted">
              The courier management platform built to dispatch drivers, sort hubs, settle Cash on Delivery, and keep every merchant client informed—under your own brand.
            </p>

            <div className="mt-6 sm:mt-7 mx-auto max-w-sm sm:max-w-none grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={openDemo}
                className="min-h-[46px] sm:min-h-0 rounded-full bg-flame px-4 sm:px-5.5 py-2.5 text-[13px] sm:text-[13.5px] font-bold tracking-[-0.01em] text-[#141414] hover:bg-flame-hover transition-colors shadow-[0_8px_20px_-8px_rgba(20,20,20,0.22)] cursor-pointer whitespace-nowrap"
              >
                Book a demo
              </button>
              <a
                href="#platform"
                className="inline-flex min-h-[46px] sm:min-h-0 items-center justify-center rounded-full bg-[#f2f2f2] px-4 sm:px-5.5 py-2.5 text-[13px] sm:text-[13.5px] font-semibold tracking-[-0.01em] text-[#1a1a1a] hover:bg-[#e5e5e5] transition-colors whitespace-nowrap"
              >
                Start for free
              </a>
            </div>
          </div>

          <div className="mt-8 sm:mt-14">
            <HeroStageVisual />
          </div>
        </section>

        {/* 3. DIVERSE MONOCHROME COURIER LOGO BAR */}
        <section>
          <CourierLogoStrip />
          <p className="text-center text-[10.5px] text-ink-subtle/80 -mt-5 pb-10">
            Illustrative courier partner slots — replace with Mandoob’s verified customer logos.
          </p>
        </section>

        {/* 4. FEATURED CASE STUDY SPLIT (Aligned editorial serif left + restrained calm video frame right) */}
        <section id="customers" className="mx-auto max-w-[1140px] px-5 sm:px-6 py-16 sm:py-24 scroll-mt-14">
          <ScrollReveal className="grid gap-10 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <p className="mb-5 flex items-center gap-2 text-[14px] text-ink">
                  <span className="font-display font-extrabold tracking-tight">SwiftLine</span>
                  <span className="text-ink-subtle text-xs">×</span>
                  <span className="inline-flex items-center gap-1 font-bold tracking-tight">
                    <MandoobEmblem className="h-3.5 w-3.5 text-[#141414]" /> Mandoob
                  </span>
                </p>

                <h2 className="font-editorial text-[clamp(2rem,3.3vw,2.6rem)] leading-[1.12] text-ink max-w-sm">
                  How SwiftLine ditched 15 years of patchwork tooling, in 10 weeks
                </h2>

                <p className="mt-4 text-[13.5px] leading-[1.6] text-ink-muted max-w-sm">
                  With Mandoob, SwiftLine modernized dispatch, hub barcode sorting, and COD reconciliation across 180+ couriers and 4 regional hubs.
                </p>
              </div>

              <div className="mt-14 lg:mt-20">
                <blockquote className="text-[13.5px] font-medium leading-[1.55] text-ink max-w-sm">
                  “If you took Mandoob away tomorrow, we’d really struggle. It’s foundational to our entire daily fleet operation.”
                </blockquote>
                <p className="mt-3 text-[11.5px] text-ink-subtle">
                  <strong className="font-semibold text-ink">Tariq Al-Harbi</strong>{' '}
                  Operations Director (Placeholder)
                </p>
                <button
                  type="button"
                  onClick={() => setStoryOpen(true)}
                  className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink hover:text-[#141414] transition-colors cursor-pointer"
                >
                  Read their story <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 flex items-center">
              <div className="w-full">
                <CaseStudyVideoCard onPlay={() => setStoryOpen(true)} />
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* 5. FULL-BLEED INTERACTIVE PROBLEM | SOLUTION BRANCHING TREE */}
        <ProblemSolutionDiagram />

        {/* 6. FULL-BLEED CONCENTRIC PLATFORM ARCH + ORANGE DOT-FIELD BAND */}
        <PlatformConcentricBand />

        {/* 7. FOUR STACKED FEATURE SHOWCASES WITH AUTHENTIC BRAND-LOGO QUOTE CARDS */}
        <section id="solutions" className="mx-auto max-w-[1140px] px-5 sm:px-6 py-20 sm:py-32 scroll-mt-14">
          <ScrollReveal className="mx-auto max-w-2xl text-center mb-14 sm:mb-20">
            <h2 className="font-editorial text-[clamp(2.1rem,6vw,3.9rem)] leading-[1.06] text-ink">
              Move fast when volume spikes
            </h2>
            <p className="mt-3.5 text-[14.5px] leading-relaxed text-ink-muted">
              Driver app, hub scanning, auto-dispatch, and branded tracking pages,
              <br className="hidden sm:inline" /> built to work together from first pickup to cash settled.
            </p>
          </ScrollReveal>

          <div className="space-y-8 sm:space-y-10">
            {/* Module 1: Driver App */}
            <ScrollReveal className="rounded-2xl bg-[#f7f7f7] p-5 sm:p-10 grid gap-8 sm:gap-10 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between py-2">
                <div>
                  <h3 className="font-editorial text-[clamp(1.85rem,2.9vw,2.35rem)] leading-[1.12] text-ink max-w-sm">
                    Driver App gets the right rider to the door
                  </h3>
                  <p className="mt-4 text-[13.5px] leading-[1.6] text-ink-muted max-w-sm">
                    Route express and scheduled stops automatically based on zone and distance. Drivers scan parcels, collect COD, and track shift earnings without leaving one app.
                  </p>
                  <button
                    type="button"
                    onClick={openDemo}
                    className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#141414] underline decoration-[#feee00] decoration-2 underline-offset-4 hover:bg-[#fffbd1] transition-colors cursor-pointer"
                  >
                    Discover Driver App <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-10 rounded-xl border border-rule bg-white p-5 shadow-[0_6px_22px_-16px_rgba(23,22,20,0.16)] max-w-sm">
                  <div className="mb-3 flex items-center justify-between">
                    <QuoteCardLogo variant="metro" />
                    <ArrowUpRight className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
                  </div>
                  <p className="text-[12px] leading-[1.55] text-ink-muted">
                    “Nobody likes messy morning dispatch, but Mandoob makes it effortless—every rider sees exact drops, scans, and COD totals clearly from day one.”
                  </p>
                  <p className="mt-3.5 text-[10.5px] text-ink-subtle leading-tight">
                    <strong className="block text-ink font-semibold">Nadia Mansoor</strong>
                    Fleet Operations Lead, Metro Parcel
                  </p>
                </div>
              </div>
              <div className="lg:col-span-7">
                <DriverAlertShowcase />
              </div>
            </ScrollReveal>

            {/* Module 2: Hub Scanning */}
            <ScrollReveal className="rounded-2xl bg-[#f7f7f7] p-5 sm:p-10 grid gap-8 sm:gap-10 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between py-2">
                <div>
                  <h3 className="font-editorial text-[clamp(1.85rem,2.9vw,2.35rem)] leading-[1.12] text-ink max-w-sm">
                    Hub Scanning gets you every parcel in seconds
                  </h3>
                  <p className="mt-4 text-[13.5px] leading-[1.6] text-ink-muted max-w-sm">
                    Maintain airtight chain-of-custody from merchant pickup through warehouse sorting, rack placement, photo POD, and reverse returns with zero blind spots.
                  </p>
                  <button
                    type="button"
                    onClick={openDemo}
                    className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#141414] underline decoration-[#feee00] decoration-2 underline-offset-4 hover:bg-[#fffbd1] transition-colors cursor-pointer"
                  >
                    Discover Hub Ops <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-10 rounded-xl border border-rule bg-white p-5 shadow-[0_6px_22px_-16px_rgba(23,22,20,0.16)] max-w-sm">
                  <div className="mb-3 flex items-center justify-between">
                    <QuoteCardLogo variant="gulf" />
                    <ArrowUpRight className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
                  </div>
                  <p className="text-[12px] leading-[1.55] text-ink-muted">
                    “When a merchant asks where a parcel sits, our team pulls up the exact barcode scan, timestamp, and doorstep proof photo in under five seconds.”
                  </p>
                  <p className="mt-3.5 text-[10.5px] text-ink-subtle leading-tight">
                    <strong className="block text-ink font-semibold">Omar Khalid</strong>
                    Hub Supervisor, Gulf Rapid
                  </p>
                </div>
              </div>
              <div className="lg:col-span-7">
                <HubScanShowcase />
              </div>
            </ScrollReveal>

            {/* Module 3: Dispatch Automation */}
            <ScrollReveal className="rounded-2xl bg-[#f7f7f7] p-5 sm:p-10 grid gap-8 sm:gap-10 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between py-2">
                <div>
                  <h3 className="font-editorial text-[clamp(1.85rem,2.9vw,2.35rem)] leading-[1.12] text-ink max-w-sm">
                    Dispatch lets you assign faster, with fewer people
                  </h3>
                  <p className="mt-4 text-[13.5px] leading-[1.6] text-ink-muted max-w-sm">
                    Cluster bulk CSV uploads, auto-assign routes by zone, apply merchant rate cards, and reroute overflow stops automatically while your team focuses on exceptions.
                  </p>
                  <button
                    type="button"
                    onClick={openDemo}
                    className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#141414] underline decoration-[#feee00] decoration-2 underline-offset-4 hover:bg-[#fffbd1] transition-colors cursor-pointer"
                  >
                    Discover Dispatch <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-10 rounded-xl border border-rule bg-white p-5 shadow-[0_6px_22px_-16px_rgba(23,22,20,0.16)] max-w-sm">
                  <div className="mb-3 flex items-center justify-between">
                    <QuoteCardLogo variant="cedar" />
                    <ArrowUpRight className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
                  </div>
                  <p className="text-[12px] leading-[1.55] text-ink-muted">
                    “If I could point to the single biggest upgrade in our operations, it’s replacing endless dispatcher chat threads with Mandoob’s automatic route engine.”
                  </p>
                  <p className="mt-3.5 text-[10.5px] text-ink-subtle leading-tight">
                    <strong className="block text-ink font-semibold">Rami Yousef</strong>
                    Head of Operations, CedarX
                  </p>
                </div>
              </div>
              <div className="lg:col-span-7">
                <DispatchFeedShowcase />
              </div>
            </ScrollReveal>

            {/* Module 4: Branded Tracking Pages */}
            <ScrollReveal className="rounded-2xl bg-[#f7f7f7] p-5 sm:p-10 grid gap-8 sm:gap-10 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between py-2">
                <div>
                  <h3 className="font-editorial text-[clamp(1.85rem,2.9vw,2.35rem)] leading-[1.12] text-ink max-w-sm">
                    Tracking Pages keep customers in the loop
                  </h3>
                  <p className="mt-4 text-[13.5px] leading-[1.6] text-ink-muted max-w-sm">
                    Automatically update buyers over WhatsApp and SMS, cut inbound support calls, and present a live tracking link under your own logo, colors, and domain.
                  </p>
                  <button
                    type="button"
                    onClick={openDemo}
                    className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#141414] underline decoration-[#feee00] decoration-2 underline-offset-4 hover:bg-[#fffbd1] transition-colors cursor-pointer"
                  >
                    Discover Tracking Pages <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-10 rounded-xl border border-rule bg-white p-5 shadow-[0_6px_22px_-16px_rgba(23,22,20,0.16)] max-w-sm">
                  <div className="mb-3 flex items-center justify-between">
                    <QuoteCardLogo variant="atlas" />
                    <ArrowUpRight className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
                  </div>
                  <p className="text-[12px] leading-[1.55] text-ink-muted">
                    “We replaced manual call updates with Mandoob’s branded tracking links. Support tickets asking for delivery ETAs dropped almost overnight.”
                  </p>
                  <p className="mt-3.5 text-[10.5px] text-ink-subtle leading-tight">
                    <strong className="block text-ink font-semibold">Hassan Nasser</strong>
                    Founder, Atlas Cargo
                  </p>
                </div>
              </div>
              <div className="lg:col-span-7">
                <TrackingPageShowcase />
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* 8. CUSTOMER PROOF + STACKED VIDEO DECK + G2-STYLE LEADER SHIELDS */}
        <section className="mx-auto max-w-[1140px] px-6 py-16 sm:py-24 border-t border-rule/80">
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6">
              <div className="mb-5 flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-flame text-[#141414]">
                  <MandoobEmblem className="h-3 w-3" />
                </span>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="h-3.5 w-3.5 fill-flame text-[#d4b800]" aria-hidden="true" />
                  ))}
                </div>
              </div>

              <h2 className="font-editorial text-[clamp(2rem,3.6vw,2.9rem)] leading-[1.1] text-ink max-w-md">
                Built for fleets where late deliveries aren’t an option
              </h2>

              <button
                type="button"
                onClick={openDemo}
                className="mt-6 rounded-full border border-rule bg-white px-5 py-2 text-[12px] font-semibold text-ink hover:bg-sand transition-colors cursor-pointer"
              >
                Read all customer stories
              </button>

              <div className="mt-10">
                <SmallTileLogos />
              </div>
            </div>

            <div className="lg:col-span-6">
              <CaseStudyVideoCard onPlay={() => setStoryOpen(true)} stacked />
              <div className="mt-5 px-1">
                <p className="font-editorial text-[20px] leading-snug text-ink max-w-md">
                  How SwiftLine ditched 15 years of patchwork tooling, in 10 weeks
                </p>
                <button
                  type="button"
                  onClick={() => setStoryOpen(true)}
                  className="mt-1.5 text-[12px] font-semibold text-[#141414] underline decoration-[#feee00] decoration-2 underline-offset-4 hover:bg-[#fffbd1] transition-colors cursor-pointer"
                >
                  See how SwiftLine uses Mandoob
                </button>
              </div>
            </div>
          </div>

          {/* 4 Authentic Tapered Leader Award Shield Ribbons */}
          <AwardShieldRow />
        </section>

        {/* 9. EDITORIAL 3-TIER PRICING (Tailored to Mandoob's B2B SaaS model) */}
        <section id="pricing" className="mx-auto max-w-[1140px] px-4 sm:px-6 py-12 sm:py-24 border-t border-rule/80 scroll-mt-14">
          <ScrollReveal className="mx-auto max-w-xl text-center mb-9 sm:mb-12">
            <h2 className="font-editorial text-[clamp(1.85rem,5vw,2.75rem)] leading-[1.1] text-ink">
              Simple pricing that scales with volume
            </h2>
            <p className="mt-2.5 text-[13.5px] text-ink-muted">
              Illustrative volume-based tiers — confirm final plan numbers with your client.
            </p>
          </ScrollReveal>

          <div className="grid gap-4 sm:gap-6 md:grid-cols-3 items-stretch">
            {PRICING.map((tier, idx) => (
              <ScrollReveal
                key={tier.name}
                delay={idx * 60}
                className={`flex ${tier.highlight ? 'order-first md:order-none' : ''}`}
              >
              <div
                className={`hover-lift w-full rounded-2xl border p-5 sm:p-7 flex flex-col justify-between ${
                  tier.highlight
                    ? 'border-[#d6c500] bg-[#fffbd1]/75 shadow-[0_14px_34px_-20px_rgba(20,20,20,0.16)]'
                    : 'border-rule bg-sand-soft'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-[15px] font-bold text-ink">{tier.name}</h3>
                    {tier.highlight ? (
                      <span className="text-[11px] font-semibold text-[#141414]">Popular</span>
                    ) : null}
                  </div>
                  <p className="mt-2 font-editorial text-[38px] sm:text-[42px] leading-none tabular-nums text-ink">{tier.price}</p>
                  <p className="mt-2 text-xs text-ink-subtle">{tier.note}</p>

                  <ul className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-rule/90 space-y-2.5 text-[12.5px] text-ink-muted">
                    {tier.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-forest shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={openDemo}
                  className={`mt-6 sm:mt-8 w-full min-h-[46px] sm:min-h-0 rounded-full py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    tier.highlight
                      ? 'bg-flame text-[#141414] font-bold hover:bg-flame-hover'
                      : 'border border-rule bg-white text-ink hover:bg-sand'
                  }`}
                >
                  {tier.cta}
                </button>
              </div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* 9b. EDITORIAL +/- FAQ ACCORDION */}
        <section id="faq" className="mx-auto max-w-[820px] px-4 sm:px-6 pt-6 pb-14 sm:pt-8 sm:pb-20">
          <div className="text-center mb-7 sm:mb-10">
            <h2 className="font-editorial text-[clamp(1.75rem,4.5vw,2.5rem)] leading-[1.12] text-ink">
              Frequently asked questions
            </h2>
            <p className="mt-2 text-[13.5px] text-ink-muted">
              Quick answers for courier operators and fleet managers.
            </p>
          </div>
          <div className="divide-y divide-rule border-y border-rule">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 py-3.5 text-left cursor-pointer"
                  >
                    <span className="text-[14px] sm:text-[15px] font-semibold text-ink leading-snug">
                      {item.q}
                    </span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? 'border-flame bg-flame text-[#141414] font-bold'
                          : 'border-rule bg-sand-soft text-ink'
                      }`}
                      aria-hidden="true"
                    >
                      {isOpen ? (
                        <Minus className="h-3.5 w-3.5 stroke-[2.5]" />
                      ) : (
                        <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                      )}
                    </span>
                  </button>
                  <div className="accordion-panel" data-open={isOpen}>
                    <div className="accordion-inner">
                      <p className="pb-4 pr-8 text-[13.5px] leading-[1.6] text-ink-muted">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* 10. SEAMLESS SWEEPING WHITE -> CREAM -> NOON YELLOW CTA + FOOTER */}
      <div className="sunset-footer-bg text-[#141414]">
        <section className="mx-auto max-w-4xl px-5 sm:px-6 pt-24 pb-20 sm:pt-48 sm:pb-36 text-center">
          <h2 className="font-editorial text-[clamp(2.35rem,5.8vw,4.7rem)] leading-[1.04] text-[#141414]">
            So good, you’ll scale
            <br />
            on purpose
          </h2>
          <p className="mx-auto mt-4 sm:mt-5 max-w-md text-[14.5px] sm:text-[15px] leading-relaxed text-[#2b2b2b]">
            Ready to put dispatchers, drivers, sorting hubs, and COD reconciliation under one roof?
          </p>
          <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={openDemo}
              className="w-full max-w-[260px] sm:w-auto min-h-[48px] sm:min-h-0 rounded-full bg-[#141414] px-6 py-2.5 text-[13px] font-semibold text-[#feee00] hover:bg-[#2a2a2a] transition-colors shadow-sm cursor-pointer"
            >
              Talk to an expert
            </button>
            <button
              type="button"
              onClick={openDemo}
              className="w-full max-w-[260px] sm:w-auto min-h-[48px] sm:min-h-0 rounded-full border border-[#141414]/25 bg-white/80 px-6 py-2.5 text-[13px] font-semibold text-[#141414] hover:bg-white transition-colors backdrop-blur-xs cursor-pointer"
            >
              Get started for free
            </button>
          </div>
        </section>

        <footer className="mx-auto max-w-[1140px] px-5 sm:px-6 pb-20 sm:pb-24 pt-6">
          {/* Mobile +/- Accordion Footer */}
          <div className="sm:hidden mb-8">
            <a
              href="#top"
              aria-label="Mandoob home"
              className="inline-flex items-center rounded-xl bg-white px-3 py-1.5 shadow-sm mb-6"
            >
              <img
                src="/assets/aistudio/05_Ribbon_M_60703968.png"
                alt="Mandoob"
                className="h-9 w-auto object-contain"
                width={710}
                height={285}
              />
            </a>
            <div className="divide-y divide-[#141414]/15 border-y border-[#141414]/15">
              {FOOTER_GROUPS.map((group) => {
                const isOpen = openFooterGroup === group.title;
                return (
                  <div key={group.title}>
                    <button
                      type="button"
                      onClick={() => setOpenFooterGroup(isOpen ? '' : group.title)}
                      aria-expanded={isOpen}
                      className="flex min-h-[50px] w-full items-center justify-between py-2 text-left text-[13.5px] font-bold text-[#141414] cursor-pointer"
                    >
                      <span>{group.title}</span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#141414]/25" aria-hidden="true">
                        {isOpen ? (
                          <Minus className="h-3.5 w-3.5 stroke-[2.5]" />
                        ) : (
                          <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                        )}
                      </span>
                    </button>
                    <div className="accordion-panel" data-open={isOpen}>
                      <div className="accordion-inner">
                        <ul className="space-y-2 pb-4 text-[13px] text-[#2b2b2b]">
                          {group.links.map((l) => (
                            <li key={l.label}>
                              {l.href === '#demo' ? (
                                <button type="button" onClick={openDemo} className="min-h-[32px] hover:text-[#141414] cursor-pointer">
                                  {l.label}
                                </button>
                              ) : (
                                <a href={l.href} className="inline-flex min-h-[32px] items-center hover:text-[#141414]">
                                  {l.label}
                                </a>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-6 text-[11px] font-medium text-[#2b2b2b]">© 2026 Mandoob Technologies Ltd. All rights reserved.</p>
          </div>

          {/* Tablet / Desktop Footer */}
          <div className="hidden sm:grid gap-10 sm:grid-cols-2 lg:grid-cols-12 text-[12px]">
            <div className="lg:col-span-4 flex flex-col justify-between items-start gap-10">
              <a
                href="#top"
                aria-label="Mandoob home"
                className="inline-flex items-center rounded-xl bg-white px-4 py-2 shadow-sm"
              >
                <img
                  src="/assets/aistudio/05_Ribbon_M_60703968.png"
                  alt="Mandoob"
                  className="h-11 w-auto object-contain"
                  width={710}
                  height={285}
                />
              </a>
              <p className="text-[11px] font-medium text-[#2b2b2b] leading-relaxed">
                © 2026 Mandoob Technologies Ltd.
                <br />
                All rights reserved.
              </p>
            </div>

            {FOOTER_GROUPS.map((group, idx) => (
              <div key={group.title} className={`lg:col-span-2 ${idx === 0 ? 'lg:col-start-6' : ''}`}>
                <h3 className="font-bold text-[#141414] mb-3.5 text-[11.5px]">{group.title}</h3>
                <ul className="space-y-2 text-[#2b2b2b]">
                  {group.links.map((l) => (
                    <li key={l.label}>
                      {l.href === '#demo' ? (
                        <button type="button" onClick={openDemo} className="hover:text-[#141414] hover:underline cursor-pointer">
                          {l.label}
                        </button>
                      ) : (
                        <a href={l.href} className="hover:text-[#141414] hover:underline">{l.label}</a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </footer>
      </div>

      {/* Story Video Preview Modal */}
      {storyOpen ? (
        <div
          className="modal-backdrop-anim fixed inset-0 z-50 flex items-center justify-center bg-ink/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-title"
        >
          <div className="modal-card-anim relative w-full max-w-lg rounded-2xl border border-rule bg-white p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setStoryOpen(false)}
              aria-label="Close case study dialog"
              className="absolute right-4 top-4 rounded-md p-1.5 text-ink-subtle hover:bg-sand hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="text-xs font-semibold text-[#141414] mb-2">Customer Story Preview</p>
            <h3 id="story-title" className="font-editorial text-2xl text-ink">
              SwiftLine × Mandoob
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Placeholder video case study slot. Replace with a 3-minute walkthrough showing how a courier operator migrated dispatch, sorting hubs, and COD reconciliation onto Mandoob.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setStoryOpen(false);
                  openDemo();
                }}
                className="rounded-full bg-flame px-5 py-2.5 text-xs font-semibold text-[#141414] hover:bg-flame-hover"
              >
                Book a live demo
              </button>
              <button
                type="button"
                onClick={() => setStoryOpen(false)}
                className="rounded-full border border-rule px-5 py-2.5 text-xs font-semibold text-ink hover:bg-sand"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Demo Booking Modal */}
      {demoOpen ? (
        <div
          className="modal-backdrop-anim fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-heading"
        >
          <div className="modal-card-anim relative w-full max-w-md rounded-2xl border border-rule bg-white p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setDemoOpen(false)}
              aria-label="Close demo dialog"
              className="absolute right-4 top-4 rounded-md p-1.5 text-ink-subtle hover:bg-sand hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>

            {sent ? (
              <div className="py-6 text-center">
                <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#e8f6ef] text-forest">
                  <Check className="h-5 w-5" />
                </span>
                <h3 id="demo-heading" className="font-editorial text-2xl text-ink">
                  Demo request sent
                </h3>
                <p className="mt-2 text-sm text-ink-muted">
                  Thanks {fullName}. In the live site, {company} would receive a calendar invite at {email}.
                </p>
                <button
                  type="button"
                  onClick={() => setDemoOpen(false)}
                  className="mt-6 rounded-full bg-flame px-6 py-2.5 text-xs font-semibold text-[#141414]"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h3 id="demo-heading" className="font-editorial text-2xl text-ink">
                  Book a Mandoob demo
                </h3>
                <p className="mt-1.5 text-xs text-ink-muted">
                  Walk through live dispatching, hub scans, COD wallets, and white-label apps.
                </p>

                <div className="mt-5 space-y-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inc-name" className="block text-xs font-medium text-ink mb-1">Full name</label>
                      <input
                        id="inc-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Karim Al-Harbi"
                        className="w-full rounded-lg border border-rule bg-sand-soft px-3 py-2 text-sm text-ink focus:border-[#141414] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="inc-company" className="block text-xs font-medium text-ink mb-1">Company</label>
                      <input
                        id="inc-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="SwiftLine Express"
                        className="w-full rounded-lg border border-rule bg-sand-soft px-3 py-2 text-sm text-ink focus:border-[#141414] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="inc-email" className="block text-xs font-medium text-ink mb-1">Work email</label>
                    <input
                      id="inc-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ops@company.com"
                      className="w-full rounded-lg border border-rule bg-sand-soft px-3 py-2 text-sm text-ink focus:border-[#141414] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="inc-fleet" className="block text-xs font-medium text-ink mb-1">Active drivers</label>
                    <select
                      id="inc-fleet"
                      value={fleet}
                      onChange={(e) => setFleet(e.target.value)}
                      className="w-full rounded-lg border border-rule bg-sand-soft px-3 py-2 text-sm text-ink focus:border-[#141414] focus:outline-none"
                    >
                      <option value="Under 15 drivers">Under 15 drivers</option>
                      <option value="15–50 drivers">15–50 drivers</option>
                      <option value="51–200 drivers">51–200 drivers</option>
                      <option value="200+ drivers">200+ drivers</option>
                    </select>
                  </div>
                  {error ? <p className="text-xs font-medium text-red-700" role="alert">{error}</p> : null}
                  <button
                    type="submit"
                    className="w-full rounded-full bg-flame py-2.5 text-sm font-semibold text-[#141414] hover:bg-flame-hover transition-colors"
                  >
                    Schedule Walkthrough
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
