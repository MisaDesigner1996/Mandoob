export const BACKDROP_IMAGES = {
  heroHorizon: '/src/assets/images/mandoob_backdrop_horizon_1797631019262.jpg',
  ctaCoastal: '/src/assets/images/mandoob_backdrop_cta_1797631018533.jpg',
  bentoMap: '/src/assets/images/mandoob_bento_map_1797631019624.jpg',
  hubSorting: '/src/assets/images/mandoob_hub_sorting_1797630567582.jpg',
  driverPod: '/src/assets/images/mandoob_driver_pod_1797630568487.jpg',
};

export interface PricingTierPoint {
  deliveries: number;
  label: string;
  monthlyPrice: number;
  overageRate: string;
}

export const PRICING_STEPS: PricingTierPoint[] = [
  {deliveries: 1500, label: '1,500', monthlyPrice: 149, overageRate: '$0.09'},
  {deliveries: 3000, label: '3,000', monthlyPrice: 229, overageRate: '$0.08'},
  {deliveries: 5000, label: '5,000', monthlyPrice: 319, overageRate: '$0.07'},
  {deliveries: 10000, label: '10,000', monthlyPrice: 499, overageRate: '$0.06'},
  {deliveries: 25000, label: '25,000', monthlyPrice: 899, overageRate: '$0.05'},
  {deliveries: 50000, label: '50,000', monthlyPrice: 1490, overageRate: '$0.04'},
];

export interface ComparisonRow {
  feature: string;
  mandoob: {status: 'yes' | 'partial' | 'no'; note: string};
  onro: {status: 'yes' | 'partial' | 'no'; note: string};
  onfleet: {status: 'yes' | 'partial' | 'no'; note: string};
  sheets: {status: 'yes' | 'partial' | 'no'; note: string};
  legacy: {status: 'yes' | 'partial' | 'no'; note: string};
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: '3-Party COD Wallets',
    mandoob: {status: 'yes', note: 'Built into every plan'},
    onro: {status: 'yes', note: 'Available'},
    onfleet: {status: 'no', note: 'Not native'},
    sheets: {status: 'partial', note: 'Manual reconciliation'},
    legacy: {status: 'partial', note: 'Add-on module'},
  },
  {
    feature: 'Unlimited Dispatcher Seats',
    mandoob: {status: 'yes', note: 'Included on all tiers'},
    onro: {status: 'yes', note: 'Volume-based pricing'},
    onfleet: {status: 'partial', note: 'Tiered task caps'},
    sheets: {status: 'yes', note: 'No seat fees'},
    legacy: {status: 'no', note: 'Paid per user seat'},
  },
  {
    feature: 'White-Label Custom Domain',
    mandoob: {status: 'yes', note: 'Portal & tracking included'},
    onro: {status: 'partial', note: 'Enterprise tier only'},
    onfleet: {status: 'partial', note: 'Limited branding'},
    sheets: {status: 'no', note: 'No client portal'},
    legacy: {status: 'partial', note: 'Custom quote required'},
  },
  {
    feature: 'Hub Barcode & Bag Sorting',
    mandoob: {status: 'yes', note: 'Inbound, rack & return'},
    onro: {status: 'yes', note: 'Available'},
    onfleet: {status: 'partial', note: 'Basic barcode scan'},
    sheets: {status: 'no', note: 'Paper manifests'},
    legacy: {status: 'yes', note: 'Heavy setup required'},
  },
  {
    feature: 'WhatsApp Business Alerts',
    mandoob: {status: 'yes', note: 'Native templates'},
    onro: {status: 'yes', note: 'Via integration'},
    onfleet: {status: 'partial', note: 'SMS focused'},
    sheets: {status: 'no', note: 'Manual chat groups'},
    legacy: {status: 'no', note: 'Third-party gateway'},
  },
  {
    feature: 'English & Arabic (RTL)',
    mandoob: {status: 'yes', note: 'Native bilingual UX'},
    onro: {status: 'yes', note: 'Supported'},
    onfleet: {status: 'partial', note: 'English-first'},
    sheets: {status: 'partial', note: 'Manual formatting'},
    legacy: {status: 'partial', note: 'Partial localization'},
  },
  {
    feature: 'Fast Onboarding Time',
    mandoob: {status: 'yes', note: 'Live in 1–2 weeks'},
    onro: {status: 'partial', note: '2–4 weeks typical'},
    onfleet: {status: 'yes', note: 'Self-serve launch'},
    sheets: {status: 'yes', note: 'Breaks past 50 drops'},
    legacy: {status: 'no', note: 'Months of IT rollout'},
  },
];

export interface UxNote {
  section: string;
  question: string;
  rationale: string;
}

export const UX_NOTES: Record<string, UxNote> = {
  hero: {
    section: '01 · Hero Showcase',
    question: 'Is this built for a real courier fleet like mine?',
    rationale: 'Atmospheric horizon backdrop frames a live Dispatch Console so buyers grasp the complete command center within 3 seconds.',
  },
  codSplit: {
    section: '02 · COD & Wallets Split',
    question: 'Does it stop cash leakage and manual payout disputes?',
    rationale: 'COD reconciliation is the #1 daily pain for courier owners in MENA/emerging markets—leading with it immediately differentiates Mandoob from Onfleet.',
  },
  podSplit: {
    section: '03 · Verification & Exceptions Split',
    question: 'How do we stop fake delivery marks and failed-drop arguments?',
    rationale: 'Transparent visual breakdown of verified POD (scan, photo, OTP, signature) vs. flagged exceptions builds operational trust.',
  },
  whiteLabel: {
    section: '04 · Branded Domain & API Layer',
    question: 'Will my merchant clients see my brand and connect their stores?',
    rationale: 'Mirrors Onro’s strongest commercial hook (white-label ownership) paired with real integration code/webhook proofs.',
  },
  bento: {
    section: '05 · Platform Capabilities Bento',
    question: 'What tools do dispatchers, drivers, merchants, and recipients get?',
    rationale: '7 bespoke illustrated mini-UI cards replace boring icon lists and showcase depth across the entire B2B2C ecosystem.',
  },
  proof: {
    section: '06 · Operational Readiness Cards',
    question: 'Is this reliable software we can run a live fleet on?',
    rationale: 'Public-style live fleet map, uptime transparency, and changelog cards reassure risk-averse operations managers.',
  },
  pricing: {
    section: '07 · Volume Pricing Estimator',
    question: 'Will pricing punish us for adding more dispatchers or merchants?',
    rationale: 'Interactive slider communicates Onro-style volume fairness with unlimited seats—illustrative figures ready for client sign-off.',
  },
  compare: {
    section: '08 · Competitor Comparison Matrix',
    question: 'Why choose Mandoob over Onro, Onfleet, or spreadsheets?',
    rationale: 'Directly answers the exact buyer shortlist in a calm, scannable table without aggressive marketing hype.',
  },
};

export const INTEGRATION_SNIPPETS: Record<string, {label: string; code: string; events: Array<{method: string; path: string; status: string}>}> = {
  webhook: {
    label: 'Webhooks',
    code: `// Receive real-time delivery & COD updates
POST https://api.swiftline.com/mandoob-hook

{
  "order_id": "MDB-4082",
  "status": "delivered",
  "pod": { "barcode": true, "photo": true },
  "cod_collected": 64.00,
  "driver_id": "drv_tariq_14"
}`,
    events: [
      {method: 'POST', path: 'track.swiftline.com/hooks/assigned', status: '200'},
      {method: 'POST', path: 'track.swiftline.com/hooks/hub-scan', status: '200'},
      {method: 'POST', path: 'track.swiftline.com/hooks/pod-cod', status: '200'},
    ],
  },
  shopify: {
    label: 'Shopify',
    code: `// Automatic fulfillment sync from merchant store
Store: metro-apparel.myshopify.com
Trigger: Order Paid / COD Confirmed
Rule: Auto-assign by customer postal zone

-> Airway bill MDB-4089 created
-> Branded WhatsApp link queued`,
    events: [
      {method: 'GET', path: 'metro.store/orders/ready', status: '200'},
      {method: 'POST', path: 'track.swiftline.com/waybills', status: '201'},
      {method: 'POST', path: 'wa.swiftline.com/notify-eta', status: '200'},
    ],
  },
  rest: {
    label: 'REST API',
    code: `curl -X POST https://api.mandoob.io/v1/orders \\
  -H "Authorization: Bearer $API_KEY" \\
  -d '{
    "pickup": "Central Hub A",
    "dropoff": "Al Olaya, Tower B",
    "cod_amount": 64.00,
    "service": "same_day"
  }'`,
    events: [
      {method: 'POST', path: 'api.mandoob.io/v1/orders', status: '201'},
      {method: 'GET', path: 'api.mandoob.io/v1/orders/4082', status: '200'},
      {method: 'GET', path: 'api.mandoob.io/v1/wallets/cod', status: '200'},
    ],
  },
  csv: {
    label: 'Bulk CSV',
    code: `merchant_ref,recipient,zone,cod_amount,service
SHP-99412,Sara Mansoor,Downtown,112.00,express
SHP-99415,Faisal Nora,North Gate,0.00,same_day
SHP-99419,Omar Haddad,Harbor Rd,48.00,next_day

Validated: 3 rows · 0 address errors
Ready to batch assign to 2 routes`,
    events: [
      {method: 'POST', path: 'portal.swiftline.com/import/csv', status: '200'},
      {method: 'POST', path: 'portal.swiftline.com/labels/pdf', status: '200'},
      {method: 'POST', path: 'portal.swiftline.com/dispatch', status: '200'},
    ],
  },
};
