import { useMemo, useState } from 'react';
import {
  Check,
  Edit2,
  Lock,
  Phone,
  Plus,
  Search,
  Shield,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { loadOperationSetupStore } from '../../../data/operationSetupStore';
import {
  PERMISSION_MODULE_LABELS,
  loadPlatformSettingsStore,
  savePlatformSettingsStore,
  type ConsoleUser,
  type PermissionGroup,
  type PermissionModuleKey,
  type WhitelistEntry,
} from '../../../data/platformSettingsStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

const MODULE_KEYS = Object.keys(PERMISSION_MODULE_LABELS) as PermissionModuleKey[];

/* =========================================================================
 * 1. CONSOLE USERS VIEW
 * ========================================================================= */
export function UsersView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const zones = useMemo(() => loadOperationSetupStore().zones, []);

  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ConsoleUser | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [groupId, setGroupId] = useState('grp-dispatch');
  const [voipLine, setVoipLine] = useState('');
  const [zoneScope, setZoneScope] = useState('All Bahrain Zones');
  const [active, setActive] = useState(true);

  const groupMap = useMemo(() => {
    const map = new Map<string, PermissionGroup>();
    store.permissionGroups.forEach((g) => map.set(g.id, g));
    return map;
  }, [store.permissionGroups]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.adminUsers.filter((u) => {
      if (groupFilter !== 'all' && u.groupId !== groupFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        u.zoneScope.toLowerCase().includes(q)
      );
    });
  }, [store.adminUsers, search, groupFilter]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setEmail('');
    setPhone('+973 ');
    setGroupId(store.permissionGroups[1]?.id ?? store.permissionGroups[0]?.id ?? 'grp-admin');
    setVoipLine('+973 1700 8829');
    setZoneScope('All Bahrain Zones');
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (u: ConsoleUser) => {
    setEditing(u);
    setName(u.name);
    setEmail(u.email);
    setPhone(u.phone);
    setGroupId(u.groupId);
    setVoipLine(u.voipLine);
    setZoneScope(u.zoneScope);
    setActive(u.active);
    setModalOpen(true);
  };

  const countSuperAdmins = (users: ConsoleUser[], excludeId?: string) =>
    users.filter((u) => u.groupId === 'grp-admin' && u.active && u.id !== excludeId).length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (
      editing &&
      editing.groupId === 'grp-admin' &&
      (groupId !== 'grp-admin' || !active) &&
      countSuperAdmins(store.adminUsers, editing.id) === 0
    ) {
      pushToast({
        type: 'warning',
        title: 'Cannot demote or disable last Super Admin',
        description: 'Assign another active user to Super Admin first.',
      });
      return;
    }

    setStore((prev) => {
      const nextUsers = editing
        ? prev.adminUsers.map((u) =>
            u.id === editing.id
              ? { ...u, name: name.trim(), email: email.trim(), phone: phone.trim(), groupId, voipLine: voipLine.trim(), zoneScope, active }
              : u,
          )
        : [
            ...prev.adminUsers,
            {
              id: `usr-${Date.now()}`,
              name: name.trim(),
              email: email.trim(),
              phone: phone.trim(),
              groupId,
              voipLine: voipLine.trim(),
              zoneScope,
              active,
              lastActive: 'Just invited',
            },
          ];
      const next = { ...prev, adminUsers: nextUsers };
      savePlatformSettingsStore(next);
      return next;
    });

    pushToast({
      type: 'success',
      title: editing ? 'Console user updated' : 'Console user added',
    });
    setModalOpen(false);
  };

  const handleToggleActive = (u: ConsoleUser) => {
    if (u.groupId === 'grp-admin' && u.active && countSuperAdmins(store.adminUsers, u.id) === 0) {
      pushToast({
        type: 'warning',
        title: 'Last Super Admin protected',
        description: 'At least one active Super Admin account is required.',
      });
      return;
    }
    setStore((prev) => {
      const next = {
        ...prev,
        adminUsers: prev.adminUsers.map((item) =>
          item.id === u.id ? { ...item, active: !item.active } : item,
        ),
      };
      savePlatformSettingsStore(next);
      return next;
    });
    pushToast({
      type: 'info',
      title: `${u.name} ${u.active ? 'suspended' : 'activated'}`,
    });
  };

  const handleDelete = (u: ConsoleUser) => {
    if (u.groupId === 'grp-admin' && countSuperAdmins(store.adminUsers, u.id) === 0) {
      pushToast({
        type: 'warning',
        title: 'Cannot delete last Super Admin',
        description: 'Create or assign another Super Admin before removing this account.',
      });
      return;
    }
    setStore((prev) => {
      const next = {
        ...prev,
        adminUsers: prev.adminUsers.filter((item) => item.id !== u.id),
      };
      savePlatformSettingsStore(next);
      return next;
    });
    pushToast({ type: 'success', title: `${u.name} removed` });
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-5">
      <PageHeader
        title={isAr ? 'المستخدمون' : 'Users'}
        breadcrumb={['Home', 'Settings', 'Users & Groups', isAr ? 'المستخدمون' : 'Users']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        primaryAction={{ label: isAr ? 'إضافة مستخدم' : '+ Add User', onClick: openAdd }}
      />
      <p className="text-xs text-[#647494] -mt-3">
        {isAr
          ? 'إدارة مشرفي لوحة التحكم والموزعين وخطوط الاتصال ونطاق المناطق.'
          : 'Manage console admins, dispatchers, VoIP lines, and assigned zone scopes.'}
      </p>

      {/* Filters */}
      <div className="rounded-xl bg-white border border-[#dce3ef] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isAr ? 'بحث بالاسم أو البريد أو المنطقة...' : 'Search name, email, phone, or zone...'}
            className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white"
          >
            <option value="all">{isAr ? 'كل المجموعات' : 'All Groups'}</option>
            {store.permissionGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
          <span className="text-xs font-semibold text-[#647494] tabular-nums whitespace-nowrap">
            {filtered.length} {isAr ? 'مستخدم' : 'users'}
          </span>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="bg-[#f4f7fc] border-b border-[#dce3ef] text-[11px] font-semibold uppercase tracking-wide text-[#52658a]">
                <th className="py-3 px-4 text-start">{isAr ? 'المستخدم' : 'User'}</th>
                <th className="py-3 px-4 text-start">{isAr ? 'المجموعة' : 'Role Group'}</th>
                <th className="py-3 px-4 text-start">{isAr ? 'خط VoIP' : 'VoIP Line'}</th>
                <th className="py-3 px-4 text-start">{isAr ? 'نطاق المناطق' : 'Zone Scope'}</th>
                <th className="py-3 px-4 text-start">{isAr ? 'آخر نشاط' : 'Last Active'}</th>
                <th className="py-3 px-4 text-center">{isAr ? 'الحالة' : 'Active'}</th>
                <th className="py-3 px-4 text-end">{isAr ? 'إجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f8] text-xs">
              {filtered.map((u) => {
                const grp = groupMap.get(u.groupId);
                const initials = u.name
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase())
                  .join('');
                return (
                  <tr key={u.id} className="hover:bg-[#f8fafc] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-[#001036] text-[#7bfa00] text-[11px] font-bold flex items-center justify-center shrink-0">
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#001036] truncate">{u.name}</p>
                          <p className="text-[11px] text-[#647494] font-mono truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                          grp?.id === 'grp-admin'
                            ? 'bg-[#001036] text-[#7bfa00]'
                            : 'bg-[#eef3fb] text-[#001036]'
                        }`}
                      >
                        <Shield className="w-3 h-3" />
                        {grp?.name ?? 'Custom'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[#334155] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="w-3 h-3 text-[#647494]" />
                        {u.voipLine || '—'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#334155]">{u.zoneScope}</td>
                    <td className="py-3 px-4 text-[#647494] whitespace-nowrap tabular-nums">
                      {u.lastActive}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={u.active}
                        aria-label={`Toggle ${u.name}`}
                        onClick={() => handleToggleActive(u)}
                        className={`relative inline-flex h-5 w-9 rounded-full transition-colors cursor-pointer ${
                          u.active ? 'bg-[#001036]' : 'bg-[#cbd5e1]'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 rounded-full mt-0.5 transition-transform transform ${
                            u.active
                              ? 'translate-x-4 rtl:-translate-x-4 bg-[#7bfa00]'
                              : 'translate-x-0.5 rtl:-translate-x-0.5 bg-white'
                          }`}
                        />
                      </button>
                    </td>
                    <td className="py-3 px-4 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          title="Edit user"
                          className="w-7 h-7 rounded-md hover:bg-[#eef3fb] text-[#001036] inline-flex items-center justify-center cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u)}
                          title="Delete user"
                          className="w-7 h-7 rounded-md hover:bg-[#fee2e2] text-[#dc2626] inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs text-[#647494]">
                    {isAr ? 'لا يوجد مستخدمون مطابقون.' : 'No console users match your filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Console User' : 'Add Console User'}
        description="Assign role permissions, VoIP extension, and operational zone visibility."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Full name *</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Email *</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Phone</span>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">VoIP Line</span>
              <input type="text" value={voipLine} onChange={(e) => setVoipLine(e.target.value)} placeholder="+973 1700 xxxx" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Permission group</span>
              <select value={groupId} onChange={(e) => setGroupId(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white">
                {store.permissionGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Zone scope</span>
              <select value={zoneScope} onChange={(e) => setZoneScope(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white">
                <option value="All Bahrain Zones">All Bahrain Zones</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.name}>
                    {z.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#334155] cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="rounded border-[#cbd5e1] accent-[#001036]"
            />
            Account active (allow sign-in to console)
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold text-[#475569] hover:bg-[#f4f7fc] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#001036] hover:bg-[#0b1f54] text-[#7bfa00] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {editing ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 2. PERMISSION GROUPS (RBAC MATRIX) VIEW
 * ========================================================================= */
function emptyPermissions(): PermissionGroup['permissions'] {
  return MODULE_KEYS.reduce((acc, k) => {
    acc[k] = { view: false, edit: false, delete: false };
    return acc;
  }, {} as PermissionGroup['permissions']);
}

export function GroupsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [selectedId, setSelectedId] = useState<string>(
    () => loadPlatformSettingsStore().permissionGroups[0]?.id ?? 'grp-admin',
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const activeGroup = useMemo(
    () =>
      store.permissionGroups.find((g) => g.id === selectedId) ??
      store.permissionGroups[0],
    [store.permissionGroups, selectedId],
  );

  const memberCounts = useMemo(() => {
    const counts = new Map<string, number>();
    store.adminUsers.forEach((u) => {
      counts.set(u.groupId, (counts.get(u.groupId) ?? 0) + 1);
    });
    return counts;
  }, [store.adminUsers]);

  const togglePermission = (
    moduleKey: PermissionModuleKey,
    action: 'view' | 'edit' | 'delete',
  ) => {
    if (!activeGroup) return;
    if (activeGroup.isSystem) {
      pushToast({
        type: 'info',
        title: 'System group locked',
        description: 'Super Admin retains full access across all modules.',
      });
      return;
    }

    setStore((prev) => {
      const nextGroups = prev.permissionGroups.map((g) => {
        if (g.id !== activeGroup.id) return g;
        const curr = g.permissions[moduleKey];
        const nextVal = !curr[action];
        const updated = { ...curr, [action]: nextVal };
        // Keep hierarchy sensible: edit/delete require view; turning off view clears edit/delete
        if (nextVal && (action === 'edit' || action === 'delete')) {
          updated.view = true;
        }
        if (!nextVal && action === 'view') {
          updated.edit = false;
          updated.delete = false;
        }
        return {
          ...g,
          permissions: { ...g.permissions, [moduleKey]: updated },
        };
      });
      const next = { ...prev, permissionGroups: nextGroups };
      savePlatformSettingsStore(next);
      return next;
    });
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const id = `grp-${Date.now()}`;
    const created: PermissionGroup = {
      id,
      name: newName.trim(),
      description: newDesc.trim() || 'Custom role permission group.',
      permissions: emptyPermissions(),
    };
    setStore((prev) => {
      const next = { ...prev, permissionGroups: [...prev.permissionGroups, created] };
      savePlatformSettingsStore(next);
      return next;
    });
    setSelectedId(id);
    setNewName('');
    setNewDesc('');
    setCreateOpen(false);
    pushToast({ type: 'success', title: `Group "${created.name}" created` });
  };

  const handleDeleteGroup = (g: PermissionGroup) => {
    if (g.isSystem) {
      pushToast({ type: 'warning', title: 'Cannot delete system group' });
      return;
    }
    if ((memberCounts.get(g.id) ?? 0) > 0) {
      pushToast({
        type: 'warning',
        title: 'Group has assigned users',
        description: 'Reassign users to another group before deleting.',
      });
      return;
    }
    setStore((prev) => {
      const remaining = prev.permissionGroups.filter((item) => item.id !== g.id);
      const next = { ...prev, permissionGroups: remaining };
      savePlatformSettingsStore(next);
      if (selectedId === g.id && remaining[0]) {
        setSelectedId(remaining[0].id);
      }
      return next;
    });
    pushToast({ type: 'success', title: `Group "${g.name}" deleted` });
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-5">
      <PageHeader
        title={isAr ? 'المجموعات والصلاحيات' : 'Groups'}
        breadcrumb={['Home', 'Settings', 'Users & Groups', isAr ? 'المجموعات' : 'Groups']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        primaryAction={{
          label: isAr ? 'مجموعة جديدة' : '+ New Group',
          onClick: () => setCreateOpen(true),
        }}
      />
      <p className="text-xs text-[#647494] -mt-3">
        {isAr
          ? 'إنشاء مجموعات صلاحيات مبنية على الأدوار عبر جميع وحدات المنصة.'
          : 'Configure role-based View, Edit, and Delete permissions across platform modules.'}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Groups List */}
        <div className="lg:col-span-4 space-y-2.5">
          {store.permissionGroups.map((g) => {
            const active = activeGroup?.id === g.id;
            const count = memberCounts.get(g.id) ?? 0;
            return (
              <div
                key={g.id}
                onClick={() => setSelectedId(g.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedId(g.id);
                }}
                className={`rounded-xl p-4 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#001036] text-white border-[#001036]'
                    : 'bg-white text-[#001036] border-[#dce3ef] hover:border-[#001036]/35'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold truncate">{g.name}</h3>
                      {g.isSystem && (
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            active
                              ? 'bg-[#7bfa00] text-[#001036]'
                              : 'bg-[#eef3fb] text-[#001036]'
                          }`}
                        >
                          <Lock className="w-2.5 h-2.5" />
                          System
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-xs mt-1 leading-relaxed ${
                        active ? 'text-white/75' : 'text-[#647494]'
                      }`}
                    >
                      {g.description}
                    </p>
                  </div>

                  {!g.isSystem && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteGroup(g);
                      }}
                      title="Delete group"
                      className={`w-7 h-7 rounded-md inline-flex items-center justify-center shrink-0 cursor-pointer ${
                        active
                          ? 'text-white/70 hover:text-white hover:bg-white/10'
                          : 'text-[#dc2626] hover:bg-[#fee2e2]'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p
                  className={`text-[11px] font-semibold mt-3 tabular-nums ${
                    active ? 'text-[#7bfa00]' : 'text-[#52658a]'
                  }`}
                >
                  {count} {count === 1 ? 'assigned user' : 'assigned users'}
                </p>
              </div>
            );
          })}
        </div>

        {/* Permission Matrix */}
        <div className="lg:col-span-8 rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
          {activeGroup && (
            <>
              <div className="px-5 py-4 border-b border-[#e8edf5] flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#001036]">
                    {activeGroup.name} — {isAr ? 'مصفوفة الصلاحيات' : 'Permission Matrix'}
                  </h2>
                  <p className="text-xs text-[#647494] mt-0.5">
                    {activeGroup.isSystem
                      ? 'System administrator permissions are locked to preserve platform access.'
                      : 'Changes are saved automatically to this workspace.'}
                  </p>
                </div>
                {activeGroup.isSystem && (
                  <Lock className="w-4 h-4 text-[#647494] shrink-0" />
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-start border-collapse">
                  <thead>
                    <tr className="bg-[#f4f7fc] border-b border-[#dce3ef] text-[11px] font-semibold uppercase tracking-wide text-[#52658a]">
                      <th className="py-3 px-5 text-start">{isAr ? 'الوحدة' : 'Module'}</th>
                      <th className="py-3 px-4 text-center">{isAr ? 'عرض' : 'View'}</th>
                      <th className="py-3 px-4 text-center">{isAr ? 'تعديل' : 'Edit'}</th>
                      <th className="py-3 px-4 text-center">{isAr ? 'حذف' : 'Delete'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef2f8] text-xs">
                    {MODULE_KEYS.map((modKey) => {
                      const perm = activeGroup.permissions[modKey];
                      return (
                        <tr key={modKey} className="hover:bg-[#f8fafc]">
                          <td className="py-3 px-5 font-semibold text-[#001036]">
                            {PERMISSION_MODULE_LABELS[modKey]}
                          </td>
                          {(['view', 'edit', 'delete'] as const).map((action) => {
                            const checked = Boolean(perm?.[action]);
                            return (
                              <td key={action} className="py-3 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() => togglePermission(modKey, action)}
                                  aria-label={`${PERMISSION_MODULE_LABELS[modKey]} ${action}`}
                                  aria-pressed={checked}
                                  className={`w-6 h-6 rounded-md inline-flex items-center justify-center border transition-colors cursor-pointer ${
                                    checked
                                      ? 'bg-[#001036] border-[#001036] text-[#7bfa00]'
                                      : 'bg-white border-[#cbd5e1] text-transparent hover:border-[#001036]'
                                  } ${activeGroup.isSystem ? 'opacity-80' : ''}`}
                                >
                                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Create Group Modal */}
      <AppModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Permission Group"
        description="Create a custom role group and toggle its module permissions."
      >
        <form onSubmit={handleCreateGroup} className="space-y-4">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Group name *</span>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Regional Support Agent"
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Description</span>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Brief summary of responsibilities..."
              className="w-full px-3 py-2 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold text-[#475569] hover:bg-[#f4f7fc] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#001036] hover:bg-[#0b1f54] text-[#7bfa00] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Group
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 3. SECURITY & OTP WHITELIST VIEW
 * ========================================================================= */
export function SecurityWhitelistView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [roleFilter, setRoleFilter] = useState<'all' | 'Customer' | 'Driver'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WhitelistEntry | null>(null);

  const [role, setRole] = useState<'Customer' | 'Driver'>('Customer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+973 ');
  const [reason, setReason] = useState('');
  const [active, setActive] = useState(true);

  const filtered = useMemo(
    () =>
      store.securityWhitelist.filter((entry) =>
        roleFilter === 'all' ? true : entry.role === roleFilter,
      ),
    [store.securityWhitelist, roleFilter],
  );

  const openAdd = () => {
    setEditing(null);
    setRole('Customer');
    setName('');
    setPhone('+973 ');
    setReason('');
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (entry: WhitelistEntry) => {
    setEditing(entry);
    setRole(entry.role);
    setName(entry.name);
    setPhone(entry.phone);
    setReason(entry.reason);
    setActive(entry.active);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    const today = new Date();
    const addedAt = `${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;

    setStore((prev) => {
      const nextEntries = editing
        ? prev.securityWhitelist.map((item) =>
            item.id === editing.id
              ? { ...item, role, name: name.trim(), phone: phone.trim(), reason: reason.trim(), active }
              : item,
          )
        : [
            ...prev.securityWhitelist,
            {
              id: `wl-${Date.now()}`,
              role,
              name: name.trim(),
              phone: phone.trim(),
              reason: reason.trim() || 'QA OTP bypass',
              addedAt,
              active,
            },
          ];
      const next = { ...prev, securityWhitelist: nextEntries };
      savePlatformSettingsStore(next);
      return next;
    });

    pushToast({
      type: 'success',
      title: editing ? 'Whitelist entry updated' : 'Phone added to OTP whitelist',
    });
    setModalOpen(false);
  };

  const handleToggle = (entry: WhitelistEntry) => {
    setStore((prev) => {
      const next = {
        ...prev,
        securityWhitelist: prev.securityWhitelist.map((item) =>
          item.id === entry.id ? { ...item, active: !item.active } : item,
        ),
      };
      savePlatformSettingsStore(next);
      return next;
    });
    pushToast({
      type: 'info',
      title: `${entry.name} ${entry.active ? 'disabled' : 'enabled'}`,
    });
  };

  const handleDelete = (entry: WhitelistEntry) => {
    setStore((prev) => {
      const next = {
        ...prev,
        securityWhitelist: prev.securityWhitelist.filter((item) => item.id !== entry.id),
      };
      savePlatformSettingsStore(next);
      return next;
    });
    pushToast({ type: 'success', title: 'Whitelist entry removed' });
  };

  return (
    <div className="max-w-[1100px] mx-auto space-y-5">
      <PageHeader
        title={isAr ? 'الأمان والقائمة البيضاء' : 'Security'}
        breadcrumb={['Home', 'Settings', 'Users & Groups', isAr ? 'الأمان' : 'Security']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        primaryAction={{ label: isAr ? 'إضافة رقم' : '+ Add Whitelist Entry', onClick: openAdd }}
      />
      <p className="text-xs text-[#647494] -mt-3">
        {isAr
          ? 'إضافة أرقام اختبار للعملاء والسائقين لتجاوز قيود التحقق OTP مؤقتاً.'
          : 'Whitelist test customer and driver phone numbers to bypass SMS OTP verification.'}
      </p>

      {/* Filter Bar */}
      <div className="rounded-xl bg-white border border-[#dce3ef] p-4 flex items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[#dce3ef] p-0.5 bg-[#f4f7fc]">
          {(
            [
              { id: 'all', label: isAr ? 'الكل' : 'All' },
              { id: 'Customer', label: isAr ? 'عملاء' : 'Customers' },
              { id: 'Driver', label: isAr ? 'سائقون' : 'Drivers' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id)}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                roleFilter === tab.id
                  ? 'bg-white text-[#001036] shadow-sm'
                  : 'text-[#647494] hover:text-[#001036]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-[#647494] tabular-nums">
          {filtered.filter((e) => e.active).length} active bypass rules
        </span>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="bg-[#f4f7fc] border-b border-[#dce3ef] text-[11px] font-semibold uppercase tracking-wide text-[#52658a]">
                <th className="py-3 px-4 text-start">{isAr ? 'النوع' : 'Role'}</th>
                <th className="py-3 px-4 text-start">{isAr ? 'الاسم / الحساب' : 'Account / Label'}</th>
                <th className="py-3 px-4 text-start">{isAr ? 'رقم الهاتف' : 'Phone'}</th>
                <th className="py-3 px-4 text-start">{isAr ? 'السبب' : 'Reason'}</th>
                <th className="py-3 px-4 text-start">{isAr ? 'تاريخ الإضافة' : 'Added'}</th>
                <th className="py-3 px-4 text-center">{isAr ? 'نشط' : 'Active'}</th>
                <th className="py-3 px-4 text-end">{isAr ? 'إجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f8] text-xs">
              {filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#f8fafc]">
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                        entry.role === 'Driver'
                          ? 'bg-[#001036] text-[#7bfa00]'
                          : 'bg-[#eef3fb] text-[#001036]'
                      }`}
                    >
                      {entry.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#001036]">{entry.name}</td>
                  <td className="py-3 px-4 font-mono text-[#334155] whitespace-nowrap">{entry.phone}</td>
                  <td className="py-3 px-4 text-[#52658a] max-w-xs">{entry.reason}</td>
                  <td className="py-3 px-4 font-mono text-[#647494] tabular-nums whitespace-nowrap">{entry.addedAt}</td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={entry.active}
                      aria-label={`Toggle ${entry.name}`}
                      onClick={() => handleToggle(entry)}
                      className={`relative inline-flex h-5 w-9 rounded-full transition-colors cursor-pointer ${
                        entry.active ? 'bg-[#001036]' : 'bg-[#cbd5e1]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full mt-0.5 transition-transform transform ${
                          entry.active
                            ? 'translate-x-4 rtl:-translate-x-4 bg-[#7bfa00]'
                            : 'translate-x-0.5 rtl:-translate-x-0.5 bg-white'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="py-3 px-4 text-end whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(entry)}
                        title="Edit entry"
                        className="w-7 h-7 rounded-md hover:bg-[#eef3fb] text-[#001036] inline-flex items-center justify-center cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(entry)}
                        title="Delete entry"
                        className="w-7 h-7 rounded-md hover:bg-[#fee2e2] text-[#dc2626] inline-flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs text-[#647494]">
                    {isAr ? 'لا توجد أرقام في القائمة البيضاء.' : 'No whitelisted numbers found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Whitelist Entry' : 'Add Whitelist Entry'}
        description="Use only for verified internal QA or staging accounts."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Role</span>
              <select value={role} onChange={(e) => setRole(e.target.value as 'Customer' | 'Driver')} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white">
                <option value="Customer">Customer</option>
                <option value="Driver">Driver</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Phone number *</span>
              <input type="text" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+973 3xxx xxxx" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
          </div>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Label / Account name *</span>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Staging Driver Test Account" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Reason</span>
            <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for bypassing OTP verification" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-[#334155] cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="rounded border-[#cbd5e1] accent-[#001036]"
            />
            Active OTP bypass
          </label>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold text-[#475569] hover:bg-[#f4f7fc] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#001036] hover:bg-[#0b1f54] text-[#7bfa00] text-xs font-semibold cursor-pointer"
            >
              {editing ? 'Save Changes' : 'Add Entry'}
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}
