import { useState } from 'react';
import { KeyRound, RotateCcw, Save, Trash2, ArrowLeft } from 'lucide-react';
import type { AppLanguage, UserProfile } from '../types';
import { AppModal } from './AppModal';
import { useToast } from './ToastContext';

interface ProfileViewProps {
  profile: UserProfile;
  onSaveProfile: (next: UserProfile) => void;
  language: AppLanguage;
  onRerunOnboarding: () => void;
  onResetDemoData: () => void;
  onBack?: () => void;
}

export function ProfileView({
  profile,
  onSaveProfile,
  language,
  onRerunOnboarding,
  onResetDemoData,
  onBack,
}: ProfileViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();

  const [draft, setDraft] = useState<UserProfile>(profile);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim() || !draft.email.trim()) {
      pushToast({
        type: 'error',
        title: isAr ? 'بيانات ناقصة' : 'Required fields missing',
        description: isAr ? 'الاسم والبريد الإلكتروني مطلوبان.' : 'Name and email are required.',
      });
      return;
    }
    onSaveProfile(draft);
    pushToast({
      type: 'success',
      title: isAr ? 'تم حفظ الملف الشخصي' : 'Profile updated',
      description: isAr ? 'تم تحديث إعدادات الحساب بنجاح.' : 'Your operator preferences have been saved.',
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPw || newPw.length < 8) {
      setPwError(
        isAr
          ? 'يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.'
          : 'Enter your current password and a new password (min 8 characters).'
      );
      return;
    }
    if (newPw !== confirmPw) {
      setPwError(isAr ? 'كلمتا المرور غير متطابقتين.' : 'New passwords do not match.');
      return;
    }
    setPwError('');
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setPasswordOpen(false);
    pushToast({
      type: 'success',
      title: isAr ? 'تم تغيير كلمة المرور' : 'Password updated',
      description: isAr ? 'تم تأمين حسابك بكلمة المرور الجديدة.' : 'Your account credentials have been updated.',
    });
  };

  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'M';

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52658a] hover:text-[#001036] mb-1.5 cursor-pointer"
            >
              <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
              {isAr ? 'العودة' : 'Back'}
            </button>
          )}
          <h1 className="app-display text-2xl font-bold text-[#001036] tracking-tight">
            {isAr ? 'الملف الشخصي والإعدادات' : 'Operator Profile'}
          </h1>
          <p className="text-sm text-[#52658a] mt-0.5">
            {isAr
              ? 'إدارة بيانات الحساب، التنبيهات، المنطقة الافتراضية، وخط الاتصال.'
              : 'Manage your operator identity, default Bahrain zone, VoIP line, and alerts.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPasswordOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f1f5fc] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <KeyRound className="w-3.5 h-3.5 text-[#52658a]" />
          {isAr ? 'تغيير كلمة المرور' : 'Change password'}
        </button>
      </div>

      {/* Identity Banner */}
      <div className="rounded-xl bg-white border border-[#dce3ef] p-5 mb-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-14 h-14 rounded-xl bg-[#001036] text-[#7bfa00] flex items-center justify-center app-display text-xl font-bold shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="app-display text-lg font-bold text-[#001036] truncate">{profile.name}</h2>
            <span className="text-xs font-medium text-[#52658a]">· {profile.role}</span>
          </div>
          <p className="text-xs text-[#52658a] mt-0.5 truncate">
            {profile.email} · {profile.phone}
          </p>
        </div>
        <div className="text-xs text-[#52658a] sm:text-end shrink-0">
          <p className="font-semibold text-[#001036]">{profile.defaultZone}</p>
          <p>{profile.timezone}</p>
        </div>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSave} className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden mb-5">
        <div className="px-6 py-4 border-b border-[#e8edf5]">
          <h3 className="app-display text-base font-semibold text-[#001036]">
            {isAr ? 'المعلومات الأساسية' : 'Account details'}
          </h3>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1.5">
              {isAr ? 'الاسم الكامل' : 'Full name'}
            </span>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm text-[#001036] bg-white"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1.5">
              {isAr ? 'اسم المستخدم' : 'Username'}
            </span>
            <input
              type="text"
              value={draft.username}
              onChange={(e) => setDraft({ ...draft, username: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm text-[#001036] bg-white"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1.5">
              {isAr ? 'البريد الإلكتروني' : 'Email address'}
            </span>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm text-[#001036] bg-white"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1.5">
              {isAr ? 'رقم الهاتف' : 'Phone number'}
            </span>
            <input
              type="tel"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm text-[#001036] bg-white tabular-nums"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1.5">
              {isAr ? 'المنطقة الافتراضية' : 'Default zone'}
            </span>
            <select
              value={draft.defaultZone}
              onChange={(e) => setDraft({ ...draft, defaultZone: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm text-[#001036] bg-white"
            >
              <option value="Manama Central">Manama Central</option>
              <option value="Riffa & Isa Town">Riffa &amp; Isa Town</option>
              <option value="Muharraq & Amwaj">Muharraq &amp; Amwaj</option>
              <option value="Seef & Diplomatic Area">Seef &amp; Diplomatic Area</option>
              <option value="All Bahrain Zones">All Bahrain Zones</option>
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1.5">
              {isAr ? 'المنطقة الزمنية' : 'Timezone'}
            </span>
            <select
              value={draft.timezone}
              onChange={(e) => setDraft({ ...draft, timezone: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm text-[#001036] bg-white"
            >
              <option value="Asia/Bahrain (AST, UTC+3)">Asia/Bahrain (AST, UTC+3)</option>
              <option value="Asia/Riyadh (AST, UTC+3)">Asia/Riyadh (AST, UTC+3)</option>
              <option value="Asia/Dubai (GST, UTC+4)">Asia/Dubai (GST, UTC+4)</option>
              <option value="UTC">UTC</option>
            </select>
          </label>

          <label className="block sm:col-span-2">
            <span className="block text-xs font-semibold text-[#334155] mb-1.5">
              {isAr ? 'خط الاتصال الصوتي (VoIP)' : 'Assigned VoIP line'}
            </span>
            <input
              type="text"
              value={draft.voipLine}
              onChange={(e) => setDraft({ ...draft, voipLine: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm text-[#001036] bg-white tabular-nums"
            />
          </label>
        </div>

        {/* Notifications */}
        <div className="px-6 py-4 border-t border-[#e8edf5] space-y-3 bg-[#f9fbfe]">
          <p className="text-xs font-semibold text-[#001036]">
            {isAr ? 'تفضيلات الإشعارات' : 'Notification preferences'}
          </p>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <span className="block text-sm font-medium text-[#001036]">
                {isAr ? 'إشعارات البريد الإلكتروني' : 'Email notifications'}
              </span>
              <span className="block text-xs text-[#52658a]">
                {isAr
                  ? 'ملخص الطلبات الفاشلة والتقارير اليومية.'
                  : 'Daily digest, invoice runs, and failed-delivery summaries.'}
              </span>
            </div>
            <input
              type="checkbox"
              checked={draft.notificationsEmail}
              onChange={(e) => setDraft({ ...draft, notificationsEmail: e.target.checked })}
              className="w-4 h-4 accent-[#001036]"
            />
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <span className="block text-sm font-medium text-[#001036]">
                {isAr ? 'تنبيهات المتصفح الفورية' : 'Push & dispatch alerts'}
              </span>
              <span className="block text-xs text-[#52658a]">
                {isAr
                  ? 'إشعارات فورية للطلبات غير المعينة وتذاكر الدعم.'
                  : 'Instant browser alerts for unassigned orders and urgent support tickets.'}
              </span>
            </div>
            <input
              type="checkbox"
              checked={draft.notificationsPush}
              onChange={(e) => setDraft({ ...draft, notificationsPush: e.target.checked })}
              className="w-4 h-4 accent-[#001036]"
            />
          </label>
        </div>

        <div className="px-6 py-3.5 border-t border-[#e8edf5] flex items-center justify-end gap-2 bg-white">
          <button
            type="button"
            onClick={() => setDraft(profile)}
            className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-medium text-[#334155] hover:bg-[#f4f7fc] cursor-pointer"
          >
            {isAr ? 'تراجع' : 'Discard'}
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold hover:bg-[#0b1f4d] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {isAr ? 'حفظ التغييرات' : 'Save changes'}
          </button>
        </div>
      </form>

      {/* Workspace Controls */}
      <div className="rounded-xl bg-white border border-[#dce3ef] p-6">
        <h3 className="app-display text-base font-semibold text-[#001036] mb-1">
          {isAr ? 'إدارة مساحة العمل التجريبية' : 'Demo workspace controls'}
        </h3>
        <p className="text-xs text-[#52658a] mb-4">
          {isAr
            ? 'أعد تشغيل معالج اختيار المسارات أو امسح البيانات المحفوظة محلياً.'
            : 'Re-run workflow onboarding or clear saved local preferences for clean QA testing.'}
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onRerunOnboarding}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#52658a]" />
            {isAr ? 'إعادة إعداد المسارات' : 'Re-run Onboarding'}
          </button>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-red-200 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {isAr ? 'إعادة ضبط البيانات التجريبية' : 'Reset Demo Data'}
          </button>
        </div>
      </div>

      {/* Change Password Modal */}
      <AppModal
        open={passwordOpen}
        onClose={() => {
          setPasswordOpen(false);
          setPwError('');
        }}
        title={isAr ? 'تغيير كلمة المرور' : 'Change password'}
        description={
          isAr
            ? 'استخدم 8 أحرف على الأقل لحماية حساب المشرف.'
            : 'Use at least 8 characters to keep your operator console secure.'
        }
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setPasswordOpen(false);
                setPwError('');
              }}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              form="pw-form"
              className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold hover:bg-[#0b1f4d] cursor-pointer"
            >
              {isAr ? 'تحديث كلمة المرور' : 'Update password'}
            </button>
          </>
        }
      >
        <form id="pw-form" onSubmit={handlePasswordSubmit} className="space-y-3.5">
          {pwError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {pwError}
            </p>
          )}
          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1">
              {isAr ? 'كلمة المرور الحالية' : 'Current password'}
            </span>
            <input
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-sm"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1">
              {isAr ? 'كلمة المرور الجديدة' : 'New password'}
            </span>
            <input
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-sm"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1">
              {isAr ? 'تأكيد كلمة المرور الجديدة' : 'Confirm new password'}
            </span>
            <input
              type="password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-sm"
            />
          </label>
        </form>
      </AppModal>

      {/* Reset Demo Data Modal */}
      <AppModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title={isAr ? 'إعادة ضبط البيانات التجريبية؟' : 'Reset demo workspace?'}
        description={
          isAr
            ? 'سيتم مسح إعداداتك المحفوظة محلياً والعودة إلى شاشة اختيار المسارات.'
            : 'This clears your saved local preferences, profile edits, and selected workflows, then restarts onboarding.'
        }
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setResetOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={() => {
                setResetOpen(false);
                onResetDemoData();
              }}
              className="h-9 px-4 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
            >
              {isAr ? 'نعم، إعادة الضبط' : 'Reset workspace'}
            </button>
          </>
        }
      >
        <p className="text-sm text-[#475569] leading-relaxed">
          {isAr
            ? 'لن تتأثر صفحات العرض التقديمية (Option 01 و Option 02).'
            : 'The landing page previews (Option 01 and Option 02) will remain untouched.'}
        </p>
      </AppModal>
    </div>
  );
}
