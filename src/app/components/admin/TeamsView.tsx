import { useMemo, useState } from 'react';
import { Edit2, Trash2, Users } from 'lucide-react';
import {
  loadFleetStore,
  saveFleetStore,
  type DriverTeam,
} from '../../data/fleetStore';
import { BAHRAIN_ZONES } from '../../data/mockOperations';
import type { AppLanguage } from '../../types';
import { AppModal } from '../AppModal';
import { PageHeader } from '../DataPrimitives';
import { useToast } from '../ToastContext';

interface TeamsViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

export function TeamsView({ language, onBackHome }: TeamsViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [fleet, setFleet] = useState(loadFleetStore);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DriverTeam | null>(null);
  const [name, setName] = useState('');
  const [zone, setZone] = useState('Manama');
  const [lead, setLead] = useState('');
  const [priority, setPriority] = useState<DriverTeam['priority']>('Standard');

  const memberCounts = useMemo(() => {
    const map: Record<string, number> = {};
    Object.values(fleet.profiles).forEach((p) => {
      p.teamIds.forEach((tid) => {
        map[tid] = (map[tid] ?? 0) + 1;
      });
    });
    return map;
  }, [fleet.profiles]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setZone('Manama');
    setLead('');
    setPriority('Standard');
    setModalOpen(true);
  };

  const openEdit = (tm: DriverTeam) => {
    setEditing(tm);
    setName(tm.name);
    setZone(tm.zone);
    setLead(tm.lead);
    setPriority(tm.priority);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      pushToast({ type: 'error', title: 'Team name is required' });
      return;
    }
    const record: DriverTeam = {
      id: editing?.id ?? `tm-${Date.now()}`,
      name: name.trim(),
      zone,
      lead: lead.trim() || 'Operations Lead',
      priority,
      active: editing?.active ?? true,
    };
    const next = {
      ...fleet,
      teams: editing
        ? fleet.teams.map((t) => (t.id === editing.id ? record : t))
        : [...fleet.teams, record],
    };
    setFleet(next);
    saveFleetStore(next);
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: editing ? 'Team updated' : 'Team created',
      description: record.name,
    });
  };

  const handleDelete = (tm: DriverTeam) => {
    const cleanedProfiles = Object.fromEntries(
      Object.entries(fleet.profiles).map(([id, prof]) => [
        id,
        { ...prof, teamIds: prof.teamIds.filter((tid) => tid !== tm.id) },
      ]),
    );
    const next = {
      ...fleet,
      teams: fleet.teams.filter((t) => t.id !== tm.id),
      profiles: cleanedProfiles,
    };
    setFleet(next);
    saveFleetStore(next);
    pushToast({
      type: 'info',
      title: `${tm.name} removed`,
      description: 'Driver team assignments updated automatically.',
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'فرق السائقين' : 'Teams'}
        breadcrumb={['Home', 'Settings', 'Driver Setup', 'Teams']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={['Grouping drivers by zone', 'Assigning team leads for dispatch']}
        onLearnClick={(t) => pushToast({ type: 'info', title: t })}
        primaryAction={{ label: isAr ? 'فريق جديد' : 'New', onClick: openCreate }}
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Team Name</th>
                <th className="px-4 py-3 text-start">Zone</th>
                <th className="px-4 py-3 text-start">Team Lead</th>
                <th className="px-4 py-3 text-start">Priority</th>
                <th className="px-4 py-3 text-start">Drivers</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9] text-xs">
              {fleet.teams.map((tm) => (
                <tr key={tm.id} className="hover:bg-[#f8fafd]">
                  <td className="px-4 py-3 font-semibold text-[#001036]">{tm.name}</td>
                  <td className="px-4 py-3 text-[#475569]">{tm.zone}</td>
                  <td className="px-4 py-3 text-[#334155]">{tm.lead}</td>
                  <td className="px-4 py-3 text-[#334155]">{tm.priority}</td>
                  <td className="px-4 py-3 tabular-nums font-semibold text-[#001036]">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#647494]" />
                      {memberCounts[tm.id] ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        tm.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {tm.active ? 'Active' : 'Paused'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(tm)}
                        aria-label={`Edit ${tm.name}`}
                        className="w-8 h-8 rounded-lg border border-[#dce3ef] inline-flex items-center justify-center text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(tm)}
                        aria-label={`Delete ${tm.name}`}
                        className="w-8 h-8 rounded-lg border border-red-200 inline-flex items-center justify-center text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Driver Team' : 'Create Driver Team'}
        description="Assign teams to zones for faster dispatching and reporting."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="team-form"
              className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
            >
              Save
            </button>
          </>
        }
      >
        <form id="team-form" onSubmit={handleSave} className="space-y-3">
          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1">Team Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Riffa Night Shift"
              className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036]"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1">Assigned Zone</span>
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs text-[#001036]"
            >
              {BAHRAIN_ZONES.map((z) => (
                <option key={z.id} value={z.name}>
                  {z.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1">Team Lead</span>
            <input
              type="text"
              value={lead}
              onChange={(e) => setLead(e.target.value)}
              placeholder="Driver or supervisor name"
              className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036]"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1">Dispatch Priority</span>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as DriverTeam['priority'])}
              className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs text-[#001036]"
            >
              <option value="Standard">Standard</option>
              <option value="High">High</option>
              <option value="VIP Merchants">VIP Merchants</option>
            </select>
          </label>
        </form>
      </AppModal>
    </div>
  );
}
