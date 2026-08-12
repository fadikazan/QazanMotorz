'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { MessageCircle, RefreshCw } from 'lucide-react';
import { AdminShell } from '@/components/sidebar';
import {
  APPT_STATUS_AR,
  addInteraction,
  createAppointment,
  getAppointments,
  getCarsAdmin,
  getCustomers,
  getLeadsKanban,
  getProspectLeads,
  getTenantCurrent,
  updateAppointmentStatus,
  updateLead,
  updateLeadStage,
  type BranchOption,
  type CarListItem,
  type CustomerListItem,
  type ProspectLead,
} from '@/lib/api';

const APPT_FILTERS = [
  { key: '', label: 'كل المواعيد' },
  { key: 'requested', label: 'جديدة' },
  { key: 'confirmed', label: 'مؤكدة' },
  { key: 'done', label: 'مكتملة' },
  { key: 'cancelled', label: 'ملغاة' },
];

const FOLLOW_STAGES = [
  { key: 'new', label: 'جديد' },
  { key: 'contacted', label: 'تم التواصل' },
  { key: 'qualified', label: 'مؤهل' },
  { key: 'offer', label: 'عرض' },
  { key: 'negotiation', label: 'تفاوض' },
];

const INTEREST_AR: Record<string, string> = {
  unknown: 'غير محدد',
  cold: 'بارد',
  warm: 'دافئ',
  hot: 'حار',
};

const SOURCE_AR: Record<string, string> = {
  website: 'الموقع',
  whatsapp: 'واتساب',
  phone: 'هاتف',
  walk_in: 'زيارة',
  referral: 'إحالة',
  ad: 'إعلان',
  wholesale: 'جملة',
  other: 'أخرى',
};

type Appt = {
  id: string;
  scheduledAt: string;
  status: string;
  notes?: string | null;
  customer?: { id?: string; fullName?: string; phone?: string };
  car?: { id?: string; year?: number; make?: { name?: string }; model?: { name?: string } };
  branch?: { name?: string };
};

type LeadCard = {
  id: string;
  stage?: string;
  customer?: { id?: string; fullName?: string; phone?: string };
  car?: { make?: { name?: string }; model?: { name?: string }; year?: number } | null;
  nextFollowUpAt?: string | null;
};

function toWhatsAppPhone(phone?: string | null) {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('962')) return digits;
  if (digits.startsWith('0')) return `962${digits.slice(1)}`;
  if (digits.length === 9 && digits.startsWith('7')) return `962${digits}`;
  return digits;
}

function toLocalDatetimeValue(iso?: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function isOverdue(iso?: string | null) {
  if (!iso) return false;
  return new Date(iso).getTime() < Date.now();
}

export default function FollowUpPage() {
  const [tab, setTab] = useState<'prospects' | 'appointments' | 'followups'>('appointments');
  const [apptStatus, setApptStatus] = useState('');
  const [appointments, setAppointments] = useState<Appt[]>([]);
  const [pendingAppts, setPendingAppts] = useState(0);
  const [kanban, setKanban] = useState<Record<string, LeadCard[]>>({});
  const [prospects, setProspects] = useState<ProspectLead[]>([]);
  const [cars, setCars] = useState<CarListItem[]>([]);
  const [customers, setCustomers] = useState<CustomerListItem[]>([]);
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [error, setError] = useState('');
  const [noteByLead, setNoteByLead] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    carId: '',
    customerId: '',
    branchId: '',
    scheduledAt: '',
    notes: '',
  });

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const t = params.get('tab');
      if (t === 'prospects' || t === 'appointments' || t === 'followups') {
        setTab(t);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const followLeads = useMemo(() => {
    return FOLLOW_STAGES.flatMap((s) => (kanban[s.key] ?? []).map((l) => ({ ...l, stage: s.key })));
  }, [kanban]);

  const overdueCount = useMemo(
    () => prospects.filter((p) => isOverdue(p.nextFollowupAt)).length,
    [prospects],
  );

  const load = useCallback(async () => {
    setError('');
    try {
      const [a, k, c, cust, t, p] = await Promise.all([
        getAppointments(apptStatus || undefined),
        getLeadsKanban(),
        getCarsAdmin({ limit: '100', status: 'all' }),
        getCustomers(1),
        getTenantCurrent(),
        getProspectLeads(),
      ]);
      setAppointments(a.data as Appt[]);
      setPendingAppts(Number((a.meta as { pendingCount?: number } | undefined)?.pendingCount ?? 0));
      setKanban(k as Record<string, LeadCard[]>);
      setCars(c.data);
      setCustomers(cust.data);
      setBranches(t.branches ?? []);
      setProspects(p.data);
      setForm((f) => ({
        ...f,
        branchId: f.branchId || t.branches?.[0]?.id || '',
        carId: f.carId || c.data[0]?.id || '',
        customerId: f.customerId || cust.data[0]?.id || '',
      }));
    } catch {
      setError('تعذّر تحميل بيانات المتابعة والمواعيد');
    }
  }, [apptStatus]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreateAppt(e: FormEvent) {
    e.preventDefault();
    try {
      await createAppointment({
        carId: form.carId,
        customerId: form.customerId,
        branchId: form.branchId,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        notes: form.notes || undefined,
      });
      setForm((f) => ({ ...f, scheduledAt: '', notes: '' }));
      await load();
      setTab('appointments');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل إنشاء الموعد');
    }
  }

  async function scheduleNextFollowup(leadId: string, days: number) {
    const at = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    await updateLead(leadId, { nextFollowupAt: at });
    await load();
  }

  return (
    <AdminShell
      title="المتابعة والمواعيد"
      actions={
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" />
          تحديث
        </button>
      }
    >
      {error && <p className="mb-4 text-sm text-amber-700">{error}</p>}

      <div className="mb-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('prospects')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'prospects' ? 'bg-primary text-white' : 'border bg-white'
          }`}
        >
          زبون محتمل ({prospects.length})
          {overdueCount > 0 && (
            <span className="ms-1 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] text-white">
              {overdueCount} متأخر
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setTab('appointments')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'appointments' ? 'bg-primary text-white' : 'border bg-white'
          }`}
        >
          المواعيد ({appointments.length})
          {pendingAppts > 0 && (
            <span className="ms-1 rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] text-white">
              {pendingAppts} جديدة
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setTab('followups')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === 'followups' ? 'bg-primary text-white' : 'border bg-white'
          }`}
        >
          المتابعة ({followLeads.length})
        </button>
      </div>

      {tab !== 'prospects' && (
        <div className="mb-6 rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-bold">حجز موعد جديد (معاينة / تجربة قيادة)</h2>
          <form onSubmit={handleCreateAppt} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm">
              <span className="mb-1 block text-slate-600">العميل</span>
              <select
                required
                className="w-full rounded-xl border px-3 py-2"
                value={form.customerId}
                onChange={(e) => setForm({ ...form, customerId: e.target.value })}
              >
                {customers.map((c) => (
                  <option key={c.id as string} value={c.id as string}>
                    {(c.fullName as string) || 'عميل'}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-slate-600">السيارة</span>
              <select
                required
                className="w-full rounded-xl border px-3 py-2"
                value={form.carId}
                onChange={(e) => setForm({ ...form, carId: e.target.value })}
              >
                {cars.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-slate-600">الفرع</span>
              <select
                required
                className="w-full rounded-xl border px-3 py-2"
                value={form.branchId}
                onChange={(e) => setForm({ ...form, branchId: e.target.value })}
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-slate-600">التاريخ والوقت</span>
              <input
                required
                type="datetime-local"
                className="w-full rounded-xl border px-3 py-2"
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="mb-1 block text-slate-600">ملاحظات</span>
              <input
                className="w-full rounded-xl border px-3 py-2"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="معاينة، تجربة قيادة، تسليم أوراق…"
              />
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white"
              >
                حفظ الموعد
              </button>
            </div>
          </form>
        </div>
      )}

      {tab === 'prospects' && (
        <div className="space-y-3">
          <p className="text-sm text-slate-500">
            زبائن محتملون من واتساب/الموقع — حدّث حالة الاهتمام والسيارة ومتابعة دورية.
          </p>
          {prospects.map((lead) => {
            const carTitle = [lead.car?.make?.name, lead.car?.model?.name, lead.car?.year]
              .filter(Boolean)
              .join(' ');
            const overdue = isOverdue(lead.nextFollowupAt);
            const wa = toWhatsAppPhone(lead.customer?.phone);
            return (
              <article
                key={lead.id}
                className={`rounded-2xl border bg-white p-4 shadow-sm ${
                  overdue ? 'border-red-200 ring-1 ring-red-100' : ''
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold">{lead.customer?.fullName ?? 'عميل'}</h3>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                        {SOURCE_AR[lead.source || ''] ?? lead.source ?? '—'}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          lead.interestLevel === 'hot'
                            ? 'bg-red-100 text-red-700'
                            : lead.interestLevel === 'warm'
                              ? 'bg-amber-100 text-amber-800'
                              : lead.interestLevel === 'cold'
                                ? 'bg-sky-100 text-sky-700'
                                : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        اهتمام: {INTEREST_AR[lead.interestLevel || 'unknown']}
                      </span>
                      {overdue && (
                        <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          متابعة متأخرة
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-slate-500" dir="ltr">
                      {lead.customer?.phone ?? '—'}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-800">
                      السيارة المهتم بها: {carTitle || 'غير محددة'}
                    </p>
                    {lead.interestNote && (
                      <p className="mt-1 text-xs text-slate-500">{lead.interestNote}</p>
                    )}
                    <p className="mt-1 text-xs text-slate-400">
                      المتابعة التالية:{' '}
                      {lead.nextFollowupAt
                        ? new Date(lead.nextFollowupAt).toLocaleString('en-GB')
                        : 'غير مجدولة'}
                    </p>
                  </div>
                  {wa && (
                    <a
                      href={`https://wa.me/${wa}?text=${encodeURIComponent(
                        `مرحبا ${lead.customer?.fullName || ''}، تواصل من قازان موتورز بخصوص اهتمامك${
                          carTitle ? ` بـ ${carTitle}` : ''
                        }.`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      واتساب
                    </a>
                  )}
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="text-xs font-semibold text-slate-600">
                    حالة الاهتمام / المرحلة
                    <select
                      className="mt-1 block w-full rounded-lg border px-2 py-1.5 text-sm font-normal"
                      value={lead.stage}
                      onChange={(e) => void updateLeadStage(lead.id, e.target.value).then(load)}
                    >
                      {FOLLOW_STAGES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                      <option value="won">تم البيع</option>
                      <option value="lost">خسارة</option>
                    </select>
                  </label>
                  <label className="text-xs font-semibold text-slate-600">
                    مستوى الاهتمام
                    <select
                      className="mt-1 block w-full rounded-lg border px-2 py-1.5 text-sm font-normal"
                      value={lead.interestLevel || 'unknown'}
                      onChange={(e) =>
                        void updateLead(lead.id, { interestLevel: e.target.value }).then(load)
                      }
                    >
                      {Object.entries(INTEREST_AR).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-semibold text-slate-600">
                    السيارة المهتم بها
                    <select
                      className="mt-1 block w-full rounded-lg border px-2 py-1.5 text-sm font-normal"
                      value={lead.car?.id || ''}
                      onChange={(e) =>
                        void updateLead(lead.id, { carId: e.target.value }).then(load)
                      }
                    >
                      <option value="">— بدون سيارة —</option>
                      {cars.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-semibold text-slate-600">
                    موعد المتابعة الدورية
                    <input
                      type="datetime-local"
                      className="mt-1 block w-full rounded-lg border px-2 py-1.5 text-sm font-normal"
                      value={toLocalDatetimeValue(lead.nextFollowupAt)}
                      onChange={(e) =>
                        void updateLead(lead.id, {
                          nextFollowupAt: e.target.value
                            ? new Date(e.target.value).toISOString()
                            : null,
                        }).then(load)
                      }
                    />
                  </label>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {(
                    [
                      [1, 'غداً'],
                      [3, '+3 أيام'],
                      [7, '+أسبوع'],
                      [14, '+أسبوعين'],
                    ] as const
                  ).map(([days, label]) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => void scheduleNextFollowup(lead.id, days)}
                      className="rounded-lg border px-2.5 py-1 text-xs hover:bg-slate-50"
                    >
                      متابعة {label}
                    </button>
                  ))}
                </div>

                {(lead.interactions?.length ?? 0) > 0 && (
                  <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    <p className="mb-1 font-bold text-slate-500">آخر متابعات</p>
                    <ul className="space-y-1">
                      {lead.interactions!.map((ix, i) => (
                        <li key={i}>
                          {ix.occurredAt
                            ? new Date(ix.occurredAt).toLocaleDateString('en-GB')
                            : ''}{' '}
                          — {ix.summary}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    className="flex-1 rounded-xl border px-3 py-2 text-sm"
                    placeholder="أضف ملاحظة متابعة…"
                    value={noteByLead[lead.id] ?? ''}
                    onChange={(e) =>
                      setNoteByLead((n) => ({ ...n, [lead.id]: e.target.value }))
                    }
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const summary = noteByLead[lead.id]?.trim();
                      if (!summary) return;
                      await addInteraction(lead.id, { type: 'call', summary });
                      await updateLead(lead.id, {
                        interestNote: summary,
                        nextFollowupAt: new Date(
                          Date.now() + 3 * 24 * 60 * 60 * 1000,
                        ).toISOString(),
                      });
                      setNoteByLead((n) => ({ ...n, [lead.id]: '' }));
                      await load();
                    }}
                    className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white"
                  >
                    تسجيل متابعة
                  </button>
                </div>
              </article>
            );
          })}
          {!prospects.length && (
            <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-slate-500">
              لا يوجد زبائن محتملون بعد — سيظهرون هنا عند تسجيل رقم واتساب من الموقع
            </div>
          )}
        </div>
      )}

      {tab === 'appointments' && (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {APPT_FILTERS.map((f) => (
              <button
                key={f.key || 'all'}
                type="button"
                onClick={() => setApptStatus(f.key)}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  apptStatus === f.key ? 'bg-primary text-white' : 'border bg-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="space-y-3">
            {appointments.map((a) => {
              const carTitle = [a.car?.make?.name, a.car?.model?.name, a.car?.year]
                .filter(Boolean)
                .join(' ');
              return (
                <article key={a.id} className="rounded-2xl border bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold">{a.customer?.fullName ?? 'عميل'}</h3>
                      <p className="text-sm text-slate-500">{a.customer?.phone ?? '—'}</p>
                      <p className="mt-1 text-sm">{carTitle || '—'}</p>
                      <p className="text-xs text-slate-400">
                        {new Date(a.scheduledAt).toLocaleString('en-GB')}
                        {a.branch?.name ? ` · ${a.branch.name}` : ''}
                      </p>
                      {a.notes && <p className="mt-1 text-xs text-slate-500">{a.notes}</p>}
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">
                      {APPT_STATUS_AR[a.status] ?? a.status}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(
                      [
                        ['confirmed', 'تأكيد'],
                        ['done', 'إكمال'],
                        ['cancelled', 'إلغاء'],
                        ['no_show', 'لم يحضر'],
                      ] as const
                    ).map(([s, label]) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void updateAppointmentStatus(a.id, s).then(load)}
                        className="rounded-lg border px-2.5 py-1 text-xs hover:bg-slate-50"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </article>
              );
            })}
            {!appointments.length && (
              <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-slate-500">
                لا توجد مواعيد
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'followups' && (
        <div className="space-y-3">
          {followLeads.map((lead) => {
            const carTitle = [lead.car?.make?.name, lead.car?.model?.name, lead.car?.year]
              .filter(Boolean)
              .join(' ');
            return (
              <article key={lead.id} className="rounded-2xl border bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold">{lead.customer?.fullName ?? 'عميل'}</h3>
                    <p className="text-sm text-slate-500">{lead.customer?.phone ?? '—'}</p>
                    <p className="mt-1 text-sm">{carTitle || 'بدون سيارة مرتبطة'}</p>
                  </div>
                  <select
                    className="rounded-lg border px-2 py-1 text-xs"
                    value={lead.stage}
                    onChange={(e) => void updateLeadStage(lead.id, e.target.value).then(load)}
                  >
                    {FOLLOW_STAGES.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                    <option value="won">تم البيع</option>
                    <option value="lost">خسارة</option>
                  </select>
                </div>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    className="flex-1 rounded-xl border px-3 py-2 text-sm"
                    placeholder="أضف ملاحظة متابعة…"
                    value={noteByLead[lead.id] ?? ''}
                    onChange={(e) =>
                      setNoteByLead((n) => ({ ...n, [lead.id]: e.target.value }))
                    }
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const summary = noteByLead[lead.id]?.trim();
                      if (!summary) return;
                      await addInteraction(lead.id, { type: 'call', summary });
                      setNoteByLead((n) => ({ ...n, [lead.id]: '' }));
                      await load();
                    }}
                    className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white"
                  >
                    تسجيل متابعة
                  </button>
                </div>
              </article>
            );
          })}
          {!followLeads.length && (
            <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-slate-500">
              لا توجد فرص تحتاج متابعة حالياً
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
