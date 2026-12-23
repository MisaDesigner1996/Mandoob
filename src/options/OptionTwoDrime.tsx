import {useRef, useState, type FormEvent} from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  FileSpreadsheet,
  Globe,
  Layers,
  MapPin,
  Menu,
  MessageSquare,
  Minus,
  Plus,
  Route,
  ScanLine,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  X,
} from 'lucide-react';
import {
  DrimeHeroCollage,
  DrimeLimeFeatureArt,
  DrimeSafetyVisualCard,
  DrimeShareLinkPhotoCard,
  DrimeWorkspacePhotoCard,
} from '../components/DrimeVisuals';
import {ScrollReveal} from '../components/ScrollReveal';
import driverPinA from '../assets/images/mandoob_driver_pin_a_1797632063948.jpg';
import driverPinB from '../assets/images/mandoob_driver_pin_b_1797632064503.jpg';

const NAV_LINKS = [
  {label: 'Features', href: '#drime-features'},
  {label: 'Solutions', href: '#drime-solutions'},
  {label: 'Integrations', href: '#drime-integrations'},
  {label: 'Pricing', href: '#drime-pricing'},
  {label: 'FAQ', href: '#drime-faq'},
];

const MODE_TABS: {
  key: 'dispatch' | 'drivers' | 'hubs' | 'cod';
  label: string;
  heading: string;
  body: string;
  cta: string;
}[] = [
  {
    key: 'dispatch',
    label: 'Dispatch',
    heading: 'Auto-dispatch built for speed',
    body: 'Cluster incoming orders by zone, balance stops across bikes and vans, and run every shift under your own white-label brand.',
    cta: 'Explore dispatch',
  },
  {
    key: 'drivers',
    label: 'Drivers',
    heading: 'One mobile app your riders love',
    body: 'Step-by-step navigation, barcode pickup scans, doorstep photo proof, OTP handoff, and live shift earnings in one place.',
    cta: 'Explore driver app',
  },
  {
    key: 'hubs',
    label: 'Hubs',
    heading: 'Airtight multi-hub sorting',
    body: 'Scan inbound bags, assign warehouse racks, track inter-branch transfers, and flag exceptions before a delivery misses its window.',
    cta: 'Explore hub ops',
  },
  {
    key: 'cod',
    label: 'COD',
    heading: 'Zero-gap cash reconciliation',
    body: 'Every collected dollar links directly to the rider wallet, merchant ledger, and branch cashier desk before close of shift.',
    cta: 'Explore COD desk',
  },
];

const ROW_ONE_ITEMS = [
  {
    title: 'Shared dispatch desk',
    desc: 'Keep dispatchers, hub leads, and customer support aligned on every parcel and route inside one real-time board.',
  },
  {
    title: 'Driver mobile app',
    desc: 'Push optimized multi-stop manifests directly to iOS and Android with instant rerouting when urgent pickups arrive.',
  },
  {
    title: 'Merchant portal',
    desc: 'Let B2B clients book orders, upload bulk CSVs, print shipping labels, and download invoices without emailing your office.',
  },
];

const ROW_TWO_ITEMS = [
  {
    title: 'Barcode chain-of-custody',
    desc: 'Every pickup, hub intake, line-haul transfer, and doorstep handoff is timestamped with exact operator identity.',
  },
  {
    title: 'Proof of delivery',
    desc: 'Require doorstep photos, recipient signatures, GPS location stamps, or one-time SMS passcodes on high-value parcels.',
  },
  {
    title: 'COD protection',
    desc: 'Set rider cash limits, block unverified handovers, and generate signed shift-end settlement sheets in seconds.',
  },
];

const ROW_THREE_ITEMS = [
  {
    title: 'Live tracking links',
    desc: 'Give end recipients a clean branded tracking page showing live ETA, courier details, and delivery confirmation.',
  },
  {
    title: 'WhatsApp & SMS alerts',
    desc: 'Trigger automatic notifications on pickup, out-for-delivery, failed attempt, and final drop to cut support calls.',
  },
  {
    title: 'Multi-branch sync',
    desc: 'Coordinate regional depots, city zones, and custom merchant rate cards from one unified command center.',
  },
];

const SIX_FEATURES = [
  {
    title: 'All-in-one workspace',
    desc: 'Orders, routes, sorting hubs, COD wallets, and merchant invoices connected in one clean operations desk.',
    link: 'See everything included',
    icon: Layers,
    tileClass: 'bg-[#ebffd1] text-[#0c3b9e]',
  },
  {
    title: 'Route & zone dispatch',
    desc: 'Automatically group shipments by city zone, vehicle type, and promised delivery window in seconds.',
    link: 'Explore auto-dispatch',
    icon: Route,
    tileClass: 'bg-[#e0eeff] text-[#1044b0]',
  },
  {
    title: 'COD reconciliation',
    desc: 'Track collected cash across drivers, branches, and merchants with zero spreadsheet guesswork.',
    link: 'Learn about COD safety',
    icon: ShieldCheck,
    tileClass: 'bg-[#ecffc9] text-[#173800]',
  },
  {
    title: 'Mobile apps anywhere',
    desc: 'Dedicated iOS and Android apps for couriers plus browser portals for office teams and B2B merchants.',
    link: 'Get the apps',
    icon: Smartphone,
    tileClass: 'bg-[#e4edff] text-[#0c3b9e]',
  },
  {
    title: 'Branded live tracking',
    desc: 'Send tracking links with your own logo, colors, and domain plus automated WhatsApp and SMS updates.',
    link: 'See how tracking works',
    icon: MapPin,
    tileClass: 'bg-[#eae4ff] text-[#3a229c]',
  },
  {
    title: 'Built for simplicity',
    desc: 'Onboard new dispatchers, riders, and warehouse staff in one afternoon—no complex training manuals needed.',
    link: 'Get started',
    icon: ScanLine,
    tileClass: 'bg-[#eaffc4] text-[#173800]',
  },
];

const TESTIMONIALS = [
  {
    quote:
      '“Mandoob cut our morning dispatch prep in half. Every rider gets clean stops, scans, and COD totals right away.”',
    handle: '@tariq.ops',
    role: 'Operations Director · Placeholder',
    avatar: driverPinA,
    cardClass: 'drime-card-mint',
  },
  {
    quote:
      '“A fast, reliable platform for sorting multi-hub volume and closing driver cash without chasing paper sheets.”',
    handle: '@omar.hubs',
    role: 'Hub Supervisor · Placeholder',
    avatar: driverPinB,
    cardClass: 'drime-card-blush',
  },
  {
    quote:
      '“Perfect for merchant clients. Branded tracking links and automatic alerts cut our ETA support calls drastically.”',
    handle: '@karim.fleet',
    role: 'Fleet Manager · Placeholder',
    avatar: driverPinA,
    cardClass: 'drime-card-lime',
  },
];

const INTEGRATIONS = [
  {
    title: 'Shopify & WooCommerce',
    desc: 'Pull new e-commerce orders automatically and sync tracking status back to every storefront.',
    detail: 'Connect store orders in minutes so merchants never re-type addresses or phone numbers manually.',
    icon: ShoppingBag,
  },
  {
    title: 'WhatsApp & SMS Alerts',
    desc: 'Send automated pickup, out-for-delivery, and OTP handoff messages under your courier brand.',
    detail: 'Reduce failed doorstep attempts by letting buyers confirm delivery windows right from their phone.',
    icon: MessageSquare,
  },
  {
    title: 'Maps & Route Guidance',
    desc: 'Turn street pins into smart multi-stop routes with accurate ETAs for bikes, cars, and vans.',
    detail: 'Cluster high-density neighborhoods automatically and balance workloads across every active shift.',
    icon: MapPin,
  },
  {
    title: 'Accounting & COD Export',
    desc: 'Export clean merchant invoices, tax summaries, and shift-end driver cash ledgers anytime.',
    detail: 'Keep finance closed on time with downloadable CSV reports matched against every completed parcel.',
    icon: FileSpreadsheet,
  },
];

const PRICING_TIERS = [
  {
    name: 'Demo',
    price: 'Free',
    note: '14-day guided sandbox',
    cta: 'Start free trial',
    featured: false,
    items: ['Unlimited test shipments', 'Dispatcher & driver app preview', 'Workflow consultation'],
  },
  {
    name: 'Business',
    price: '$239',
    note: 'Per month · 1,500 deliveries',
    cta: 'Book a demo',
    featured: true,
    items: ['Unlimited dispatcher seats', 'COD 3-party wallets & invoices', 'Merchant portal & live tracking'],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    note: 'Multi-branch & white-label',
    cta: 'Talk to sales',
    featured: false,
    items: ['Full branded iOS & Android apps', 'Custom domain & WhatsApp sender', 'Multi-hub sorting & SLA support'],
  },
];

const FAQ_LEFT = [
  {
    q: 'Is Mandoob built for courier companies or individual shoppers?',
    a: 'Mandoob is built strictly for courier companies, express fleets, and 3PL operators. We give you the software to run your office team, drivers, merchant clients, and recipient tracking—all under your own brand.',
  },
  {
    q: 'What makes Mandoob different from generic delivery tools?',
    a: 'Mandoob connects all four sides of a courier business natively: central dispatch, barcode hub sorting, 3-party COD reconciliation, and white-label tracking portals in one clean system.',
  },
  {
    q: 'Can we run Mandoob under our own logo and domain?',
    a: 'Yes. Your merchant portal, recipient tracking links, email/WhatsApp sender identity, and optional driver mobile apps carry your courier brand—not ours.',
  },
  {
    q: 'Can we test Mandoob with our real workflow first?',
    a: 'Yes. Every new fleet can book a guided 14-day sandbox with sample shipments, driver app previews, and zone setup tailored to your city.',
  },
];

const FAQ_RIGHT = [
  {
    q: 'How does Cash on Delivery (COD) reconciliation work?',
    a: 'Every COD parcel updates the driver’s shift wallet on doorstep completion. At end of shift, your cashier matches collected cash in one click and settles merchant balances accurately.',
  },
  {
    q: 'Can merchants book orders and print labels themselves?',
    a: 'Yes. Your B2B clients get their own login to enter single orders, upload bulk spreadsheets, print airway bills, view rate cards, and check invoice status anytime.',
  },
  {
    q: 'Does Mandoob support multiple sorting hubs and branches?',
    a: 'Yes. Assign hub racks, scan inbound and outbound bags, monitor inter-branch transfers, and control staff permissions per depot or city.',
  },
  {
    q: 'What happens if our delivery volume grows suddenly?',
    a: 'Plans scale smoothly with monthly shipment volume, keeping unlimited dispatcher seats and full driver visibility ready during peak seasons.',
  },
];

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: ['Dispatch Desk', 'Driver App', 'Hub Scanning', 'Merchant Portal', 'Live Tracking', 'COD Wallets', 'Route Planning', 'Proof of Delivery', 'Rate Cards', 'Pricing'],
  },
  {
    title: 'Solutions',
    links: ['Express Couriers', '3PL Fleets', 'E-Commerce Delivery', 'Same-Day Urban', 'B2B Distribution', 'Cold Chain', 'Grocery & Pharma', 'Enterprise Fleets'],
  },
  {
    title: 'Resources',
    links: ['Case Studies', 'Workflow Guides', 'Onboarding', 'Security', 'Help Center', 'Integrations', 'Release Notes', 'System Status'],
  },
  {
    title: 'Company',
    links: ['About Mandoob', 'Book a Demo', 'Partners', 'Contact Sales', 'LinkedIn', 'X / Twitter'],
  },
  {
    title: 'Compare',
    links: ['vs Spreadsheets', 'vs WhatsApp Dispatch', 'vs Legacy ERP', 'vs Custom Builds', 'Migration Guide'],
  },
  {
    title: 'Tools',
    links: ['COD Calculator', 'Zone Planner', 'SLA Estimator', 'Label Preview', 'CSV Importer'],
  },
];

function AccordionRow({
  items,
  activeIdx,
  onSelect,
  onLearnMore,
}: {
  items: {title: string; desc: string}[];
  activeIdx: number;
  onSelect: (idx: number) => void;
  onLearnMore: () => void;
}) {
  return (
    <div className="divide-y divide-[#dfe6f2] border-y border-[#dfe6f2] mt-5 sm:mt-7">
      {items.map((item, idx) => {
        const isOpen = activeIdx === idx;
        return (
          <div key={item.title} className="py-1 sm:py-1.5">
            <button
              type="button"
              onClick={() => onSelect(isOpen ? -1 : idx)}
              className="flex min-h-[50px] w-full items-center justify-between gap-3 py-2 text-left cursor-pointer"
              aria-expanded={isOpen}
            >
              <span
                className={`text-[14.5px] font-semibold transition-colors ${
                  isOpen ? 'text-[#001036]' : 'text-[#485a7d] hover:text-[#001036]'
                }`}
              >
                {item.title}
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                  isOpen
                    ? 'border-[#001036] bg-[#001036] text-[#cfff66]'
                    : 'border-[#c7d3e8] bg-[#eff3fa] text-[#001036]'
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
                <div className="pt-0.5 pb-3.5 pr-1 space-y-3">
                  <p className="text-[13.5px] leading-[1.6] text-[#485a7d]">{item.desc}</p>
                  <button
                    type="button"
                    onClick={onLearnMore}
                    className="inline-flex min-h-[42px] w-full sm:w-auto items-center justify-center rounded-lg bg-[#7bfa00] px-4 py-2 text-[12.5px] font-semibold text-[#001036] hover:bg-[#6ee600] transition-colors cursor-pointer"
                  >
                    Learn more
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function OptionTwoDrime({ onLaunchApp }: { onLaunchApp?: () => void } = {}) {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeMode, setActiveMode] = useState<'dispatch' | 'drivers' | 'hubs' | 'cod'>('dispatch');
  const [rowOneIdx, setRowOneIdx] = useState(0);
  const [rowTwoIdx, setRowTwoIdx] = useState(0);
  const [rowThreeIdx, setRowThreeIdx] = useState(0);
  const [openFeatureMob, setOpenFeatureMob] = useState<number>(0);
  const [openIntegration, setOpenIntegration] = useState<number | null>(0);
  const [openFaq, setOpenFaq] = useState<string>('L-0');
  const [openFooterCol, setOpenFooterCol] = useState<string>('Product');
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const testimonialRef = useRef<HTMLDivElement | null>(null);
  const [lang, setLang] = useState<'English' | 'العربية'>('English');

  const [demoOpen, setDemoOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [fleet, setFleet] = useState('15–50 drivers');
  const [formErr, setFormErr] = useState('');
  const [sent, setSent] = useState(false);

  const currentTab = MODE_TABS.find((t) => t.key === activeMode) ?? MODE_TABS[0];

  const openDemo = () => {
    setMobileMenu(false);
    if (onLaunchApp) {
      onLaunchApp();
      return;
    }
    setFormErr('');
    setSent(false);
    setDemoOpen(true);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName.trim() || !company.trim()) {
      setFormErr('Please enter your name and courier company.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormErr('Please enter a valid work email address.');
      return;
    }
    setFormErr('');
    setSent(true);
  };

  return (
    <div className="drime-scope min-h-screen overflow-x-clip bg-white text-[#001036]">
      {/* 1. CLEAN WHITE 3-ZONE NAVBAR (Matching Drime header) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#e6ecf7]">
        <div className="mx-auto flex h-[60px] sm:h-[72px] max-w-[1380px] items-center justify-between gap-3 sm:gap-8 px-4 sm:px-8">
          <a
            href="#drime-top"
            className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0c3b9e] rounded-md"
            aria-label="Mandoob home"
          >
            <img
              src="/assets/aistudio/04_Connected_M_96118d70.png"
              alt="Mandoob"
              className="h-10 sm:h-12 w-auto object-contain"
              width={635}
              height={285}
            />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-[#223359]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="hover:text-[#0c3b9e] transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={openDemo}
              className="hidden sm:inline-flex text-[13.5px] font-medium text-[#001036] hover:text-[#0c3b9e] transition-colors whitespace-nowrap cursor-pointer"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={openDemo}
              className="inline-flex items-center justify-center rounded-lg bg-[#7bfa00] px-3 sm:px-4 min-h-[36px] sm:min-h-[38px] text-[12px] sm:text-[13px] font-semibold text-[#001036] hover:bg-[#6ee600] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span className="sm:hidden">Start free</span>
              <span className="hidden sm:inline">Get started for free</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              aria-label={mobileMenu ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenu}
              className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#cdd8ec] text-[#001036] cursor-pointer"
            >
              {mobileMenu ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>

        <div className="md:hidden accordion-panel bg-white" data-open={mobileMenu}>
          <div className="accordion-inner">
            <nav className="flex flex-col divide-y divide-[#e6ecf7] border-t border-[#dfe6f2] px-4 py-2 text-[15px] font-medium text-[#001036]">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenu(false)}
                  className="flex min-h-[48px] items-center justify-between px-1 hover:text-[#0c3b9e]"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="h-4 w-4 text-[#667a9e]" aria-hidden="true" />
                </a>
              ))}
              <div className="pt-3 pb-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={openDemo}
                  className="w-full min-h-[48px] rounded-lg bg-[#7bfa00] py-2.5 text-sm font-semibold text-[#001036] cursor-pointer"
                >
                  Get started for free
                </button>
                <button
                  type="button"
                  onClick={openDemo}
                  className="w-full min-h-[44px] rounded-lg border border-[#cdd8ec] bg-[#f2f5fb] py-2 text-sm font-medium text-[#001036] cursor-pointer"
                >
                  Log in to dashboard
                </button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      <main id="drime-top">
        {/* 2. DARK FOREST ROUNDED HERO FRAME */}
        <section className="px-2.5 sm:px-6 pt-2.5 sm:pt-4 anim-reveal">
          <div className="drime-hero-glow mx-auto max-w-[1400px] rounded-[22px] sm:rounded-[30px] pt-8 sm:pt-16 pb-7 sm:pb-14 px-3.5 sm:px-8 text-center text-white overflow-hidden">
            {/* Announcement Pill matching Drime's crisp white capsule */}
            <a
              href="#drime-solutions"
              className="inline-flex max-w-full items-center gap-1.5 sm:gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-[11px] sm:text-[11.5px] font-medium text-[#001036] shadow-sm hover:bg-[#f2ffde] transition-colors"
            >
              <span className="shrink-0 rounded-full bg-[#cfff66] px-2 py-0.5 text-[10px] sm:text-[10.5px] font-bold text-[#001036]">
                New
              </span>
              <span className="truncate font-semibold">Dispatch 2.0: Live COD &amp; Hub Scan</span>
              <ArrowRight className="h-3 w-3 shrink-0 text-[#3b4e73]" aria-hidden="true" />
            </a>

            <p className="mt-3.5 sm:mt-5 text-[11px] sm:text-[11.5px] font-medium text-[#b0c2e6]">
              White-label courier platform · Multi-hub &amp; express fleets
            </p>

            <h1 className="drime-display mx-auto mt-2.5 sm:mt-3 max-w-3xl text-[clamp(2.1rem,8.4vw,4.35rem)] font-medium text-white">
              Dispatch every order,
              <br />
              Simplify your fleet
            </h1>

            <p className="mx-auto mt-3.5 sm:mt-4 max-w-[540px] text-[14px] sm:text-[15px] leading-[1.58] text-[#c2d1ee]">
              Mandoob brings your office team, drivers, sorting hubs, merchant clients, COD wallets, and branded customer tracking together in one platform.
            </p>

            <div className="mt-5 sm:mt-7 flex items-center justify-center">
              <button
                type="button"
                onClick={openDemo}
                className="inline-flex w-full max-w-[260px] sm:w-auto min-h-[48px] items-center justify-center gap-2 rounded-xl sm:rounded-lg bg-[#7bfa00] px-6 py-3 text-[14px] font-semibold text-[#001036] hover:bg-[#8eff24] transition-colors shadow-[0_14px_34px_-10px_rgba(123,250,0,0.55)] cursor-pointer hover-lift"
              >
                Try for free <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <DrimeHeroCollage />
          </div>
        </section>

        {/* 3. MODE SWITCHER + CHARTREUSE LIME FEATURE CARD */}
        <section id="drime-solutions" className="mx-auto max-w-[1120px] px-4 sm:px-8 pt-12 sm:pt-28 pb-10 sm:pb-16 scroll-mt-16">
          <ScrollReveal className="text-center">
            <p className="text-[11px] font-semibold tracking-[0.06em] text-[#52658a]">
              For courier companies · For 3PL fleets
            </p>
            <h2 className="drime-display mt-2 text-[clamp(1.75rem,5.5vw,3rem)] text-[#001036]">
              Do more than track with Mandoob
            </h2>

            {/* Dark capsule 4-tab switcher — single equal-width row on mobile */}
            <div className="mt-5 sm:mt-7 grid w-full grid-cols-4 sm:inline-flex sm:w-auto items-center gap-1 rounded-xl bg-[#001036] p-1 sm:p-1.5 shadow-sm">
              {MODE_TABS.map((tab) => {
                const isActive = activeMode === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveMode(tab.key)}
                    className={`min-h-[40px] sm:min-h-[38px] rounded-lg px-1.5 sm:px-5 py-1.5 sm:py-2 text-[11.5px] sm:text-[12.5px] font-semibold transition-all cursor-pointer whitespace-nowrap truncate ${
                      isActive
                        ? 'bg-white text-[#001036] shadow-xs'
                        : 'text-[#c8d6f0] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Large Chartreuse Lime Feature Banner */}
          <ScrollReveal delay={80} className="mt-5 sm:mt-8 rounded-[22px] sm:rounded-[24px] bg-[#e4ff9e] p-5 sm:p-10 grid gap-5 sm:gap-8 lg:grid-cols-12 items-center">
            <div key={currentTab.key} className="tab-pane-anim lg:col-span-5 text-left py-0.5 sm:py-4">
              <h3 className="drime-display text-[clamp(1.6rem,4.5vw,2.35rem)] text-[#001036]">
                {currentTab.heading}
              </h3>
              <p className="mt-2.5 sm:mt-3 text-[13.5px] sm:text-[14.5px] leading-[1.6] text-[#223359]">
                {currentTab.body}
              </p>
              <button
                type="button"
                onClick={openDemo}
                className="mt-4 sm:mt-6 inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center rounded-lg bg-[#7bfa00] px-5 py-2.5 text-[13px] font-semibold text-[#001036] hover:bg-[#6ee600] transition-colors cursor-pointer"
              >
                {currentTab.cta}
              </button>
            </div>
            <div className="lg:col-span-7">
              <DrimeLimeFeatureArt tab={activeMode} />
            </div>
          </ScrollReveal>
        </section>

        {/* 4. THREE ALTERNATING SPLIT ACCORDION + PHOTO/UI ROWS */}
        <section className="mx-auto max-w-[1120px] px-4 sm:px-8 py-8 sm:py-20 space-y-14 sm:space-y-32">
          {/* Row 1: Text Left · Visual Right */}
          <ScrollReveal className="grid gap-8 sm:gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 text-left">
              <h2 className="drime-display text-[clamp(1.85rem,5vw,2.75rem)] text-[#001036]">
                One workspace for everything
              </h2>
              <p className="mt-3 text-[14px] sm:text-[14.5px] leading-[1.6] text-[#485a7d]">
                Bring dispatch boards, rider routes, and merchant portals together so your fleet moves faster.
              </p>
              <AccordionRow
                items={ROW_ONE_ITEMS}
                activeIdx={rowOneIdx}
                onSelect={setRowOneIdx}
                onLearnMore={openDemo}
              />
            </div>
            <div className="lg:col-span-7">
              <DrimeWorkspacePhotoCard />
            </div>
          </ScrollReveal>

          {/* Row 2: Visual Left · Text Right */}
          <ScrollReveal className="grid gap-8 sm:gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <DrimeSafetyVisualCard />
            </div>
            <div className="lg:col-span-5 order-1 lg:order-2 text-left">
              <h2 className="drime-display text-[clamp(1.85rem,5vw,2.75rem)] text-[#001036]">
                Keep every parcel safe and within reach
              </h2>
              <p className="mt-3 text-[14px] sm:text-[14.5px] leading-[1.6] text-[#485a7d]">
                Every order scanned, photographed, and matched against collected cash across every shift.
              </p>
              <AccordionRow
                items={ROW_TWO_ITEMS}
                activeIdx={rowTwoIdx}
                onSelect={setRowTwoIdx}
                onLearnMore={openDemo}
              />
            </div>
          </ScrollReveal>

          {/* Row 3: Text Left · Tracking Link Photo Right */}
          <ScrollReveal className="grid gap-8 sm:gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 text-left">
              <h2 className="drime-display text-[clamp(1.85rem,5vw,2.75rem)] text-[#001036]">
                Share and stay in sync
              </h2>
              <p className="mt-3 text-[14px] sm:text-[14.5px] leading-[1.6] text-[#485a7d]">
                Send branded tracking links, automate customer alerts, and keep every branch aligned.
              </p>
              <AccordionRow
                items={ROW_THREE_ITEMS}
                activeIdx={rowThreeIdx}
                onSelect={setRowThreeIdx}
                onLearnMore={openDemo}
              />
            </div>
            <div className="lg:col-span-7">
              <DrimeShareLinkPhotoCard />
            </div>
          </ScrollReveal>
        </section>

        {/* 5. 6-CARD FEATURE GRID (Mobile +/- Accordion · Desktop spacious 3-col grid) */}
        <section id="drime-features" className="mx-auto max-w-[1120px] px-4 sm:px-8 py-12 sm:py-28 scroll-mt-16">
          <ScrollReveal className="text-center max-w-2xl mx-auto">
            <h2 className="drime-display text-[clamp(1.8rem,5.4vw,3.15rem)] text-[#001036]">
              6 ways Mandoob improves your courier experience
            </h2>
            <p className="mt-3 text-[13.5px] sm:text-[14.5px] text-[#485a7d]">
              Built for busy dispatch floors. Clear cash control. Zero clutter.
            </p>
            <div className="mt-5 sm:mt-6">
              <button
                type="button"
                onClick={openDemo}
                className="inline-flex w-full max-w-[240px] sm:w-auto min-h-[46px] items-center justify-center rounded-lg bg-[#7bfa00] px-6 py-2.5 text-[13.5px] font-semibold text-[#001036] hover:bg-[#6ee600] transition-colors cursor-pointer"
              >
                Try for free
              </button>
            </div>
          </ScrollReveal>

          {/* Mobile +/- Accordion List */}
          <div className="sm:hidden mt-8 divide-y divide-[#dce4f2] rounded-2xl border border-[#dce4f2] bg-[#f5f7fc] px-4">
            {SIX_FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              const isOpen = openFeatureMob === idx;
              return (
                <div key={feat.title} className="py-1">
                  <button
                    type="button"
                    onClick={() => setOpenFeatureMob(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[58px] w-full items-center justify-between gap-3 py-2 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${feat.tileClass}`}>
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <span className="text-[14.5px] font-bold tracking-[-0.01em] text-[#001036] truncate">
                        {feat.title}
                      </span>
                    </div>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? 'border-[#001036] bg-[#001036] text-[#cfff66]'
                          : 'border-[#c7d3e8] bg-white text-[#001036]'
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
                      <div className="pb-4 pl-12 pr-1">
                        <p className="text-[13px] leading-[1.6] text-[#485a7d]">
                          {feat.desc}
                        </p>
                        <button
                          type="button"
                          onClick={openDemo}
                          className="mt-2.5 inline-flex min-h-[38px] items-center gap-1 text-[12.5px] font-semibold text-[#0c3b9e] cursor-pointer"
                        >
                          {feat.link} <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tablet / Desktop 3-Column Grid */}
          <div className="hidden sm:grid mt-16 gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 text-left">
            {SIX_FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <ScrollReveal key={feat.title} delay={idx * 45} className="flex flex-col">
                  <span className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl ${feat.tileClass}`}>
                    <Icon className="h-5.5 w-5.5" aria-hidden="true" />
                  </span>
                  <h3 className="text-[17px] font-bold tracking-[-0.015em] text-[#001036]">
                    {feat.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#485a7d] flex-1">
                    {feat.desc}
                  </p>
                  <button
                    type="button"
                    onClick={openDemo}
                    className="mt-4 inline-flex min-h-[36px] items-center gap-1 text-[12.5px] font-semibold text-[#0c3b9e] hover:text-[#001036] transition-colors w-fit cursor-pointer"
                  >
                    {feat.link} <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </ScrollReveal>
              );
            })}
          </div>
        </section>

        {/* 6. THREE PASTEL TESTIMONIAL CARDS (Mobile Snap Carousel · Desktop 3-Col Grid) */}
        <section className="mx-auto max-w-[1120px] px-4 sm:px-8 py-10 sm:py-20">
          <ScrollReveal>
            <h2 className="drime-display text-center text-[clamp(1.8rem,5vw,2.9rem)] text-[#001036]">
              People are switching to Mandoob
            </h2>
          </ScrollReveal>

          <div
            ref={testimonialRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              const width = el.clientWidth * 0.85 || 1;
              const next = Math.min(TESTIMONIALS.length - 1, Math.max(0, Math.round(el.scrollLeft / width)));
              if (next !== activeTestimonial) {
                setActiveTestimonial(next);
              }
            }}
            className="no-scrollbar mt-8 sm:mt-12 -mx-4 px-4 flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible items-stretch"
          >
            {TESTIMONIALS.map((t, idx) => (
              <div
                key={t.handle}
                className="w-[84%] max-w-[330px] shrink-0 snap-center md:w-auto md:max-w-none md:shrink flex"
              >
                <article
                  className={`${t.cardClass} hover-lift w-full rounded-[22px] p-6 sm:p-8 flex flex-col justify-between min-h-[240px] sm:min-h-[290px] text-left`}
                >
                  <div>
                    <img
                      src={t.avatar}
                      alt={`${t.handle} portrait`}
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 sm:h-12 sm:w-12 rounded-full object-cover ring-2 ring-white/90 mb-4 sm:mb-5 shadow-xs"
                    />
                    <blockquote className="text-[16px] sm:text-[18px] font-semibold leading-[1.38] tracking-[-0.02em] text-[#001036]">
                      {t.quote}
                    </blockquote>
                  </div>

                  <div className="mt-6 pt-4 border-t border-black/8">
                    <p className="text-[13px] font-bold text-[#001036]">{t.handle}</p>
                    <p className="text-[11.5px] text-[#34476e]">{t.role}</p>
                  </div>
                </article>
              </div>
            ))}
          </div>

          {/* Mobile carousel indicator dots */}
          <div className="mt-4 flex md:hidden items-center justify-center gap-2" aria-label="Testimonial slides">
            {TESTIMONIALS.map((t, idx) => (
              <button
                key={t.handle}
                type="button"
                aria-label={`View quote ${idx + 1}`}
                aria-pressed={activeTestimonial === idx}
                onClick={() => {
                  setActiveTestimonial(idx);
                  const container = testimonialRef.current;
                  if (container) {
                    const card = container.children[idx] as HTMLElement | undefined;
                    card?.scrollIntoView({behavior: 'smooth', inline: 'center', block: 'nearest'});
                  }
                }}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  activeTestimonial === idx ? 'w-6 bg-[#001036]' : 'w-2 bg-[#bccae3]'
                }`}
              />
            ))}
          </div>

          <p className="mt-4 text-center text-[11px] text-[#5b6f94]">
            Illustrative placeholder testimonials — replace with verified courier client quotes.
          </p>
        </section>

        {/* 7. SOFT MINT-AQUA ROUNDED INTEGRATION BAND (+/- Accordion Cards) */}
        <section id="drime-integrations" className="mx-auto max-w-[1120px] px-4 sm:px-8 pt-6 pb-14 sm:pb-24 scroll-mt-16">
          <ScrollReveal className="rounded-[24px] sm:rounded-[28px] bg-[#dfe8fa] px-4 py-10 sm:px-14 sm:py-16 text-center">
            <p className="text-[11px] font-semibold tracking-[0.06em] text-[#1b356e]">
              Connected ecosystem
            </p>
            <h2 className="drime-display mt-2 text-[clamp(1.7rem,4.8vw,2.75rem)] text-[#001036]">
              Connect Mandoob with your store &amp; tools
            </h2>
            <p className="mx-auto mt-2.5 max-w-xl text-[13.5px] sm:text-[14px] leading-[1.6] text-[#233863]">
              Sync e-commerce orders, automate customer WhatsApp messages, route efficiently, and export clean COD ledgers without switching tabs.
            </p>

            <div className="mt-7 sm:mt-10 grid gap-3 sm:gap-4 md:grid-cols-2 text-left">
              {INTEGRATIONS.map((item, idx) => {
                const Icon = item.icon;
                const isOpen = openIntegration === idx;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-white/92 backdrop-blur-xs border border-white px-4 sm:px-5 py-3.5 sm:py-4 shadow-[0_8px_22px_-16px_rgba(0,16,54,0.18)]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIntegration(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex min-h-[48px] w-full items-center justify-between gap-3 sm:gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-start gap-3 sm:gap-3.5 min-w-0">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6eeff] text-[#0c3b9e]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-[14.5px] sm:text-[15px] font-bold text-[#001036]">{item.title}</h3>
                          <p className="mt-0.5 text-[12.5px] leading-[1.45] text-[#3b4e73] line-clamp-2 sm:line-clamp-none">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                          isOpen ? 'bg-[#001036] text-[#cfff66]' : 'bg-[#e6eeff] text-[#001036]'
                        }`}
                        aria-hidden="true"
                      >
                        {isOpen ? (
                          <Minus className="h-4 w-4 stroke-[2.5]" />
                        ) : (
                          <Plus className="h-4 w-4 stroke-[2.5]" />
                        )}
                      </span>
                    </button>
                    <div className="accordion-panel" data-open={isOpen}>
                      <div className="accordion-inner">
                        <p className="mt-2.5 pt-2.5 border-t border-[#d4e0f7] text-[12.5px] leading-[1.6] text-[#233863]">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        </section>

        {/* 8. CLEAN 3-TIER PRICING SECTION (Featured tier first on mobile) */}
        <section id="drime-pricing" className="mx-auto max-w-[1120px] px-4 sm:px-8 pb-16 sm:pb-28 scroll-mt-16">
          <ScrollReveal className="text-center max-w-xl mx-auto mb-8 sm:mb-12">
            <p className="text-[11px] font-semibold tracking-[0.06em] text-[#52658a]">
              Transparent plans
            </p>
            <h2 className="drime-display mt-2 text-[clamp(1.8rem,5vw,2.75rem)] text-[#001036]">
              Simple pricing that scales with volume
            </h2>
            <p className="mt-2.5 text-[13.5px] text-[#485a7d]">
              Illustrative volume-based tiers — confirm final plan numbers with your client.
            </p>
          </ScrollReveal>

          <div className="grid gap-4 sm:gap-6 md:grid-cols-3 items-stretch text-left">
            {PRICING_TIERS.map((tier, idx) => (
              <ScrollReveal
                key={tier.name}
                delay={idx * 60}
                className={`flex ${tier.featured ? 'order-first md:order-none' : ''}`}
              >
                <div
                  className={`hover-lift w-full rounded-[22px] p-5 sm:p-7 flex flex-col justify-between ${
                    tier.featured
                      ? 'bg-[#e4ff9e] border border-[#b1ed3b] shadow-[0_18px_40px_-22px_rgba(0,16,54,0.28)]'
                      : 'bg-[#f1f4fb] border border-[#dce4f2]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[15px] font-bold text-[#001036]">{tier.name}</h3>
                      {tier.featured ? (
                        <span className="text-[11px] font-semibold text-[#0b2254]">Popular</span>
                      ) : null}
                    </div>
                    <p className="drime-display mt-2 text-[38px] sm:text-[42px] leading-none tabular-nums text-[#001036]">
                      {tier.price}
                    </p>
                    <p className="mt-2 text-xs text-[#485a7d]">{tier.note}</p>
                    <ul className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-black/10 space-y-2.5 text-[13px] text-[#223359]">
                      {tier.items.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-[#0c3b9e] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={openDemo}
                    className={`mt-6 sm:mt-8 w-full min-h-[48px] sm:min-h-[44px] rounded-xl sm:rounded-lg py-2.5 text-[13.5px] sm:text-[13px] font-semibold transition-colors cursor-pointer ${
                      tier.featured
                        ? 'bg-[#001036] text-[#cfff66] hover:bg-[#0d255e]'
                        : 'bg-white border border-[#cdd8ec] text-[#001036] hover:bg-[#e8eef9]'
                    }`}
                  >
                    {tier.cta}
                  </button>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* 9. DARK FOREST CTA + 2-COL FAQ FLOWING INTO ACID-LIME 6-COLUMN FOOTER */}
        <div id="drime-cta" className="drime-cta-lime-footer rounded-t-[24px] sm:rounded-t-[38px] text-white overflow-hidden scroll-mt-10">
          {/* Bottom CTA */}
          <ScrollReveal className="mx-auto max-w-3xl px-5 sm:px-6 pt-20 pb-16 sm:pt-32 sm:pb-24 text-center">
            <h2 className="drime-display text-[clamp(2.1rem,6.5vw,3.65rem)] text-white">
              Stop losing time and start delivering faster
            </h2>
            <p className="mx-auto mt-4 max-w-md text-[14.5px] sm:text-[15px] leading-[1.6] text-[#c2d1ee]">
              Book a guided sandbox and see how Mandoob brings dispatch, sorting hubs, COD cash, and live tracking into one place.
            </p>
            <div className="mt-7 sm:mt-8">
              <button
                type="button"
                onClick={openDemo}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[#7bfa00] px-7 py-3 text-[14px] font-semibold text-[#001036] hover:bg-[#8eff24] transition-colors shadow-[0_14px_30px_-10px_rgba(123,250,0,0.55)] cursor-pointer hover-lift"
              >
                Try Mandoob for free
              </button>
            </div>
          </ScrollReveal>

          {/* 2-Column Dark Translucent FAQ +/- Accordion */}
          <section id="drime-faq" className="mx-auto max-w-[1120px] px-4 sm:px-8 pb-16 sm:pb-36 scroll-mt-16 text-left">
            <ScrollReveal>
              <p className="text-[11.5px] font-semibold tracking-[0.02em] text-[#8eff24]">
                Built for courier companies &amp; 3PL fleets
              </p>
              <h2 className="drime-display mt-2.5 text-[clamp(1.8rem,5vw,2.85rem)] text-white">
                Find the answers that you need
              </h2>
              <p className="mt-2 text-[14px] text-[#b0c2e6]">
                Clear answers for operations leads, hub managers, and fleet owners.
              </p>
            </ScrollReveal>

            <div className="mt-8 sm:mt-10 grid gap-3 sm:gap-3.5 md:grid-cols-2 items-start">
              {[FAQ_LEFT, FAQ_RIGHT].map((col, colIdx) => (
                <div key={colIdx} className="space-y-3 sm:space-y-3.5">
                  {col.map((item, idx) => {
                    const id = `${colIdx === 0 ? 'L' : 'R'}-${idx}`;
                    const isOpen = openFaq === id;
                    return (
                      <div
                        key={id}
                        className={`rounded-xl border transition-colors overflow-hidden backdrop-blur-xs ${
                          isOpen
                            ? 'border-[#7bfa00]/45 bg-[#0d255e]/90'
                            : 'border-white/12 bg-[#071a4a]/75'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? '' : id)}
                          aria-expanded={isOpen}
                          className="flex min-h-[56px] w-full items-center justify-between gap-3.5 px-4 sm:px-5 py-3.5 sm:py-4 text-left cursor-pointer"
                        >
                          <span className="text-[13.5px] sm:text-[14px] font-semibold leading-snug text-white">
                            {item.q}
                          </span>
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                              isOpen
                                ? 'border-[#7bfa00] bg-[#7bfa00] text-[#001036]'
                                : 'border-white/20 bg-white/8 text-white'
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
                            <p className="px-4 sm:px-5 pb-4 text-[13px] leading-[1.6] text-[#d2ddf5]">
                              {item.a}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>

          {/* 10. ACID CHARTREUSE LIME FOOTER (Mobile +/- Accordions · Desktop 6-Column Grid) */}
          <footer className="mx-auto max-w-[1260px] px-5 sm:px-10 pt-10 pb-20 sm:pb-24 text-[#001036] text-left">
            <div className="mb-8 sm:mb-10 flex items-center justify-between flex-wrap gap-4">
              <div className="flex flex-col items-start gap-2.5">
                <a
                  href="#drime-top"
                  className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#001036] rounded-md"
                  aria-label="Mandoob home"
                >
                  <img
                    src="/assets/aistudio/04_Connected_M_96118d70.png"
                    alt="Mandoob"
                    className="h-14 sm:h-16 w-auto object-contain"
                    width={635}
                    height={285}
                  />
                </a>
                <p className="text-[12px] font-medium text-[#0b2254]">
                  The complete courier platform for your fleet.
                </p>
              </div>
              <button
                type="button"
                onClick={openDemo}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#001036] px-4 py-2 text-[12.5px] font-semibold text-[#cfff66] hover:bg-[#0d255e] transition-colors cursor-pointer"
              >
                Book a demo <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Mobile +/- Accordion Footer */}
            <div className="sm:hidden divide-y divide-[#001036]/15 border-y border-[#001036]/15 text-[13px]">
              {FOOTER_COLUMNS.map((col) => {
                const isOpen = openFooterCol === col.title;
                return (
                  <div key={col.title}>
                    <button
                      type="button"
                      onClick={() => setOpenFooterCol(isOpen ? '' : col.title)}
                      aria-expanded={isOpen}
                      className="flex min-h-[50px] w-full items-center justify-between py-2 text-left cursor-pointer"
                    >
                      <span className="font-bold text-[#001036]">{col.title}</span>
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#001036]/20 text-[#001036]"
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
                        <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 pb-4 text-[12.5px] text-[#152d61]">
                          {col.links.map((label) => (
                            <li key={label}>
                              <button
                                type="button"
                                onClick={openDemo}
                                className="min-h-[32px] hover:text-[#001036] text-left cursor-pointer"
                              >
                                {label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tablet / Desktop 6-Column Footer */}
            <div className="hidden sm:grid sm:grid-cols-3 lg:grid-cols-6 gap-8 text-[12px]">
              {FOOTER_COLUMNS.map((col) => (
                <div key={col.title}>
                  <h3 className="font-bold text-[#001036] mb-3">{col.title}</h3>
                  <ul className="space-y-2 text-[#152d61]">
                    {col.links.map((label) => (
                      <li key={label}>
                        <button
                          type="button"
                          onClick={openDemo}
                          className="hover:text-[#001036] hover:underline transition-colors text-left cursor-pointer"
                        >
                          {label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-10 sm:mt-14 pt-6 border-t border-[#001036]/12 flex flex-wrap items-center justify-between gap-4 text-[11px] font-medium text-[#0b2254]">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span>Terms of Service</span>
                <span>Privacy Policy</span>
                <span>Security</span>
                <span>Cookie Policy</span>
                <span>SLA Notice</span>
              </div>
              <div className="flex items-center gap-4">
                <span>© 2026 Mandoob</span>
                <button
                  type="button"
                  onClick={() => setLang((prev) => (prev === 'English' ? 'العربية' : 'English'))}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#001036]/20 bg-white/35 px-3 py-1 text-[11px] font-semibold text-[#001036] hover:bg-white/60 transition-colors cursor-pointer"
                >
                  <Globe className="h-3 w-3" aria-hidden="true" />
                  <span>{lang}</span>
                </button>
              </div>
            </div>
          </footer>
        </div>
      </main>

      {/* Demo Booking Modal */}
      {demoOpen ? (
        <div
          className="modal-backdrop-anim fixed inset-0 z-50 flex items-center justify-center bg-[#001036]/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drime-demo-title"
        >
          <div className="modal-card-anim relative w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-[#dce4f2] text-left">
            <button
              type="button"
              onClick={() => setDemoOpen(false)}
              aria-label="Close demo dialog"
              className="absolute right-4 top-4 rounded-lg p-2 text-[#52658a] hover:bg-[#e8eef9] hover:text-[#001036] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {sent ? (
              <div className="py-6 text-center">
                <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#e4ffbd] text-[#0c3b9e]">
                  <Check className="h-5 w-5" />
                </span>
                <h3 id="drime-demo-title" className="drime-display text-2xl text-[#001036]">
                  Sandbox request received
                </h3>
                <p className="mt-2 text-sm text-[#485a7d]">
                  Thanks {fullName}. In the live site, {company} would receive setup details at {email}.
                </p>
                <button
                  type="button"
                  onClick={() => setDemoOpen(false)}
                  className="mt-6 min-h-[44px] rounded-lg bg-[#7bfa00] px-6 py-2.5 text-sm font-semibold text-[#001036] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="flex items-center gap-2 text-[#0c3b9e] text-xs font-semibold mb-1.5">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Guided Fleet Demo</span>
                </div>
                <h3 id="drime-demo-title" className="drime-display text-2xl text-[#001036]">
                  Try Mandoob for your fleet
                </h3>
                <p className="mt-1.5 text-xs text-[#485a7d]">
                  Explore live dispatch, driver apps, multi-hub sorting, and COD settlement.
                </p>

                <div className="mt-5 space-y-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="dr-name" className="block text-xs font-semibold text-[#001036] mb-1">
                        Full name
                      </label>
                      <input
                        id="dr-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Tariq Al-Harbi"
                        className="w-full min-h-[42px] rounded-lg border border-[#cdd8ec] bg-[#f2f5fb] px-3 py-2 text-sm text-[#001036] focus:border-[#7bfa00] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="dr-company" className="block text-xs font-semibold text-[#001036] mb-1">
                        Company
                      </label>
                      <input
                        id="dr-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="SwiftLine Express"
                        className="w-full min-h-[42px] rounded-lg border border-[#cdd8ec] bg-[#f2f5fb] px-3 py-2 text-sm text-[#001036] focus:border-[#7bfa00] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="dr-email" className="block text-xs font-semibold text-[#001036] mb-1">
                      Work email
                    </label>
                    <input
                      id="dr-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ops@company.com"
                      className="w-full min-h-[42px] rounded-lg border border-[#cdd8ec] bg-[#f2f5fb] px-3 py-2 text-sm text-[#001036] focus:border-[#7bfa00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="dr-fleet" className="block text-xs font-semibold text-[#001036] mb-1">
                      Active drivers
                    </label>
                    <select
                      id="dr-fleet"
                      value={fleet}
                      onChange={(e) => setFleet(e.target.value)}
                      className="w-full min-h-[42px] rounded-lg border border-[#cdd8ec] bg-[#f2f5fb] px-3 py-2 text-sm text-[#001036] focus:border-[#7bfa00] focus:outline-none"
                    >
                      <option value="Under 15 drivers">Under 15 drivers</option>
                      <option value="15–50 drivers">15–50 drivers</option>
                      <option value="51–200 drivers">51–200 drivers</option>
                      <option value="200+ drivers">200+ drivers</option>
                    </select>
                  </div>
                  {formErr ? <p className="text-xs font-medium text-red-700" role="alert">{formErr}</p> : null}
                  <button
                    type="submit"
                    className="w-full min-h-[46px] rounded-lg bg-[#7bfa00] py-2.5 text-sm font-semibold text-[#001036] hover:bg-[#6ee600] transition-colors cursor-pointer"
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
