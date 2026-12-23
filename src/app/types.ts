export type AppShellView = 'onboarding' | 'loading' | 'dispatcher' | 'admin';

export type WorkflowId = 'direct' | 'hub' | 'multistop';

export type AppLanguage = 'en' | 'ar';

export interface WorkflowOption {
  id: WorkflowId;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  description: string;
  descriptionAr: string;
  bestFor: string;
  bestForAr: string;
}

export interface AdminNavItem {
  id: string;
  label: string;
  labelAr: string;
  description: string;
  iconKey: string;
  moduleNumber: number;
  built: boolean;
  plannedScreens?: string[];
  plannedFilters?: string[];
  plannedModals?: string[];
  breadcrumb: string[];
  learnLinks?: string[];
}

export interface AdminNavGroup {
  id: string;
  title: string;
  titleAr: string;
  section: 'operation' | 'settings';
  iconKey: string;
  defaultOpen?: boolean;
  items: AdminNavItem[];
}

export interface ColumnDefinition {
  key: string;
  label: string;
  visible: boolean;
  locked?: boolean;
}

export interface ActiveFilter {
  key: string;
  label: string;
  value: string;
}

export interface FilterFieldConfig {
  key: string;
  label: string;
  type: 'text' | 'select';
  placeholder?: string;
  options?: { value: string; label: string }[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}

export interface UserProfile {
  name: string;
  role: string;
  email: string;
  phone: string;
  username: string;
  timezone: string;
  defaultZone: string;
  voipLine: string;
  notificationsEmail: boolean;
  notificationsPush: boolean;
}
