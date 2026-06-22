'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/sidebar';
import { getLeadsKanban, getCustomers, updateLeadStage } from '@/lib/api';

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

  useEffect(() => {
    getLeadsKanban().then(setKanban).catch(() => {});
    getCustomers().then((r) => setCustomers(r.data as Array<Record<string, unknown>>)).catch(() => {});
  }, []);

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">إدارة العملاء (CRM)</h1>
      <div className="mb-8 flex gap-3 overflow-x-auto pb-4">
        {STAGES.map((stage) => (
          <div key={stage.key} className="min-w-[200px] flex-1 rounded-xl bg-slate-100 p-3">
            <h3 className="mb-3 font-semibold text-slate-700">{stage.label}</h3>
            <div className="space-y-2">
              {(kanban[stage.key] ?? []).map((lead) => (
                <div key={lead.id as string} className="rounded-lg bg-white p-3 text-sm shadow-sm">
                  <p className="font-medium">{(lead.customer as { fullName?: string })?.fullName}</p>
                  <p className="text-xs text-slate-500">{(lead.customer as { phone?: string })?.phone}</p>
                  {stage.key !== 'won' && stage.key !== 'lost' && (
                    <button
                      onClick={() => updateLeadStage(lead.id as string, 'contacted').then(() => getLeadsKanban().then(setKanban))}
                      className="mt-2 text-xs text-primary hover:underline"
                    >
                      متابعة
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <h2 className="mb-4 text-lg font-semibold">العملاء</h2>
      <div className="rounded-xl border bg-white shadow-sm">
        {customers.map((c) => (
          <div key={c.id as string} className="flex justify-between border-b p-4 last:border-0">
            <span>{c.fullName as string}</span>
            <span className="text-slate-500">{c.phone as string}</span>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
