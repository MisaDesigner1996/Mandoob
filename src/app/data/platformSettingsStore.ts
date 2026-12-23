export const PLATFORM_SETTINGS_KEY = 'mandoob_platform_settings_v1';
const SYNC_EVENT = 'mandoob-platform-sync';

export interface CompanyProfileData {
  legalName: string;
  brandName: string;
  crNumber: string;
  vatNumber: string;
  website: string;
  privacyUrl: string;
  termsUrl: string;
  address: string;
  aboutEn: string;
  aboutAr: string;
}

export interface ProjectSettingsData {
  webhookSecret: string;
  country: string;
  callPrefix: string;
  phoneCode: string;
  currency: string;
  defaultWorkingTypeId: string;
  defaultCustomerWithdrawRule: string;
  defaultZone: string;
  trackingLinkExpiryDays: number;
  lengthUnit: 'Kilometer' | 'Mile';
  lengthUnitFormat: 'Short' | 'Full';
  dateFormat: 'yyyy/MM/dd' | 'dd/MM/yyyy' | 'MM/dd/yyyy';
  timeFormat: '12h' | '24h';
  commissionRoundStep: number;
  promotionRoundStep: number;
  orderPriceRoundStep: number;
  customerPaymentValues: number[];
  driverPaymentValues: number[];
}

export interface AppsCustomizationData {
  customerSignupMode: 'Open' | 'OTP Verified' | 'Admin Approval';
  driverSignupMode: 'Self-Registration (Review)' | 'Invite Only';
  maxDropoffsPerOrder: number;
  allowGuestTracking: boolean;
  requireEmailOnSignup: boolean;
  socialLogins: {
    google: boolean;
    apple: boolean;
    facebook: boolean;
  };
  minCustomerAppVersion: string;
  minDriverAppVersion: string;
  maintenanceMode: boolean;
}

export interface LanguageStringItem {
  id: string;
  key: string;
  section: 'Customer App' | 'Driver App' | 'Dispatcher' | 'Notifications';
  en: string;
  ar: string;
}

export interface BrandingData {
  primaryColor: string;
  accentColor: string;
  canvasColor: string;
  appTitle: string;
  taglineEn: string;
  taglineAr: string;
  emailFooter: string;
  useCompactLogo: boolean;
}

export interface PlatformTag {
  id: string;
  name: string;
  entity: 'Customer' | 'Driver' | 'Order';
  color: string;
  description: string;
}

export interface CustomFieldConfig {
  id: string;
  name: string;
  key: string;
  entity: 'Order' | 'Customer' | 'Driver';
  fieldType: 'Text' | 'Number' | 'Select' | 'Boolean' | 'JSON';
  required: boolean;
  options: string;
  active: boolean;
}

export type IntegrationCategoryId =
  | 'pos'
  | 'maps'
  | 'email'
  | 'messaging'
  | 'payment'
  | 'voip'
  | 'masking'
  | 'crm'
  | 'support'
  | 'accounting';

export interface IntegrationConnector {
  id: string;
  category: IntegrationCategoryId;
  name: string;
  description: string;
  connected: boolean;
  environment: 'Sandbox' | 'Production';
  endpointOrAccount: string;
  lastSyncedAt: string;
}

export interface ConsoleUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  groupId: string;
  voipLine: string;
  zoneScope: string;
  active: boolean;
  lastActive: string;
}

export type PermissionModuleKey =
  | 'dashboard'
  | 'orders'
  | 'drivers'
  | 'customers'
  | 'accounting'
  | 'operationSetup'
  | 'pricing'
  | 'comms'
  | 'settings';

export interface PermissionGroup {
  id: string;
  name: string;
  description: string;
  isSystem?: boolean;
  permissions: Record<PermissionModuleKey, { view: boolean; edit: boolean; delete: boolean }>;
}

export interface WhitelistEntry {
  id: string;
  role: 'Customer' | 'Driver';
  name: string;
  phone: string;
  reason: string;
  addedAt: string;
  active: boolean;
}

export interface PlatformSettingsStoreData {
  companyProfile: CompanyProfileData;
  projectSettings: ProjectSettingsData;
  appsConfig: AppsCustomizationData;
  languageStrings: LanguageStringItem[];
  branding: BrandingData;
  tags: PlatformTag[];
  customFields: CustomFieldConfig[];
  integrations: IntegrationConnector[];
  adminUsers: ConsoleUser[];
  permissionGroups: PermissionGroup[];
  securityWhitelist: WhitelistEntry[];
}

export const PERMISSION_MODULE_LABELS: Record<PermissionModuleKey, string> = {
  dashboard: 'Dashboard',
  orders: 'Orders & Dispatch',
  drivers: 'Drivers & Fleet',
  customers: 'Customers & Merchants',
  accounting: 'Accounting & Payouts',
  operationSetup: 'Operation Setup',
  pricing: 'Pricing & Rates',
  comms: 'Comms & Support',
  settings: 'Platform Settings & Access',
};

const ALL_TRUE = { view: true, edit: true, delete: true };
const VIEW_EDIT = { view: true, edit: true, delete: false };
const VIEW_ONLY = { view: true, edit: false, delete: false };
const NONE = { view: false, edit: false, delete: false };

export const INTEGRATION_CATEGORY_META: Record<
  IntegrationCategoryId,
  { title: string; titleAr: string; description: string }
> = {
  pos: {
    title: 'POS',
    titleAr: 'نقاط البيع',
    description: 'Sync online stores and restaurant point-of-sale orders into Mandoob.',
  },
  maps: {
    title: 'Map Services',
    titleAr: 'خدمات الخرائط',
    description: 'Choose geocoding, tiles, and ETA routing engines per platform.',
  },
  email: {
    title: 'Email',
    titleAr: 'خدمة البريد',
    description: 'Connect transactional email gateways for invoices, alerts, and digests.',
  },
  messaging: {
    title: 'Messaging',
    titleAr: 'بوابة الرسائل',
    description: 'SMS OTP and WhatsApp delivery notification providers.',
  },
  payment: {
    title: 'Payment Gateway',
    titleAr: 'بوابات الدفع',
    description: 'Online card payments, BenefitPay, and wallet top-up processors.',
  },
  voip: {
    title: 'VoIP',
    titleAr: 'الاتصال الصوتي',
    description: 'Browser-based dispatcher calling lines with call logging.',
  },
  masking: {
    title: 'Call Masking',
    titleAr: 'إخفاء الأرقام',
    description: 'Proxy driver and customer phone numbers privately during active trips.',
  },
  crm: {
    title: 'CRM',
    titleAr: 'أنظمة العملاء',
    description: 'Sync merchant accounts, leads, and delivery volume to your CRM.',
  },
  support: {
    title: 'Support',
    titleAr: 'برامج الدعم',
    description: 'Connect live chat widgets and external helpdesk ticketing.',
  },
  accounting: {
    title: 'Accounting',
    titleAr: 'برامج المحاسبة',
    description: 'Export invoices, VAT lines, and driver payouts to accounting software.',
  },
};

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettingsStoreData = {
  companyProfile: {
    legalName: 'Mandoob Logistics Co. W.L.L.',
    brandName: 'Mandoob Bahrain',
    crNumber: 'CR-148209-1',
    vatNumber: '200019483200002',
    website: 'https://mandoob.bh',
    privacyUrl: 'https://mandoob.bh/privacy',
    termsUrl: 'https://mandoob.bh/terms',
    address: 'Tower 2, Floor 8, Seef District, Manama, Kingdom of Bahrain',
    aboutEn:
      'Mandoob connects Bahrain merchants, hubs, and couriers on a single real-time last-mile operations platform.',
    aboutAr:
      'تربط منصة مندوب التجار ومراكز الفرز والسائقين في مملكة البحرين ضمن منصة تشغيل فورية موحدة.',
  },
  projectSettings: {
    webhookSecret: 'mnd_wh_9Xk2fL8pQ4vR7tB1',
    country: 'BH : Bahrain',
    callPrefix: '+',
    phoneCode: '973',
    currency: 'BHD : Bahraini Dinar',
    defaultWorkingTypeId: 'wt-freelance',
    defaultCustomerWithdrawRule: 'Standard Weekly (Net-3)',
    defaultZone: 'Manama',
    trackingLinkExpiryDays: 7,
    lengthUnit: 'Kilometer',
    lengthUnitFormat: 'Short',
    dateFormat: 'yyyy/MM/dd',
    timeFormat: '12h',
    commissionRoundStep: 0.005,
    promotionRoundStep: 0.005,
    orderPriceRoundStep: 0.005,
    customerPaymentValues: [5, 10, 20, 50, 100],
    driverPaymentValues: [5, 10, 20, 50, 100],
  },
  appsConfig: {
    customerSignupMode: 'OTP Verified',
    driverSignupMode: 'Self-Registration (Review)',
    maxDropoffsPerOrder: 10,
    allowGuestTracking: true,
    requireEmailOnSignup: false,
    socialLogins: { google: true, apple: true, facebook: false },
    minCustomerAppVersion: '3.4.0',
    minDriverAppVersion: '3.4.2',
    maintenanceMode: false,
  },
  languageStrings: [
    { id: 'ls-1', key: 'app.welcome_title', section: 'Customer App', en: 'Fast delivery across Bahrain', ar: 'توصيل سريع في جميع أنحاء البحرين' },
    { id: 'ls-2', key: 'driver.online_banner', section: 'Driver App', en: 'You are online and ready for offers', ar: 'أنت متصل وجاهز لاستقبال الطلبات' },
    { id: 'ls-3', key: 'dispatcher.empty_queue', section: 'Dispatcher', en: 'All orders are currently assigned', ar: 'جميع الطلبات تم تعيينها حالياً' },
    { id: 'ls-4', key: 'notif.order_delivered', section: 'Notifications', en: 'Your parcel has arrived safely', ar: 'وصل طردك بأمان' },
  ],
  branding: {
    primaryColor: '#001036',
    accentColor: '#7bfa00',
    canvasColor: '#f4f7fc',
    appTitle: 'Mandoob Operations',
    taglineEn: 'Last-mile delivery orchestrated across Bahrain',
    taglineAr: 'إدارة التوصيل السريع في مملكة البحرين',
    emailFooter: '© 2026 Mandoob Logistics Co. W.L.L. · Seef District, Bahrain',
    useCompactLogo: false,
  },
  tags: [
    { id: 'tag-1', name: 'VIP Merchant', entity: 'Customer', color: '#001036', description: 'Priority SLA and dedicated support' },
    { id: 'tag-2', name: 'Cold Chain', entity: 'Order', color: '#0ea5e9', description: 'Temperature-sensitive handling required' },
    { id: 'tag-3', name: 'Fragile', entity: 'Order', color: '#ef4444', description: 'Glass, flowers, or electronics care' },
    { id: 'tag-4', name: 'Top Performer', entity: 'Driver', color: '#10b981', description: '4.9+ rating and >97% acceptance' },
    { id: 'tag-5', name: 'COD Approved', entity: 'Driver', color: '#f59e0b', description: 'Verified cash collection limit' },
  ],
  customFields: [
    { id: 'cf-1', name: 'Package Temperature (°C)', key: 'pkg_temp_c', entity: 'Order', fieldType: 'Number', required: false, options: '', active: true },
    { id: 'cf-2', name: 'Merchant Branch Code', key: 'branch_code', entity: 'Customer', fieldType: 'Text', required: true, options: '', active: true },
    { id: 'cf-3', name: 'Insulated Bag Size', key: 'bag_size', entity: 'Driver', fieldType: 'Select', required: false, options: 'Small, Medium, XL', active: true },
    { id: 'cf-4', name: 'Requires Gate Pass', key: 'gate_pass', entity: 'Order', fieldType: 'Boolean', required: false, options: '', active: true },
  ],
  integrations: [
    // POS
    { id: 'int-shopify', category: 'pos', name: 'Shopify', description: 'Auto-dispatch paid Shopify orders.', connected: true, environment: 'Production', endpointOrAccount: 'mandoob-bh.myshopify.com', lastSyncedAt: '2026/12/23 11:40 AM' },
    { id: 'int-woo', category: 'pos', name: 'WooCommerce', description: 'REST order sync for WordPress stores.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    { id: 'int-foodics', category: 'pos', name: 'Foodics', description: 'Cloud restaurant POS integration for GCC.', connected: true, environment: 'Production', endpointOrAccount: 'Branch Group #04', lastSyncedAt: '2026/12/23 11:55 AM' },
    { id: 'int-foodhub', category: 'pos', name: 'FoodHub', description: 'Automated kitchen-to-courier dispatch.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    { id: 'int-gloria', category: 'pos', name: 'GloriaFood', description: 'Direct menu pickup & delivery webhook.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    // Maps
    { id: 'int-gmaps', category: 'maps', name: 'Google Maps', description: 'Geocoding, Places autocomplete & traffic ETA.', connected: true, environment: 'Production', endpointOrAccount: 'Bahrain Region Profile', lastSyncedAt: 'Active' },
    { id: 'int-osm', category: 'maps', name: 'OpenStreetMap', description: 'Cost-effective map tiles & fallback routing.', connected: true, environment: 'Production', endpointOrAccount: 'OSRM GCC Cluster', lastSyncedAt: 'Active' },
    // Email
    { id: 'int-smtp', category: 'email', name: 'SMTP Server', description: 'Custom domain transactional relay.', connected: true, environment: 'Production', endpointOrAccount: 'smtp.mandoob.bh:587', lastSyncedAt: '2026/12/23 08:00 AM' },
    { id: 'int-gmail', category: 'email', name: 'Gmail Workspace', description: 'Send operational emails via Workspace.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    // Messaging
    { id: 'int-twilio-sms', category: 'messaging', name: 'Twilio SMS', description: 'OTP and delivery status SMS alerts.', connected: true, environment: 'Production', endpointOrAccount: 'Sender: MANDOOB', lastSyncedAt: '2026/12/23 11:50 AM' },
    { id: 'int-whatsapp', category: 'messaging', name: 'WhatsApp Business', description: 'Live tracking links & recipient updates.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    // Payment
    { id: 'int-benefit', category: 'payment', name: 'BenefitPay', description: 'Instant Bahrain debit & QR wallet top-ups.', connected: true, environment: 'Production', endpointOrAccount: 'Merchant BH-9012', lastSyncedAt: '2026/12/23 11:20 AM' },
    { id: 'int-tap', category: 'payment', name: 'Tap Payments', description: 'GCC cards, Apple Pay & recurring billing.', connected: true, environment: 'Production', endpointOrAccount: 'Entity: Mandoob WLL', lastSyncedAt: '2026/12/23 10:15 AM' },
    { id: 'int-myfatoorah', category: 'payment', name: 'MyFatoorah', description: 'Multi-channel GCC invoice links.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    { id: 'int-stripe', category: 'payment', name: 'Stripe', description: 'International cards & SaaS payouts.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    { id: 'int-network', category: 'payment', name: 'Network International', description: 'Regional acquiring gateway.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    { id: 'int-paypal', category: 'payment', name: 'PayPal', description: 'Global checkout wallet option.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    // VoIP
    { id: 'int-voip-twilio', category: 'voip', name: 'Twilio Voice', description: 'In-console dispatcher calling lines.', connected: true, environment: 'Production', endpointOrAccount: '+973 1700 8821', lastSyncedAt: 'Active' },
    // Masking
    { id: 'int-mask-twilio', category: 'masking', name: 'Twilio Proxy', description: 'Private masked driver-customer calling.', connected: true, environment: 'Production', endpointOrAccount: 'Pool: Bahrain (+973)', lastSyncedAt: 'Active' },
    // CRM
    { id: 'int-hubspot', category: 'crm', name: 'HubSpot', description: 'Sync B2B merchant accounts & deal stages.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    { id: 'int-pipedrive', category: 'crm', name: 'Pipedrive', description: 'Lead-to-merchant onboarding pipeline.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    { id: 'int-zoho', category: 'crm', name: 'Zoho CRM', description: 'Automated account health sync.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    { id: 'int-copper', category: 'crm', name: 'Copper', description: 'Workspace-integrated CRM connector.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    { id: 'int-freshsales', category: 'crm', name: 'Freshsales', description: 'Sales follow-up & merchant contacts.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    // Support
    { id: 'int-intercom', category: 'support', name: 'Intercom', description: 'Live chat widget & inbox sync.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    { id: 'int-zendesk', category: 'support', name: 'Zendesk', description: 'Sync escalated tickets to helpdesk.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
    // Accounting
    { id: 'int-xero', category: 'accounting', name: 'Xero', description: 'Push BHD invoices & VAT journals.', connected: true, environment: 'Production', endpointOrAccount: 'Org: Mandoob WLL', lastSyncedAt: '2026/12/22 11:00 PM' },
    { id: 'int-qbo', category: 'accounting', name: 'QuickBooks Online', description: 'Automated ledger & payout export.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never' },
  ],
  adminUsers: [
    { id: 'usr-1', name: 'Tariq Al-Khalifa', email: 'ops@mandoob.bh', phone: '+973 3910 4420', groupId: 'grp-admin', voipLine: '+973 1700 8821', zoneScope: 'All Bahrain Zones', active: true, lastActive: 'Online now' },
    { id: 'usr-2', name: 'Noora Al-Zayani', email: 'noora@mandoob.bh', phone: '+973 3644 1280', groupId: 'grp-dispatch', voipLine: '+973 1700 8822', zoneScope: 'Manama, Seef District', active: true, lastActive: '12 mins ago' },
    { id: 'usr-3', name: 'Hassan Al-Arrayed', email: 'finance@mandoob.bh', phone: '+973 3988 5510', groupId: 'grp-finance', voipLine: '+973 1700 8825', zoneScope: 'All Bahrain Zones', active: true, lastActive: '1 hr ago' },
  ],
  permissionGroups: [
    {
      id: 'grp-admin',
      name: 'Super Admin',
      description: 'Full access across operations, finance, dispatch rules, and platform access.',
      isSystem: true,
      permissions: {
        dashboard: ALL_TRUE,
        orders: ALL_TRUE,
        drivers: ALL_TRUE,
        customers: ALL_TRUE,
        accounting: ALL_TRUE,
        operationSetup: ALL_TRUE,
        pricing: ALL_TRUE,
        comms: ALL_TRUE,
        settings: ALL_TRUE,
      },
    },
    {
      id: 'grp-dispatch',
      name: 'Dispatcher Lead',
      description: 'Manage live orders, driver assignments, and customer support tickets.',
      permissions: {
        dashboard: VIEW_ONLY,
        orders: VIEW_EDIT,
        drivers: VIEW_EDIT,
        customers: VIEW_ONLY,
        accounting: NONE,
        operationSetup: VIEW_ONLY,
        pricing: NONE,
        comms: VIEW_EDIT,
        settings: NONE,
      },
    },
    {
      id: 'grp-finance',
      name: 'Finance Controller',
      description: 'Manage invoices, payouts, customer balances, and pricing tariffs.',
      permissions: {
        dashboard: VIEW_ONLY,
        orders: VIEW_ONLY,
        drivers: VIEW_ONLY,
        customers: VIEW_EDIT,
        accounting: ALL_TRUE,
        operationSetup: NONE,
        pricing: VIEW_EDIT,
        comms: VIEW_ONLY,
        settings: NONE,
      },
    },
  ],
  securityWhitelist: [
    { id: 'wl-1', role: 'Customer', name: 'Fit Design QA Account', phone: '+973 3322 4573', reason: 'Internal merchant API & checkout testing', addedAt: '2026/12/10', active: true },
    { id: 'wl-2', role: 'Driver', name: 'Bilal Ahmed (Test)', phone: '+973 3600 1122', reason: 'Bypass SMS OTP during staging driver app builds', addedAt: '2026/12/15', active: true },
  ],
};

export function loadPlatformSettingsStore(): PlatformSettingsStoreData {
  if (typeof window === 'undefined') return DEFAULT_PLATFORM_SETTINGS;
  try {
    const raw = window.localStorage.getItem(PLATFORM_SETTINGS_KEY);
    if (!raw) return DEFAULT_PLATFORM_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PlatformSettingsStoreData>;
    return {
      companyProfile: parsed.companyProfile
        ? { ...DEFAULT_PLATFORM_SETTINGS.companyProfile, ...parsed.companyProfile }
        : DEFAULT_PLATFORM_SETTINGS.companyProfile,
      projectSettings: parsed.projectSettings
        ? {
            ...DEFAULT_PLATFORM_SETTINGS.projectSettings,
            ...parsed.projectSettings,
            customerPaymentValues: Array.isArray(parsed.projectSettings.customerPaymentValues)
              ? parsed.projectSettings.customerPaymentValues
              : DEFAULT_PLATFORM_SETTINGS.projectSettings.customerPaymentValues,
            driverPaymentValues: Array.isArray(parsed.projectSettings.driverPaymentValues)
              ? parsed.projectSettings.driverPaymentValues
              : DEFAULT_PLATFORM_SETTINGS.projectSettings.driverPaymentValues,
          }
        : DEFAULT_PLATFORM_SETTINGS.projectSettings,
      appsConfig: parsed.appsConfig
        ? {
            ...DEFAULT_PLATFORM_SETTINGS.appsConfig,
            ...parsed.appsConfig,
            socialLogins: {
              ...DEFAULT_PLATFORM_SETTINGS.appsConfig.socialLogins,
              ...(parsed.appsConfig.socialLogins ?? {}),
            },
          }
        : DEFAULT_PLATFORM_SETTINGS.appsConfig,
      languageStrings: Array.isArray(parsed.languageStrings)
        ? parsed.languageStrings
        : DEFAULT_PLATFORM_SETTINGS.languageStrings,
      branding: parsed.branding
        ? { ...DEFAULT_PLATFORM_SETTINGS.branding, ...parsed.branding }
        : DEFAULT_PLATFORM_SETTINGS.branding,
      tags: Array.isArray(parsed.tags) ? parsed.tags : DEFAULT_PLATFORM_SETTINGS.tags,
      customFields: Array.isArray(parsed.customFields)
        ? parsed.customFields
        : DEFAULT_PLATFORM_SETTINGS.customFields,
      integrations: Array.isArray(parsed.integrations)
        ? parsed.integrations
        : DEFAULT_PLATFORM_SETTINGS.integrations,
      adminUsers: Array.isArray(parsed.adminUsers)
        ? parsed.adminUsers
        : DEFAULT_PLATFORM_SETTINGS.adminUsers,
      permissionGroups: Array.isArray(parsed.permissionGroups)
        ? parsed.permissionGroups
        : DEFAULT_PLATFORM_SETTINGS.permissionGroups,
      securityWhitelist: Array.isArray(parsed.securityWhitelist)
        ? parsed.securityWhitelist
        : DEFAULT_PLATFORM_SETTINGS.securityWhitelist,
    };
  } catch {
    return DEFAULT_PLATFORM_SETTINGS;
  }
}

export function savePlatformSettingsStore(next: PlatformSettingsStoreData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PLATFORM_SETTINGS_KEY, JSON.stringify(next));
    queueMicrotask(() => {
      window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    });
  } catch {
    // Ignore storage quota errors
  }
}
