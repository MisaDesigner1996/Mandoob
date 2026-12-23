import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  Home,
  LayoutGrid,
  Menu,
  Radio,
  User,
  X,
} from 'lucide-react';
import {
  ADMIN_NAV_GROUPS,
  MANDOOB_LOGO,
  findAdminItemById,
} from './navConfig';
import type {
  AppLanguage,
  AppShellView,
  UserProfile,
  WorkflowId,
} from './types';
import { AdminHome } from './components/AdminHome';
import { DashboardView } from './components/admin/DashboardView';
import { OrdersView } from './components/admin/OrdersView';
import { DriversView } from './components/admin/DriversView';
import { CustomersView } from './components/admin/CustomersView';
import { WorkingTypesView } from './components/admin/WorkingTypesView';
import { TeamsView } from './components/admin/TeamsView';
import { AccountingView } from './components/admin/AccountingView';
import {
  CustomerWithdrawSettingView,
  InvoiceSettingsView,
  PromotionsView,
} from './components/admin/FinanceSettingsViews';
import { ZoningView } from './components/admin/operationSetup/ZoningView';
import {
  DeliveryMethodsView,
  ServicesView,
  VehicleTypesView,
} from './components/admin/operationSetup/CatalogSetupViews';
import { DispatchingView } from './components/admin/operationSetup/DispatchingView';
import {
  FailureReasonView,
  ServicePointView,
  ShipmentLabelView,
  WarehousesView,
} from './components/admin/operationSetup/LogisticsSetupViews';
import {
  PricingServicesView,
  PricingVehiclesView,
} from './components/admin/pricing/ServiceVehiclePricingViews';
import {
  CoefficientsView,
  PricingZonesView,
} from './components/admin/pricing/CoefficientsAndZonesViews';
import { ZoneBaseFaresView } from './components/admin/pricing/ZoneBaseFaresView';
import {
  MessagesBoxView,
  SupportTicketsView,
} from './components/admin/comms/MessagesAndSupportViews';
import {
  RecipientAgentView,
  SocialContactView,
  SupportSubjectsView,
} from './components/admin/comms/SupportToolsAndAgentViews';
import {
  AutomationTemplatesView,
  QuickMessagesView,
  WebhooksView,
} from './components/admin/comms/CommunicationViews';
import {
  CompanyProfileView,
  ProjectSettingsView,
} from './components/admin/platform/GeneralSettingsViews';
import {
  AppsCustomizationView,
  BrandingView,
  CustomFieldsView,
  LanguagesView,
  TagsView,
} from './components/admin/platform/CustomizationAndDataViews';
import { IntegrationCategoryView } from './components/admin/platform/IntegrationsView';
import {
  GroupsView,
  SecurityWhitelistView,
  UsersView,
} from './components/admin/platform/UsersAndAccessViews';
import type { IntegrationCategoryId } from './data/platformSettingsStore';
import { DispatcherConsole } from './components/dispatcher/DispatcherConsole';
import { ModuleBlueprintView } from './components/ModuleBlueprintView';
import { NavIcon } from './components/NavIcon';
import { OnboardingLoader } from './components/OnboardingLoader';
import { OnboardingWorkflows } from './components/OnboardingWorkflows';
import { ProfileView } from './components/ProfileView';
import { SupportWidget } from './components/SupportWidget';
import { ToastProvider, useToast } from './components/ToastContext';

const STORAGE_KEY = 'mandoob_app_state_v1';

const DEFAULT_PROFILE: UserProfile = {
  name: 'Tariq Al-Khalifa',
  role: 'Operations Admin',
  email: 'ops@mandoob.bh',
  phone: '+973 3910 4420',
  username: 'tariq_ops',
  timezone: 'Asia/Bahrain (AST, UTC+3)',
  defaultZone: 'All Bahrain Zones',
  voipLine: '+973 1700 8821',
  notificationsEmail: true,
  notificationsPush: true,
};

interface PersistedState {
  shellView: AppShellView;
  workflows: WorkflowId[];
  language: AppLanguage;
  activeAdminPage: string;
  sidebarCollapsed: boolean;
  openGroups: string[];
  profile: UserProfile;
}

const DEFAULT_STATE: PersistedState = {
  shellView: 'onboarding',
  workflows: ['direct'],
  language: 'en',
  activeAdminPage: 'home',
  sidebarCollapsed: false,
  openGroups: ['operation'],
  profile: DEFAULT_PROFILE,
};

function loadState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      shellView:
        parsed.shellView === 'loading'
          ? 'dispatcher'
          : parsed.shellView ?? DEFAULT_STATE.shellView,
      workflows:
        Array.isArray(parsed.workflows) && parsed.workflows.length > 0
          ? parsed.workflows
          : DEFAULT_STATE.workflows,
      language: parsed.language === 'ar' ? 'ar' : 'en',
      activeAdminPage: parsed.activeAdminPage ?? 'home',
      sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
      openGroups: Array.isArray(parsed.openGroups)
        ? parsed.openGroups
        : DEFAULT_STATE.openGroups,
      profile: parsed.profile
        ? { ...DEFAULT_PROFILE, ...parsed.profile }
        : DEFAULT_PROFILE,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface MandoobAppProps {
  onBackToLanding?: () => void;
}

function LanguagePopover({
  language,
  onChange,
  dark = false,
  compact = false,
}: {
  language: AppLanguage;
  onChange: (lang: AppLanguage) => void;
  dark?: boolean;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Change language"
        title={language === 'ar' ? 'English / العربية' : 'Language'}
        className={`flex items-center justify-center gap-2 rounded-lg transition-colors cursor-pointer ${
          compact
            ? 'w-10 h-10'
            : 'w-full h-9 px-2.5 justify-between text-xs font-medium'
        } ${
          dark
            ? 'text-white/75 hover:text-white hover:bg-white/10'
            : 'text-[#334155] hover:bg-[#f4f7fc] border border-transparent hover:border-[#e3e9f4]'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <Globe className="w-4 h-4 shrink-0" />
          {!compact && (
            <span className="truncate">
              {language === 'ar' ? 'العربية (RTL)' : 'English (LTR)'}
            </span>
          )}
        </span>
        {!compact && <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />}
      </button>

      {open && (
        <div
          className={`absolute z-50 w-44 rounded-xl bg-white border border-[#dce3ef] shadow-[0_18px_40px_-14px_rgba(0,16,54,0.24)] p-1.5 ${
            compact ? 'bottom-0 start-12' : 'bottom-11 start-0'
          }`}
        >
          {(
            [
              { id: 'en', label: 'English', sub: 'LTR' },
              { id: 'ar', label: 'العربية', sub: 'RTL' },
            ] as const
          ).map((opt) => {
            const active = language === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#001036] text-[#7bfa00]'
                    : 'text-[#001036] hover:bg-[#f4f7fc]'
                }`}
              >
                <span>{opt.label}</span>
                <span className={`font-mono text-[10px] ${active ? 'text-[#7bfa00]/80' : 'text-[#647494]'}`}>
                  {opt.sub}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MandoobShellInner({ onBackToLanding }: MandoobAppProps) {
  const { pushToast } = useToast();
  const [state, setState] = useState<PersistedState>(loadState);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [ordersCustomerFilter, setOrdersCustomerFilter] = useState<string | null>(null);
  const [driversUnauthorizedOnly, setDriversUnauthorizedOnly] = useState(false);
  const [dispatcherOrderId, setDispatcherOrderId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / privacy mode restrictions
    }
  }, [state]);

  const isAr = state.language === 'ar';

  const setLanguage = useCallback(
    (lang: AppLanguage) => {
      setState((prev) => ({ ...prev, language: lang }));
      pushToast({
        type: 'info',
        title: lang === 'ar' ? 'تم التبديل إلى العربية (RTL)' : 'Switched to English (LTR)',
      });
    },
    [pushToast],
  );

  const toggleWorkflow = useCallback((id: WorkflowId) => {
    setState((prev) => {
      const exists = prev.workflows.includes(id);
      const next = exists
        ? prev.workflows.filter((w) => w !== id)
        : [...prev.workflows, id];
      return { ...prev, workflows: next };
    });
  }, []);

  const handleOnboardingContinue = useCallback(() => {
    setState((prev) =>
      prev.workflows.length > 0 ? { ...prev, shellView: 'loading' } : prev,
    );
  }, []);

  const handleLoaderComplete = useCallback(() => {
    setState((prev) => ({ ...prev, shellView: 'dispatcher' }));
  }, []);

  const navigateAdmin = useCallback((pageId: string) => {
    setState((prev) => {
      // Auto-expand the group containing this page
      const ownerGroup = ADMIN_NAV_GROUPS.find((g) =>
        g.items.some((item) => item.id === pageId),
      );
      const nextOpen =
        ownerGroup && !prev.openGroups.includes(ownerGroup.id)
          ? [...prev.openGroups, ownerGroup.id]
          : prev.openGroups;
      return {
        ...prev,
        shellView: 'admin',
        activeAdminPage: pageId,
        openGroups: nextOpen,
      };
    });
    setMobileDrawerOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const toggleGroup = useCallback((groupId: string) => {
    setState((prev) => {
      const open = prev.openGroups.includes(groupId);
      return {
        ...prev,
        openGroups: open
          ? prev.openGroups.filter((id) => id !== groupId)
          : [...prev.openGroups, groupId],
      };
    });
  }, []);

  const handleRerunOnboarding = useCallback(() => {
    setMobileDrawerOpen(false);
    setState((prev) => ({ ...prev, shellView: 'onboarding' }));
  }, []);

  const handleResetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem('mandoob_dispatch_data_v1');
      window.localStorage.removeItem('mandoob_fleet_data_v1');
      window.localStorage.removeItem('mandoob_customers_data_v1');
      window.localStorage.removeItem('mandoob_finance_data_v1');
      window.localStorage.removeItem('mandoob_operations_setup_v1');
      window.localStorage.removeItem('mandoob_pricing_data_v1');
      window.localStorage.removeItem('mandoob_comms_data_v1');
      window.localStorage.removeItem('mandoob_platform_settings_v1');
    } catch {
      // Ignore
    }
    setState(DEFAULT_STATE);
    setOrdersCustomerFilter(null);
    setDriversUnauthorizedOnly(false);
    setDispatcherOrderId(null);
    setMobileDrawerOpen(false);
    pushToast({
      type: 'success',
      title: 'Demo workspace reset',
      description: 'Starting fresh from workflow selection.',
    });
  }, [pushToast]);

  const operationGroup = ADMIN_NAV_GROUPS.find((g) => g.section === 'operation');
  const settingsGroups = ADMIN_NAV_GROUPS.filter((g) => g.section === 'settings');

  // Render Onboarding
  if (state.shellView === 'onboarding') {
    return (
      <div className="mandoob-app-scope" dir={isAr ? 'rtl' : 'ltr'}>
        <OnboardingWorkflows
          selectedWorkflows={state.workflows}
          onToggleWorkflow={toggleWorkflow}
          onContinue={handleOnboardingContinue}
          language={state.language}
          onToggleLanguage={setLanguage}
          onBackToLanding={onBackToLanding}
        />
      </div>
    );
  }

  // Render Loader
  if (state.shellView === 'loading') {
    return (
      <div className="mandoob-app-scope" dir={isAr ? 'rtl' : 'ltr'}>
        <OnboardingLoader
          selectedWorkflows={state.workflows}
          language={state.language}
          onComplete={handleLoaderComplete}
        />
      </div>
    );
  }

  // Render Dispatcher Shell (slim #001036 rail + DispatcherShellPreview)
  if (state.shellView === 'dispatcher') {
    return (
      <div
        className="mandoob-app-scope min-h-screen flex bg-[#f4f7fc]"
        dir={isAr ? 'rtl' : 'ltr'}
      >
        {/* Slim Navy Rail */}
        <nav
          aria-label="Primary app switcher"
          className="w-14 sm:w-16 shrink-0 bg-[#001036] text-white flex flex-col items-center py-3 gap-2 z-30 border-e border-white/10"
        >
          <button
            type="button"
            onClick={() => navigateAdmin('home')}
            title="Mandoob Admin Home"
            className="w-10 h-10 rounded-xl bg-white flex items-center justify-center p-1.5 mb-2 cursor-pointer"
          >
            <img
              src={MANDOOB_LOGO}
              alt="Mandoob"
              className="w-full h-full object-contain"
            />
          </button>

          <button
            type="button"
            onClick={() => setState((prev) => ({ ...prev, shellView: 'dispatcher' }))}
            aria-current="page"
            title={isAr ? 'لوحة التوزيع' : 'Dispatcher'}
            className="w-10 h-10 rounded-lg bg-[#7bfa00] text-[#001036] flex items-center justify-center cursor-pointer"
          >
            <Radio className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => navigateAdmin('home')}
            title={isAr ? 'لوحة الإدارة (54 صفحة)' : 'Admin Console (54 pages)'}
            className="w-10 h-10 rounded-lg text-white/75 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors"
          >
            <LayoutGrid className="w-5 h-5" />
          </button>

          <div className="mt-auto flex flex-col items-center gap-2">
            <LanguagePopover
              language={state.language}
              onChange={setLanguage}
              dark
              compact
            />
            <button
              type="button"
              onClick={() => navigateAdmin('profile')}
              title={state.profile.name}
              aria-label="Open profile"
              className="w-10 h-10 rounded-lg text-white/80 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </nav>

        <div className="flex-1 min-w-0">
          <DispatcherConsole
            language={state.language}
            selectedWorkflows={state.workflows}
            onOpenAdmin={() => navigateAdmin('home')}
            onRerunOnboarding={handleRerunOnboarding}
            initialOrderId={dispatcherOrderId}
            onConsumeInitialOrder={() => setDispatcherOrderId(null)}
          />
        </div>

        <SupportWidget />
      </div>
    );
  }

  // Admin Shell sidebar inner content (shared between desktop & mobile drawer)
  const renderAdminSidebarContent = (collapsed: boolean) => (
    <div className="h-full flex flex-col bg-white">
      {/* Top Back to Dispatcher + Collapse */}
      <div className="px-3 pt-3 pb-2 border-b border-[#e8edf5] shrink-0">
        {!collapsed ? (
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <img
              src={MANDOOB_LOGO}
              alt="Mandoob"
              className="h-7 w-auto object-contain"
            />
            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, sidebarCollapsed: true }))}
              aria-label="Collapse sidebar"
              className="hidden lg:inline-flex w-7 h-7 rounded-md items-center justify-center text-[#647494] hover:text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
            >
              <ChevronLeft className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden inline-flex w-8 h-8 rounded-md items-center justify-center text-[#52658a] hover:bg-[#f4f7fc] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setState((prev) => ({ ...prev, sidebarCollapsed: false }))}
            aria-label="Expand sidebar"
            className="hidden lg:flex mx-auto mb-2 w-9 h-9 rounded-lg items-center justify-center text-[#52658a] hover:text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
          >
            <ChevronRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setMobileDrawerOpen(false);
            setState((prev) => ({ ...prev, shellView: 'dispatcher' }));
          }}
          title={isAr ? 'العودة إلى الموزع' : 'Back to Dispatcher'}
          className={`w-full flex items-center gap-2 rounded-lg border border-[#dce3ef] bg-[#f4f7fc] hover:bg-[#e9effa] text-[#001036] transition-colors cursor-pointer ${
            collapsed ? 'justify-center h-9 px-0' : 'h-9 px-2.5 text-xs font-semibold'
          }`}
        >
          <ChevronLeft className={`w-4 h-4 shrink-0 ${isAr ? 'rotate-180' : ''}`} />
          {!collapsed && (
            <span className="truncate">
              {isAr ? 'العودة إلى الموزع' : 'Back to Dispatcher'}
            </span>
          )}
        </button>
      </div>

      {/* Scrollable Navigation */}
      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {/* Home */}
        <div>
          <button
            type="button"
            onClick={() => navigateAdmin('home')}
            title={isAr ? 'الرئيسية' : 'Home'}
            className={`w-full flex items-center gap-2.5 rounded-lg transition-colors cursor-pointer ${
              collapsed ? 'justify-center h-9 px-0' : 'h-9 px-2.5 text-[13px] font-medium'
            } ${
              state.activeAdminPage === 'home'
                ? 'bg-[#001036] text-[#7bfa00]'
                : 'text-[#334155] hover:bg-[#f4f7fc] hover:text-[#001036]'
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">{isAr ? 'الرئيسية' : 'Home'}</span>}
          </button>
        </div>

        {/* Operation Group */}
        {operationGroup && (
          <div>
            {!collapsed && (
              <p className="px-2.5 mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#647494]">
                {isAr ? operationGroup.titleAr : operationGroup.title}
              </p>
            )}
            <div className="space-y-0.5">
              {operationGroup.items.map((item) => {
                const active = state.activeAdminPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateAdmin(item.id)}
                    title={isAr ? item.labelAr : item.label}
                    className={`w-full flex items-center gap-2.5 rounded-lg transition-colors cursor-pointer ${
                      collapsed ? 'justify-center h-9 px-0' : 'h-9 px-2.5 text-[13px] font-medium'
                    } ${
                      active
                        ? 'bg-[#001036] text-[#7bfa00]'
                        : 'text-[#334155] hover:bg-[#f4f7fc] hover:text-[#001036]'
                    }`}
                  >
                    <NavIcon name={item.iconKey} className="w-4 h-4 shrink-0" />
                    {!collapsed && (
                      <span className="truncate">{isAr ? item.labelAr : item.label}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Settings 12 Accordion Groups */}
        <div>
          {!collapsed && (
            <p className="px-2.5 mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#647494]">
              {isAr ? 'الإعدادات' : 'Settings'}
            </p>
          )}
          <div className="space-y-0.5">
            {settingsGroups.map((group) => {
              const isOpen = state.openGroups.includes(group.id);
              const containsActive = group.items.some(
                (i) => i.id === state.activeAdminPage,
              );

              if (collapsed) {
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => navigateAdmin(group.items[0]?.id ?? 'home')}
                    title={isAr ? group.titleAr : group.title}
                    className={`w-full flex items-center justify-center h-9 rounded-lg cursor-pointer transition-colors ${
                      containsActive
                        ? 'bg-[#eef3fb] text-[#001036]'
                        : 'text-[#52658a] hover:bg-[#f4f7fc] hover:text-[#001036]'
                    }`}
                  >
                    <NavIcon name={group.iconKey} className="w-4 h-4" />
                  </button>
                );
              }

              return (
                <div key={group.id}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={isOpen}
                    className={`w-full flex items-center justify-between gap-2 h-9 px-2.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                      containsActive
                        ? 'bg-[#f1f5fc] text-[#001036]'
                        : 'text-[#334155] hover:bg-[#f4f7fc]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <NavIcon name={group.iconKey} className="w-4 h-4 shrink-0 text-[#52658a]" />
                      <span className="truncate">{isAr ? group.titleAr : group.title}</span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 shrink-0 text-[#647494] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="mt-0.5 ms-4 ps-2.5 border-s border-[#e3e9f4] space-y-0.5">
                      {group.items.map((item) => {
                        const active = state.activeAdminPage === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => navigateAdmin(item.id)}
                            className={`w-full flex items-center gap-2 h-8 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#001036] text-[#7bfa00]'
                                : 'text-[#475569] hover:bg-[#f4f7fc] hover:text-[#001036]'
                            }`}
                          >
                            <NavIcon name={item.iconKey} className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              {isAr ? item.labelAr : item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Pinned Footer: Language + Profile */}
      <div className="p-2.5 border-t border-[#e8edf5] space-y-1 shrink-0 bg-white">
        <LanguagePopover
          language={state.language}
          onChange={setLanguage}
          compact={collapsed}
        />

        <button
          type="button"
          onClick={() => navigateAdmin('profile')}
          title={state.profile.name}
          className={`w-full flex items-center gap-2.5 rounded-lg transition-colors cursor-pointer ${
            collapsed ? 'justify-center h-10 px-0' : 'h-11 px-2 text-start'
          } ${
            state.activeAdminPage === 'profile'
              ? 'bg-[#001036] text-white'
              : 'hover:bg-[#f4f7fc] text-[#001036]'
          }`}
        >
          <span
            className={`w-7 h-7 rounded-lg text-[11px] font-bold flex items-center justify-center shrink-0 ${
              state.activeAdminPage === 'profile'
                ? 'bg-[#7bfa00] text-[#001036]'
                : 'bg-[#001036] text-[#7bfa00]'
            }`}
          >
            {state.profile.name
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((p) => p[0]?.toUpperCase())
              .join('') || 'M'}
          </span>
          {!collapsed && (
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold truncate">
                {state.profile.name}
              </span>
              <span
                className={`block text-[10.5px] truncate ${
                  state.activeAdminPage === 'profile' ? 'text-white/70' : 'text-[#647494]'
                }`}
              >
                {state.profile.role}
              </span>
            </span>
          )}
        </button>
      </div>
    </div>
  );

  // Determine active Admin main content
  const activeNavItem = findAdminItemById(state.activeAdminPage);

  return (
    <div
      className="mandoob-app-scope min-h-screen flex bg-[#f4f7fc] text-[#001036]"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen border-e border-[#e3e9f4] transition-[width] duration-200 z-20 ${
          state.sidebarCollapsed ? 'w-[64px]' : 'w-[252px]'
        }`}
      >
        {renderAdminSidebarContent(state.sidebarCollapsed)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#001036]/45 backdrop-blur-[1px]"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full bg-white shadow-2xl border-e border-[#e3e9f4]">
            {renderAdminSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Header */}
        <header className="lg:hidden sticky top-0 z-20 h-14 bg-white border-b border-[#e3e9f4] px-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="w-9 h-9 rounded-lg border border-[#dce3ef] flex items-center justify-center text-[#001036] cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <img src={MANDOOB_LOGO} alt="Mandoob" className="h-6 w-auto object-contain shrink-0" />
          </div>
          <button
            type="button"
            onClick={() => setState((prev) => ({ ...prev, shellView: 'dispatcher' }))}
            className="h-8 px-3 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            {isAr ? 'الموزع' : 'Dispatcher'}
          </button>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24">
          {state.activeAdminPage === 'home' && (
            <AdminHome
              language={state.language}
              selectedWorkflows={state.workflows}
              onNavigate={navigateAdmin}
              onOpenDispatcher={() =>
                setState((prev) => ({ ...prev, shellView: 'dispatcher' }))
              }
            />
          )}

          {state.activeAdminPage === 'dashboard' && (
            <DashboardView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
              onOpenOrders={() => navigateAdmin('orders')}
              onOpenCustomers={() => navigateAdmin('customers')}
              onOpenDrivers={(unauth) => {
                setDriversUnauthorizedOnly(Boolean(unauth));
                navigateAdmin('drivers');
              }}
              onOpenDispatcher={() =>
                setState((prev) => ({ ...prev, shellView: 'dispatcher' }))
              }
            />
          )}

          {state.activeAdminPage === 'orders' && (
            <OrdersView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
              initialCustomerFilter={ordersCustomerFilter}
              onConsumeCustomerFilter={() => setOrdersCustomerFilter(null)}
              onOpenInDispatcher={(orderId) => {
                setDispatcherOrderId(orderId);
                setState((prev) => ({ ...prev, shellView: 'dispatcher' }));
              }}
            />
          )}

          {state.activeAdminPage === 'drivers' && (
            <DriversView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
              initialUnauthorizedOnly={driversUnauthorizedOnly}
              onConsumeUnauthorizedFilter={() => setDriversUnauthorizedOnly(false)}
            />
          )}

          {state.activeAdminPage === 'customers' && (
            <CustomersView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
              onOpenOrders={(customerName) => {
                setOrdersCustomerFilter(customerName ?? null);
                navigateAdmin('orders');
              }}
            />
          )}

          {state.activeAdminPage === 'working-types' && (
            <WorkingTypesView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'teams' && (
            <TeamsView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'accounting' && (
            <AccountingView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'invoice-settings' && (
            <InvoiceSettingsView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'promotions' && (
            <PromotionsView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'customer-withdraw-setting' && (
            <CustomerWithdrawSettingView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'zoning' && (
            <ZoningView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'services' && (
            <ServicesView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
              onOpenDispatching={() => navigateAdmin('dispatching')}
            />
          )}

          {state.activeAdminPage === 'delivery-methods' && (
            <DeliveryMethodsView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'vehicle-types' && (
            <VehicleTypesView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
              onOpenDispatching={() => navigateAdmin('dispatching')}
            />
          )}

          {state.activeAdminPage === 'dispatching' && (
            <DispatchingView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
              onNavigate={navigateAdmin}
            />
          )}

          {state.activeAdminPage === 'failure-reason' && (
            <FailureReasonView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'shipment-label' && (
            <ShipmentLabelView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'service-point' && (
            <ServicePointView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'warehouses' && (
            <WarehousesView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'pricing-services' && (
            <PricingServicesView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'pricing-vehicles' && (
            <PricingVehiclesView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'coefficients' && (
            <CoefficientsView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'pricing-zones' && (
            <PricingZonesView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'zone-base-fares' && (
            <ZoneBaseFaresView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'messages-box' && (
            <MessagesBoxView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'support' && (
            <SupportTicketsView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'social-contact' && (
            <SocialContactView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'support-subjects' && (
            <SupportSubjectsView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'recipient-agent' && (
            <RecipientAgentView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'comm-messaging' && (
            <AutomationTemplatesView
              key="comm-sms"
              channel="sms"
              title="Messaging"
              titleAr="الرسائل النصية"
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'comm-email' && (
            <AutomationTemplatesView
              key="comm-email"
              channel="email"
              title="Email"
              titleAr="البريد الآلي"
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'comm-push' && (
            <AutomationTemplatesView
              key="comm-push"
              channel="push"
              title="Push Notifications"
              titleAr="الإشعارات الفورية"
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'comm-webhooks' && (
            <WebhooksView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'comm-quick' && (
            <QuickMessagesView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'company-profile' && (
            <CompanyProfileView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'project-settings' && (
            <ProjectSettingsView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'apps-customization' && (
            <AppsCustomizationView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'languages' && (
            <LanguagesView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'branding' && (
            <BrandingView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'tags' && (
            <TagsView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'custom-fields' && (
            <CustomFieldsView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {(
            [
              'int-pos',
              'int-maps',
              'int-email',
              'int-messaging',
              'int-payment',
              'int-voip',
              'int-masking',
              'int-crm',
              'int-support',
              'int-accounting',
            ] as const
          ).includes(state.activeAdminPage as `int-${IntegrationCategoryId}`) && (
            <IntegrationCategoryView
              key={state.activeAdminPage}
              category={state.activeAdminPage.replace('int-', '') as IntegrationCategoryId}
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'users' && (
            <UsersView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'groups' && (
            <GroupsView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'security' && (
            <SecurityWhitelistView
              language={state.language}
              onBackHome={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage === 'profile' && (
            <ProfileView
              profile={state.profile}
              onSaveProfile={(next) => setState((prev) => ({ ...prev, profile: next }))}
              language={state.language}
              onRerunOnboarding={handleRerunOnboarding}
              onResetDemoData={handleResetDemo}
              onBack={() => navigateAdmin('home')}
            />
          )}

          {state.activeAdminPage !== 'home' &&
            state.activeAdminPage !== 'profile' &&
            activeNavItem &&
            !activeNavItem.built && (
              <ModuleBlueprintView
                key={activeNavItem.id}
                item={activeNavItem}
                language={state.language}
                onBackHome={() => navigateAdmin('home')}
              />
            )}
        </main>
      </div>

      <SupportWidget />
    </div>
  );
}

export default function MandoobApp({ onBackToLanding }: MandoobAppProps) {
  return (
    <ToastProvider>
      <MandoobShellInner onBackToLanding={onBackToLanding} />
    </ToastProvider>
  );
}
