export type ViewMode = 'wireframe' | 'preview';

export interface MediaAsset {
  src: string;
  alt: string;
  ratioLabel: string;
  aspectClass: string;
  slotTitle: string;
  artDirection: string;
}

export const MEDIA_ASSETS: Record<'hero' | 'driverPod' | 'hubSorting' | 'fleetRoute', MediaAsset> = {
  hero: {
    src: '/src/assets/images/mandoob_hero_dispatch_1797630567994.jpg',
    alt: 'Electric last-mile delivery van parked in front of a contemporary glass logistics hub',
    ratioLabel: '16:9 · Hero Visual',
    aspectClass: 'aspect-[16/9]',
    slotTitle: 'Primary Editorial Hub & Fleet Visual',
    artDirection:
      'Custom studio-lit wide shot of a white express van at a glass logistics hub, paired cleanly with the Dispatcher Console frame and route map preview.',
  },
  driverPod: {
    src: '/src/assets/images/mandoob_driver_pod_1797630568487.jpg',
    alt: 'Courier driver scanning a parcel barcode with a smartphone at a sunlit doorstep',
    ratioLabel: '4:3 · Field Action',
    aspectClass: 'aspect-[4/3]',
    slotTitle: 'Proof of Delivery Scan Close-Up',
    artDirection:
      'Documentary close-up showing a uniformed driver scanning an unbranded parcel barcode on mobile—proving real field speed without stock smiles.',
  },
  hubSorting: {
    src: '/src/assets/images/mandoob_hub_sorting_1797630567582.jpg',
    alt: 'Minimalist modern courier sorting hub with organized kraft parcel shelving',
    ratioLabel: '16:9 · Facility Shot',
    aspectClass: 'aspect-[16/9]',
    slotTitle: 'Modern Sorting Hub Architecture',
    artDirection:
      'Spotless daylight hub interior with organized shelving to visually ground multi-branch, inbound scan, and line-haul P&D workflows.',
  },
  fleetRoute: {
    src: '/src/assets/images/mandoob_fleet_route_1797630567608.jpg',
    alt: 'Overhead aerial view of delivery vans moving through a clean urban intersection',
    ratioLabel: '4:3 · Aerial Route',
    aspectClass: 'aspect-[4/3]',
    slotTitle: 'Aerial Fleet Routing Perspective',
    artDirection:
      'Top-down architectural street intersection echoing the live GPS map—visualizing urban zone density and route balance.',
  },
};

export interface BottleneckItem {
  index: string;
  problemTitle: string;
  problemDetail: string;
  outcomeLabel: string;
  outcomeDetail: string;
}

export const BOTTLENECKS: BottleneckItem[] = [
  {
    index: '01',
    problemTitle: 'Manual dispatching in chat groups',
    problemDetail:
      'Sending addresses over WhatsApp breaks once daily volume passes 50 drops. Assignments slip, riders cross paths, and SLA misses pile up.',
    outcomeLabel: 'Mandoob shift',
    outcomeDetail:
      'Auto-assign shipments by zone, capacity, and proximity with one central live map.',
  },
  {
    index: '02',
    problemTitle: 'Untracked Cash on Delivery balances',
    problemDetail:
      'Paper manifests leave finance chasing drivers at end of shift and delaying payouts to angry merchant clients.',
    outcomeLabel: 'Mandoob shift',
    outcomeDetail:
      'Every collected COD amount posts straight to the driver wallet until cash is reconciled.',
  },
  {
    index: '03',
    problemTitle: 'Constant “Where is my parcel?” calls',
    problemDetail:
      'Support spends hours relaying updates between merchants, drivers, and end recipients with no shared timeline.',
    outcomeLabel: 'Mandoob shift',
    outcomeDetail:
      'Branded tracking links and automated WhatsApp or SMS alerts keep everyone informed automatically.',
  },
];

export type PlatformRoleKey = 'dispatcher' | 'driver' | 'merchant' | 'tracking';

export interface PlatformRole {
  key: PlatformRoleKey;
  tabLabel: string;
  userRole: string;
  headline: string;
  summary: string;
  capabilities: string[];
  metricNote: string;
}

export const PLATFORM_ROLES: PlatformRole[] = [
  {
    key: 'dispatcher',
    tabLabel: 'Dispatcher Console',
    userRole: 'Operations Team & Fleet Managers',
    headline: 'Control every order, zone, and rider from one screen',
    summary:
      'Monitor active stops, intervene on late deliveries, draw custom coverage zones, and switch cleanly between manual override and automated dispatch.',
    capabilities: [
      'Live fleet map with status filters and ETA warnings',
      'Auto-dispatch rules by zone, vehicle type, and workload',
      'Multi-drop route sequencing and exception reassignment',
      'Hub manifest overview and daily shift reconciliation',
    ],
    metricNote: 'Replaces 4–6 spreadsheets and dispatcher chat threads per branch.',
  },
  {
    key: 'driver',
    tabLabel: 'Driver App',
    userRole: 'Couriers & Riders (iOS / Android)',
    headline: 'A fast mobile workflow built for gloved hands on the road',
    summary:
      'Couriers receive ordered stop lists, navigate straight to the doorstep, scan barcodes, capture photo or signature proof, and track exact earnings.',
    capabilities: [
      'One-tap job accept, turn-by-turn navigation, and call masking',
      'Barcode scan handoff at pickup, hub, and doorstep',
      'Digital Proof of Delivery: photo, signature, OTP, and notes',
      'Live COD cash-in-hand balance and daily payout history',
    ],
    metricNote: 'Designed for low-friction onboarding under 15 minutes per rider.',
  },
  {
    key: 'merchant',
    tabLabel: 'Merchant Portal',
    userRole: 'Your E-Commerce & B2B Clients',
    headline: 'Give business clients self-serve booking and clean billing',
    summary:
      'Win and retain higher-volume merchants with a branded web portal where they upload orders in bulk, print labels, track SLAs, and download invoices.',
    capabilities: [
      'Single order creation and bulk CSV / Excel shipment imports',
      'Automated shipping label and airway bill generation',
      'Real-time order status board with failed-delivery reasons',
      'Transparent rate cards, COD payout statements, and invoices',
    ],
    metricNote: 'Cuts merchant onboarding and manual order-entry calls significantly.',
  },
  {
    key: 'tracking',
    tabLabel: 'Live Tracking',
    userRole: 'End Recipients',
    headline: 'Reduce failed deliveries with clear branded arrival updates',
    summary:
      'Send recipients a clean mobile tracking link under your own domain—complete with live driver pin, arrival window, delivery instructions, and instant rating.',
    capabilities: [
      'Custom-domain live map showing real-time ETA window',
      'Automated SMS and WhatsApp status milestones',
      'Pin-drop correction or safe-place note before arrival',
      'Post-delivery feedback score tied back to the rider',
    ],
    metricNote: 'Lowers inbound “where is my order?” inquiries directly.',
  },
];

export interface LifecycleStep {
  step: string;
  label: string;
  owner: string;
  title: string;
  detail: string;
  dataHandoff: string;
}

export const LIFECYCLE_STEPS: LifecycleStep[] = [
  {
    step: '01',
    label: 'Order Intake',
    owner: 'Merchant Portal · API · CSV',
    title: 'Shipments enter automatically in one format',
    detail:
      'Merchants book manually, upload spreadsheets, or push orders automatically via Shopify, WooCommerce, or REST API with validated addresses and COD totals.',
    dataHandoff: 'Creates airway bill, barcode ID, and expected fee record.',
  },
  {
    step: '02',
    label: 'Smart Dispatch',
    owner: 'Dispatch Engine · Rules',
    title: 'Orders group into balanced routes and zones',
    detail:
      'Assign express on-demand jobs to the nearest rider instantly, or batch same-day orders into optimized multi-stop routes matching vehicle capacity.',
    dataHandoff: 'Locks driver assignment, SLA deadline, and ETA window.',
  },
  {
    step: '03',
    label: 'Hub & Sorting',
    owner: 'Warehouse Staff · Scanners',
    title: 'Inbound scans keep multi-branch custody tight',
    detail:
      'Scan parcels arriving at the sorting center, group by zone rack, flag damaged or missing pieces, and hand over consolidated manifests to line-haul drivers.',
    dataHandoff: 'Updates chain-of-custody timestamp and zone bin location.',
  },
  {
    step: '04',
    label: 'Proof of Delivery',
    owner: 'Driver App · Recipient',
    title: 'Verified handoff closes the loop at the door',
    detail:
      'Drivers capture barcode scan, doorstep photo, recipient signature, or OTP verification—recording failed attempts with structured reasons for quick re-attempt.',
    dataHandoff: 'Triggers customer notification and POD archive link.',
  },
  {
    step: '05',
    label: 'Billing & COD',
    owner: 'Finance · 3-Party Ledger',
    title: 'Cash collected and client invoices reconcile automatically',
    detail:
      'Cash received by riders posts as a driver wallet debit. At shift end, finance confirms handover, credits merchant balances, and issues itemized B2B invoices.',
    dataHandoff: 'Closes ledger across Merchant, Driver, and Company accounts.',
  },
];

export interface CourierModel {
  index: string;
  title: string;
  fit: string;
  description: string;
  keyModules: string;
}

export const COURIER_MODELS: CourierModel[] = [
  {
    index: '01',
    title: 'On-Demand Express',
    fit: 'Point-to-point · 45–90 min SLA',
    description:
      'Instant auto-assignment to the closest available bike or van for urgent documents, pharmacy runs, and direct urban pickups.',
    keyModules: 'Auto-dispatch · Live ETA · Instant alerts',
  },
  {
    index: '02',
    title: 'Same-Day & Next-Day',
    fit: 'Multi-stop · E-commerce fulfillment',
    description:
      'Batch hundreds of merchant pickups into tight neighborhood routes to maximize drops per rider and protect per-parcel margins.',
    keyModules: 'Bulk CSV · Route clustering · Re-attempt flow',
  },
  {
    index: '03',
    title: 'Hub & Line-Haul P&D',
    fit: 'Cross-city · Sorting centers',
    description:
      'Track every parcel from merchant pickup to origin hub, line-haul transfer, destination sort, and final last-mile handover.',
    keyModules: 'Barcode scans · Bag manifests · Returns tracking',
  },
  {
    index: '04',
    title: 'Multi-Branch & 3PL',
    fit: 'Regional networks · Hybrid fleets',
    description:
      'Run separate cities, pricing rules, and client rate cards from one admin roof—with clean role permissions for branch managers.',
    keyModules: 'Branch roles · Custom rate cards · API webhooks',
  },
];

export interface IntegrationGroup {
  category: string;
  description: string;
  items: string[];
}

export const INTEGRATION_GROUPS: IntegrationGroup[] = [
  {
    category: 'E-Commerce Stores',
    description: 'Pull merchant orders and push tracking states automatically.',
    items: ['Shopify', 'WooCommerce', 'Magento', 'Salla / Zid'],
  },
  {
    category: 'Messaging & Alerts',
    description: 'Meet recipients where they actually read updates.',
    items: ['WhatsApp Business', 'Twilio SMS', 'Email SMTP', 'Push Alerts'],
  },
  {
    category: 'Payments & Accounting',
    description: 'Online prepaid checkout and cleaner invoice exports.',
    items: ['Stripe', 'Tap / HyperPay', 'Xero Export', 'QuickBooks CSV'],
  },
  {
    category: 'Developer API',
    description: 'Plug directly into custom ERPs, WMS, and checkout flows.',
    items: ['REST API', 'Order Webhooks', 'Tracking Embed', 'Sandbox Keys'],
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How long does it take to move our fleet onto Mandoob?',
    answer:
      'Most courier companies launch dispatcher operations, zones, and driver accounts within 1–2 weeks. We help import existing merchant rate cards, active driver rosters, and historical CSV templates before go-live.',
  },
  {
    question: 'Can merchants and recipients see our brand instead of Mandoob?',
    answer:
      'Yes. White-label plans let you put your own logo, brand colors, and custom domain across the Merchant Portal, tracking links, automated messages, and optionally dedicated iOS and Android apps.',
  },
  {
    question: 'How does Cash on Delivery (COD) reconciliation work?',
    answer:
      'Every order marked COD displays the exact collection amount inside the driver app. Once marked delivered, the sum debits the driver wallet. Finance records physical cash handover to clear the driver balance and settle net payouts to merchants.',
  },
  {
    question: 'How is Mandoob priced as our delivery volume grows?',
    answer:
      'Pricing scales predictably by monthly shipment volume with unlimited dispatcher seats—never penalizing you for adding operations staff, accountants, or merchant portal users. Final tiers are shared during your demo.',
  },
  {
    question: 'Does the platform support Arabic (RTL) and English together?',
    answer:
      'Yes. Placeholders in this wireframe are in English first, and the planned product architecture supports full bilingual English / Arabic (RTL) switching across dispatcher panels, driver apps, and recipient tracking links.',
  },
];
