export const ASSETS = {
  bentoMap: '/src/assets/images/mandoob_bento_map_1797631019624.jpg',
  driverPod: '/src/assets/images/mandoob_driver_pod_1797630568487.jpg',
  hubSorting: '/src/assets/images/mandoob_hub_sorting_1797630567582.jpg',
  heroHorizon: '/src/assets/images/mandoob_backdrop_horizon_1797631019262.jpg',
  parcelA: '/src/assets/images/mandoob_parcel_doorstep_a_1797632063220.jpg',
  parcelB: '/src/assets/images/mandoob_parcel_doorstep_b_1797632064604.jpg',
  driverPinA: '/src/assets/images/mandoob_driver_pin_a_1797632063948.jpg',
  driverPinB: '/src/assets/images/mandoob_driver_pin_b_1797632064503.jpg',
};

export interface ComparisonItem {
  capability: string;
  mandoob: string;
  typical: string;
}

export const BEYOND_DELIVERY_ROWS: ComparisonItem[] = [
  {
    capability: 'End-To-End Order Lifecycle',
    mandoob: 'From booking & pickup to hub sorting, delivery, and invoicing',
    typical: 'Focused on final delivery stop only',
  },
  {
    capability: 'Billing & Invoicing System',
    mandoob: 'Built-in rating engine, B2B invoicing, and COD settlement',
    typical: 'Requires separate spreadsheets or billing tools',
  },
  {
    capability: 'Full Accounting Support',
    mandoob: '3-party wallets (Merchant, Driver, Company) & shift reports',
    typical: 'Not included natively',
  },
  {
    capability: 'Deep Customer Management',
    mandoob: 'Merchant profiles, custom rate cards, credit limits',
    typical: 'Basic recipient contact info only',
  },
  {
    capability: 'Chain of Custody Tracking',
    mandoob: 'Multi-hub inbound scans, rack sorting, and returns',
    typical: 'Rarely supported beyond basic status updates',
  },
  {
    capability: 'Role-Based Permissions',
    mandoob: 'Dispatcher, Admin, Hub Staff, Finance & Merchant roles',
    typical: 'Single basic dispatcher login',
  },
];

export interface TestimonialItem {
  quote: string;
  author: string;
  company: string;
  region: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      '“Mandoob became the backbone of our courier operation. Dispatch, driver COD tracking, and merchant billing now sit in one clean system instead of four disconnected tools.”',
    author: 'Client Name Placeholder',
    company: 'Regional Express Courier',
    region: 'UAE',
  },
  {
    quote:
      '“We tested several global delivery platforms and most failed on Cash on Delivery and hub sorting. Moving our riders over took less than two weeks.”',
    author: 'Client Name Placeholder',
    company: 'SwiftLine Last-Mile',
    region: 'Saudi Arabia',
  },
  {
    quote:
      '“Merchants stopped sending orders over WhatsApp and phone calls. They upload bulk CSV files themselves and track every parcel under our own brand.”',
    author: 'Client Name Placeholder',
    company: 'Metro Parcel Network',
    region: 'Jordan',
  },
  {
    quote:
      '“End-of-shift cash reconciliation used to take finance two hours a night. Every collected COD amount now matches the driver wallet automatically.”',
    author: 'Client Name Placeholder',
    company: 'Gulf Rapid Logistics',
    region: 'Kuwait',
  },
];

export interface PricingTier {
  name: string;
  price: string;
  period: string;
  highlight: boolean;
  ctaLabel: string;
  features: string[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    name: 'Demo',
    price: 'Free',
    period: '14-day guided sandbox',
    highlight: false,
    ctaLabel: 'Try Demo Free',
    features: [
      'Full feature walkthrough',
      'Unlimited test orders',
      'Unlimited dispatcher seats',
      'Driver app preview (iOS & Android)',
      'No credit card required',
      'Custom workflow review',
    ],
  },
  {
    name: 'Business',
    price: '$239',
    period: 'Per month · illustrative',
    highlight: true,
    ctaLabel: 'Book a Meeting',
    features: [
      '1,500 monthly deliveries included',
      'Dispatcher Panel & Admin Console',
      'Driver Mobile App & COD Wallets',
      'Merchant Portal & Bulk CSV Import',
      'Branded Live Tracking Page',
      'Customer API & Webhooks',
    ],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'High-volume & multi-branch',
    highlight: false,
    ctaLabel: 'Book a Meeting',
    features: [
      'Everything in Business plan',
      'Full White-Label Customer Portal',
      'Branded Customer & Driver Apps',
      'Custom Domains & Sender IDs',
      'Multi-Hub & Call Masking',
      'Zero Mandoob branding',
    ],
  },
];

export const ONRO_FAQS = [
  {
    q: 'What is courier management software?',
    a: 'It is an all-in-one platform that runs a delivery company’s daily operations—connecting dispatchers, drivers, hub staff, merchant clients, billing, and recipient tracking in one workflow.',
  },
  {
    q: 'How does Mandoob handle Cash on Delivery (COD)?',
    a: 'Each COD order displays the exact collection value in the driver app. Once delivered, the amount debits the driver’s wallet automatically until finance confirms physical handover and settles net payouts to merchants.',
  },
  {
    q: 'Can we run our own brand instead of Mandoob?',
    a: 'Yes. White-label plans let you apply your own logo, brand colors, custom domain, sender ID for WhatsApp/SMS, and dedicated branded mobile apps.',
  },
  {
    q: 'Does Mandoob support both on-demand and hub-based delivery?',
    a: 'Yes. Configure direct point-to-point express runs, same-day multi-stop routes, scheduled deliveries, or full hub-and-spoke pickup, sorting, and return workflows.',
  },
  {
    q: 'Is Mandoob suitable for small growing courier fleets?',
    a: 'Yes. Start with core dispatching, driver apps, and COD tracking—then add multi-branch hubs, branded apps, and custom integrations as volume scales.',
  },
  {
    q: 'How fast can we launch our active fleet?',
    a: 'Most teams import driver rosters, merchant accounts, and rate cards via CSV and go live within 1–2 weeks.',
  },
];

export const UX_RATIONALE: Record<string, {label: string; why: string}> = {
  hero: {
    label: '01 · Hero & Delivery Workflow Orbit',
    why: 'Mirrors Onro’s asymmetric hero: immediately visualizes every courier order model (On-Demand, Same-Day, Hub-Based, Multi-Stop, Returns) next to a clear value proposition and trust ratings.',
  },
  metrics: {
    label: '02 · Logos & Scale Metrics Strip',
    why: 'Builds instant B2B credibility right below the fold with courier fleet logos and 3 concrete scale stats (replace placeholders with real Mandoob figures).',
  },
  platform: {
    label: '03 · All-in-One Workflows, Roles & Lifecycle',
    why: 'Shows the entire B2B2C ecosystem upfront: flexible order types + live dispatch table, every role inside the company, and the First → Mid → Last Mile lifecycle.',
  },
  dispatcher: {
    label: '04 · Dispatcher Command Center',
    why: 'Dedicated section for Ops Managers covering Route Planning, Auto Dispatching, Shipment Labels, Inbound Hub Scanning, Monitoring, Scheduling, and Invoicing.',
  },
  driver: {
    label: '05 · Driver App On The Road',
    why: 'Dual mobile showcase proving drivers get an effortless app for route execution, barcode scanning, job offers, Proof of Delivery, COD collection, and earnings.',
  },
  customer: {
    label: '06 · Customer & Merchant Experience',
    why: 'Shows courier owners how Mandoob helps them win bigger merchant clients via self-serve booking, WhatsApp/SMS/Email alerts, bulk CSV import, and branded tracking.',
  },
  compare: {
    label: '07 · Beyond Delivery Management',
    why: 'Positions Mandoob above lightweight driver-tracking apps by proving built-in billing, accounting, chain-of-custody hubs, and role permissions.',
  },
  integrations: {
    label: '08 · Integrations Ecosystem (Non-Technical)',
    why: 'Replaces developer code blocks with Onro’s visual ecosystem hub (Shopify, WooCommerce, Stripe, WhatsApp, Twilio, Maps, Zapier) tailored to business owners.',
  },
  whitelabel: {
    label: '09 · White-Label Customization Grid',
    why: 'Onro’s #1 commercial hook: proves courier companies can customize Logo, Colors, Domain, Services, Languages (incl. Arabic RTL), Vehicles, Zones, Driver Pay Models, and Pricing Rules.',
  },
  testimonials: {
    label: '10 · Customer Proof',
    why: 'Attributable quotes from courier operators placed directly above pricing to reduce buying risk.',
  },
  pricing: {
    label: '11 · 3-Tier Pricing (Demo · Business · Enterprise)',
    why: 'Matches Onro’s exact packaging logic: free sandbox, clear usage-based Business plan, and custom Enterprise white-label tier.',
  },
  faq: {
    label: '12 · FAQ & Final CTA',
    why: 'Answers last-minute switching objections cleanly before one unmistakable conversion CTA.',
  },
};
