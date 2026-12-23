import { useMemo, useState } from 'react';
import { Edit2, Trash2 } from 'lucide-react';
import {
  loadFleetStore,
  saveFleetStore,
  type WorkingType,
} from '../../data/fleetStore';
import { formatBHD } from '../../data/mockOperations';
import type { AppLanguage } from '../../types';
import { AppModal } from '../AppModal';
import { PageHeader } from '../DataPrimitives';
import { useToast } from '../ToastContext';

interface WorkingTypesViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

export function WorkingTypesView({ language, onBackHome }: WorkingTypesViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [fleet, setFleet] = useState(loadFleetStore);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WorkingType | null>(null);
  const [title, setTitle] = useState('');
  const [model, setModel] = useState<WorkingType['model']>('Commission %');
  const [commissionRate, setCommissionRate] = useState('20');
  const [minNegative, setMinNegative] = useState('-50');
  const [withdrawFee, setWithdrawFee] = useState('0.500');
  const [description, setDescription] = useState('');

  const driverCounts = useMemo(() => {
    const map: Record<string, number> = {};
    Object.values(fleet.profiles).forEach((p) => {
      map[p.workingTypeId] = (map[p.workingTypeId] ?? 0) + 1;
    });
    return map;
  }, [fleet.profiles]);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setModel('Commission %');
    setCommissionRate('20');
    setMinNegative('-50');
    setWithdrawFee('0.500');
    setDescription('');
    setModalOpen(true);
  };

  const openEdit = (wt: WorkingType) => {
    setEditing(wt);
    setTitle(wt.title);
    setModel(wt.model);
    setCommissionRate(String(wt.commissionRate));
    setMinNegative(String(wt.minNegativeBalance));
    setWithdrawFee(String(wt.withdrawFee));
    setDescription(wt.description);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      pushToast({ type: 'error', title: 'Working type title is required' });
      return;
    }
    const record: WorkingType = {
      id: editing?.id ?? `wt-${Date.now()}`,
      title: title.trim(),
      model,
      commissionRate: Number(commissionRate) || 0,
      minNegativeBalance: Number(minNegative) || 0,
      withdrawFee: Number(withdrawFee) || 0,
      active: editing?.active ?? true,
      description: description.trim() || 'Custom courier payout and commission policy.',
    };
    const next = {
      ...fleet,
      workingTypes: editing
        ? fleet.workingTypes.map((w) => (w.id === editing.id ? record : w))
        : [...fleet.workingTypes, record],
    };
    setFleet(next);
    saveFleetStore(next);
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: editing ? 'Working type updated' : 'Working type created',
      description: record.title,
    });
  };

  const toggleActive = (id: string) => {
    const next = {
      ...fleet,
      workingTypes: fleet.workingTypes.map((w) =>
        w.id === id ? { ...w, active: !w.active } : w,
      ),
    };
    setFleet(next);
    saveFleetStore(next);
  };

  const handleDelete = (wt: WorkingType) => {
    if ((driverCounts[wt.id] ?? 0) > 0) {
      pushToast({
        type: 'warning',
        title: 'Cannot delete working type in use',
        description: `${driverCounts[wt.id]} driver(s) are currently assigned to ${wt.title}.`,
      });
      return;
    }
    const next = {
      ...fleet,
      workingTypes: fleet.workingTypes.filter((w) => w.id !== wt.id),
    };
    setFleet(next);
    saveFleetStore(next);
    pushToast({ type: 'info', title: `${wt.title} deleted` });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'أنواع العمل' : 'Working Types'}
        breadcrumb={['Home', 'Settings', 'Driver Setup', 'Working Types']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={['Setting commission vs fixed earnings', 'Configuring minimum negative balance']}
        onLearnClick={(t) => pushToast({ type: 'info', title: t })}
        primaryAction={{ label: isAr ? 'جديد' : 'New', onClick: openCreate }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {fleet.workingTypes.map((wt) => (
          <div
            key={wt.id}
            className="rounded-xl bg-white border border-[#dce3ef] p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="app-display text-lg font-bold text-[#001036]">{wt.title}</h2>
                  <p className="text-xs font-medium text-[#52658a] mt-0.5">{wt.model}</p>
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wt.active}
                    onChange={() => toggleActive(wt.id)}
                    className="w-4 h-4 accent-[#001036]"
                  />
                  {wt.active ? 'Active' : 'Paused'}
                </label>
              </div>
              <p className="text-xs text-[#52658a] mt-2 leading-relaxed">{wt.description}</p>

              <div className="mt-4 pt-3 border-t border-[#e8edf5] grid grid-cols-2 gap-2.5 text-xs tabular-nums">
                <div>
                  <span className="text-[#647494] block">Commission</span>
                  <span className="font-bold text-[#001036]">{wt.commissionRate}%</span>
                </div>
                <div>
                  <span className="text-[#647494] block">Min Balance Floor</span>
                  <span className="font-bold text-[#001036]">{formatBHD(wt.minNegativeBalance)}</span>
                </div>
                <div>
                  <span className="text-[#647494] block">Withdraw Fee</span>
                  <span className="font-bold text-[#001036]">{formatBHD(wt.withdrawFee)}</span>
                </div>
                <div>
                  <span className="text-[#647494] block">Assigned Drivers</span>
                  <span className="font-bold text-[#001036]">{driverCounts[wt.id] ?? 0}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#e8edf5]">
              <button
                type="button"
                onClick={() => openEdit(wt)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(wt)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Working Type' : 'Create Working Type'}
        description="Configure commission percentage, minimum negative balance, and payout fee."
        size="md"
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
              form="wt-form"
              className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
            >
              Save
            </button>
          </>
        }
      >
        <form id="wt-form" onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Weekend Express"
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036]"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Earning Model</span>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value as WorkingType['model'])}
                className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs text-[#001036]"
              >
                <option value="Commission %">Commission %</option>
                <option value="Fixed per order">Fixed per order</option>
                <option value="Salary + Bonus">Salary + Bonus</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Commission %</span>
              <input
                type="number"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Min Balance (BHD)</span>
              <input
                type="number"
                step="0.5"
                value={minNegative}
                onChange={(e) => setMinNegative(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Withdraw Fee (BHD)</span>
              <input
                type="number"
                step="0.05"
                value={withdrawFee}
                onChange={(e) => setWithdrawFee(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums"
              />
            </label>
          </div>
          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1">Description</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-[#cfd8e8] text-xs text-[#001036]"
            />
          </label>
        </form>
      </AppModal>
    </div>
  );
}
