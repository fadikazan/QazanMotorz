'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/sidebar';
import {
  getLeadsKanban,
  getCustomers,
  getCustomer,
  updateLeadStage,
  addInteraction,
} from '@/lib/api';

const STAGES = [
  { key: 'new', label: 'جديد' },
  { key: 'contacted', label: 'تم التواصل' },
  { key: 'qualified', label: 'مؤهل' },
  { key: 'offer', label: 'عرض' },
  { key: 'negotiation', label: 'تفاوض' },
  { key: 'won', label: 'تم البيع' },
  { key: 'lost', label: 'خسارة' },
];

export default function CrmPage() {
  const [kanban, setKanban] = useState<Record<string, Array<Record<string, unknown>>>>({});
  const [customers, setCustomers] = useState<Array<Record<string, unknown>>>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
  const [note, setNote] = useState('');

  function reload() {
    getLeadsKanban().then((k) => setKanban(k as Record<string, Array<Record<string, unknown>>>)).catch(() => {});
    getCustomers().then((r) => setCustomers(r.data as Array<Record<string, unknown>>)).catch(() => {});
  }

  useEffect(() => { reload(); }, []);

  useEffect(() => {
    if (selectedId) getCustomer(selectedId).then(setDetail).catch(() => setDetail(null));
  }, [selectedId]);

  async function handleAddInteraction(leadId: string) {
    if (!note.trim()) return;
    await addInteraction(leadId, { type: 'note', summary: note });
    setNote('');
    reload();
    if (selectedId) getCustomer(selectedId).then(setDetail);
  }

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">إدارة العملاء (CRM)</h1>
      <div className="mb-8 flex gap-3 overflow-x-auto pb-4">
        {STAGES.map((stage) => (
          <div key={stage.key} className="min-w-[220px] flex-1 rounded-xl bg-slate-100 p-3">
            <h3 className="mb-3 font-semibold text-slate-700">{stage.label}</h3>
            <div className="space-y-2">
              {(kanban[stage.key] ?? []).map((lead) => (
                <div key={lead.id as string} className="rounded-lg bg-white p-3 text-sm shadow-sm">
                  <p className="font-medium">{(lead.customer as { fullName?: string })?.fullName}</p>
                  <p className="text-xs text-slate-500">{(lead.customer as { phone?: string })?.phone}</p>
                  <select
                    className="mt-2 w-full rounded border px-2 py-1 text-xs"
                    value={stage.key}
                    onChange={(e) =>
                      updateLeadStage(lead.id as string, e.target.value).then(reload)
                    }
                  >
                    {STAGES.map((s) => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 text-lg font-semibold">العملاء</h2>
          <div className="rounded-xl border bg-white shadow-sm">
            {customers.map((c) => (
              <button
                key={c.id as string}
                type="button"
                onClick={() => setSelectedId(c.id as string)}
                className={`flex w-full justify-between border-b p-4 text-right last:border-0 hover:bg-slate-50 ${selectedId === c.id ? 'bg-primary/5' : ''}`}
              >
                <span>{c.fullName as string}</span>
                <span className="text-slate-500">{c.phone as string}</span>
              </button>
            ))}
          </div>
        </div>

        {detail && (
          <div>
            <h2 className="mb-4 text-lg font-semibold">تفاصيل العميل</h2>
            <div className="rounded-xl border bg-white p-4 shadow-sm">
              <p className="font-bold">{detail.fullName as string}</p>
              <p className="text-sm text-slate-500">{detail.phone as string}</p>
              <h3 className="mb-2 mt-4 font-semibold">سجل التفاعلات</h3>
              <div className="max-h-48 space-y-2 overflow-y-auto text-sm">
                {((detail.interactions as Array<Record<string, unknown>>) ?? []).map((i) => (
                  <div key={i.id as string} className="rounded bg-slate-50 p-2">
                    <span className="text-xs text-slate-400">{i.type as string}</span>
                    <p>{i.summary as string}</p>
                  </div>
                ))}
              </div>
              {((detail.leads as Array<Record<string, unknown>>) ?? [])[0] && (
                <div className="mt-4 flex gap-2">
                  <input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="ملاحظة جديدة..."
                    className="flex-1 rounded border px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const lead = (detail.leads as Array<Record<string, unknown>>)[0];
                      if (lead?.id) handleAddInteraction(lead.id as string);
                    }}
                    className="rounded bg-primary px-3 py-2 text-sm text-white"
                  >
                    إضافة
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
