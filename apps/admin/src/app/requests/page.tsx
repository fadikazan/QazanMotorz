'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CalendarCheck,
  Car,
  Calculator,
  CreditCard,
  ExternalLink,
  Inbox,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Search,
  Bell,
  Tag,
  ShoppingBag,
  type LucideIcon,
} from 'lucide-react';
import { AdminShell } from '@/components/sidebar';
import {
  addInteraction,
  getLeadsInbox,
  updateLeadStage,
  type InboxLead,
  type InboxStatus,
  type LeadsInbox,
} from '@/lib/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://qazanmotors.com';

const TYPE_STYLE: Record<string, { icon: LucideIcon; cls: string }> = {
  booking: { icon: CalendarCheck, cls: 'bg-sky-100 text-sky-800' },
  purchase: { icon: ShoppingBag, cls: 'bg-orange-100 text-orange-800' },
  whatsapp: { icon: MessageCircle, cls: 'bg-emerald-100 text-emerald-800' },
  sell: { icon: Tag, cls: 'bg-violet-100 text-violet-800' },
  find_car: { icon: Search, cls: 'bg-amber-100 text-amber-800' },
  valuation: { icon: Calculator, cls: 'bg-teal-100 text-teal-800' },
  financing: { icon: CreditCard, cls: 'bg-indigo-100 text-indigo-800' },
  contact: { icon: Mail, cls: 'bg-slate-200 text-slate-800' },
  price_alert: { icon: Bell, cls: 'bg-rose-100 text-rose-800' },
  other: { icon: Inbox, cls: 'bg-slate-100 text-slate-700' },
};

const STATUSES: Array<{ key: InboxStatus; label: string }> = [
  { key: 'new', label: 'جديدة' },
  { key: 'active', label: 'قيد المتابعة' },
  { key: 'closed', label: 'مغلقة' },
  { key: 'all', label: 'الكل' },
];

const STAGES: Array<{ key: string; label: string }> = [
  { key: 'new', label: 'جديد' },
  { key: 'contacted', label: 'تم التواصل' },
  { key: 'qualified', label: 'مهتم جدياً' },
  { key: 'offer', label: 'عرض سعر' },
  { key: 'negotiation', label: 'تفاوض' },
  { key: 'won', label: 'تم البيع' },
  { key: 'lost', label: 'مغلق بدون بيع' },
];

const STAGE_CLS: Record<string, string> = {
  new: 'bg-red-100 text-red-700',
  won: 'bg-emerald-100 text-emerald-700',
  lost: 'bg-slate-200 text-slate-600',
};

const rtf = new Intl.RelativeTimeFormat('ar', { numeric: 'auto' });

function timeAgo(iso: string) {
  const mins = Math.round((Date.parse(iso) - Date.now()) / 60_000);
  if (Math.abs(mins) < 60) return rtf.format(mins, 'minute');
  const hours = Math.round(mins / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, 'hour');
  return rtf.format(Math.round(hours / 24), 'day');
}

/** 0791234567 ← 962791234567 لروابط واتساب */
function waNumber(phone: string) {
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith('07') ? `962${digits.slice(1)}` : digits.replace(/^00/, '');
}

function carTitle(car: NonNullable<InboxLead['car']>) {
  return `${car.make.name} ${car.model.name} ${car.year}`;
}

export default function RequestsPage() {
  const [status, setStatus] = useState<InboxStatus>('new');
  const [type, setType] = useState('');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [inbox, setInbox] = useState<LeadsInbox | null>(null);
  const [items, setItems] = useState<InboxLead[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setSearch(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const load = useCallback(
    (nextPage = 1) => {
      setLoading(true);
      setError('');
      getLeadsInbox({ status, type: type || undefined, q: search || undefined, page: nextPage })
        .then((res) => {
          setInbox(res);
          setPage(nextPage);
          setItems((prev) => (nextPage === 1 ? res.data : [...prev, ...res.data]));
        })
        .catch((e: Error) => setError(e.message))
        .finally(() => setLoading(false));
    },
    [status, type, search],
  );

  useEffect(() => {
    load(1);
  }, [load]);

  const patchItem = (id: string, patch: Partial<InboxLead>) =>
    setItems((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const types = inbox?.types ?? {};
  const byType = inbox?.counts.byType ?? {};
  const totalForStatus = Object.values(byType).reduce((a, b) => a + b, 0);

  return (
    <AdminShell title="صندوق الطلبات">
      <p className="mb-4 text-sm text-slate-500">
        كل ما يصل من الموقع في مكان واحد: افتح الطلب، تواصل مع الزبون، ثم حدّث المرحلة حتى يُغلق.
      </p>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {STATUSES.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setStatus(s.key)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              status === s.key ? 'bg-primary text-white' : 'border bg-white text-slate-700 hover:border-primary/40'
            }`}
          >
            {s.label}
            {inbox && (
              <span className={`ms-2 text-xs ${status === s.key ? 'text-white/80' : 'text-slate-400'}`}>
                {inbox.counts.byStatus[s.key]}
              </span>
            )}
          </button>
        ))}
        <label className="relative ms-auto w-full sm:w-72">
          <Search className="pointer-events-none absolute end-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث بالاسم أو رقم الهاتف"
            className="w-full rounded-xl border bg-white py-2 pe-9 ps-3 text-sm outline-none focus:border-primary"
          />
        </label>
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        <TypeChip active={!type} onClick={() => setType('')} label="كل الأنواع" count={totalForStatus} />
        {Object.entries(types).map(([key, label]) => (
          <TypeChip
            key={key}
            active={type === key}
            onClick={() => setType(key)}
            label={label}
            count={byType[key] ?? 0}
            typeKey={key}
          />
        ))}
      </div>

      {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="space-y-3">
        {items.map((lead) => (
          <RequestCard key={lead.id} lead={lead} types={types} onChange={(patch) => patchItem(lead.id, patch)} />
        ))}
      </div>

      {loading && (
        <p className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> جاري التحميل…
        </p>
      )}
      {!loading && !items.length && !error && (
        <p className="rounded-2xl border border-dashed bg-white px-4 py-14 text-center text-slate-500">
          لا توجد طلبات هنا.
        </p>
      )}
      {!loading && inbox && page < inbox.meta.totalPages && (
        <button
          type="button"
          onClick={() => load(page + 1)}
          className="mx-auto mt-5 block rounded-xl border bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 hover:border-primary/40"
        >
          عرض المزيد
        </button>
      )}
    </AdminShell>
  );
}

function TypeChip({
  active,
  onClick,
  label,
  count,
  typeKey,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
  typeKey?: string;
}) {
  const style = typeKey ? TYPE_STYLE[typeKey] : null;
  const Icon = style?.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
        active ? 'border-primary bg-primary/10 text-primary' : 'bg-white text-slate-600 hover:border-primary/30'
      }`}
    >
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {label}
      <span className={`rounded-full px-1.5 text-[11px] ${count ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400'}`}>
        {count}
      </span>
    </button>
  );
}

function RequestCard({
  lead,
  types,
  onChange,
}: {
  lead: InboxLead;
  types: Record<string, string>;
  onChange: (patch: Partial<InboxLead>) => void;
}) {
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const typeKey = lead.requestType ?? 'other';
  const style = TYPE_STYLE[typeKey] ?? TYPE_STYLE.other!;
  const TypeIcon = style.icon;
  const phone = lead.customer.phone;
  const stageLabel = STAGES.find((s) => s.key === lead.stage)?.label ?? lead.stage;
  const greeting = `مرحباً ${lead.customer.fullName}، معك قازان موتورز بخصوص طلبك${
    lead.car ? ` عن ${carTitle(lead.car)}` : ''
  }.`;

  async function setStage(stage: string) {
    const prev = lead.stage;
    onChange({ stage });
    try {
      await updateLeadStage(lead.id, stage);
    } catch {
      onChange({ stage: prev });
    }
  }

  /** أول تواصل من اللوحة ينقل الطلب من «جديد» إلى «تم التواصل» */
  function markContacted() {
    if (lead.stage === 'new') void setStage('contacted');
  }

  async function saveNote() {
    const summary = note.trim();
    if (!summary) return;
    setSaving(true);
    try {
      await addInteraction(lead.id, { type: 'note', summary });
      onChange({
        interactions: [
          { id: `local-${Date.now()}`, type: 'note', summary, occurredAt: new Date().toISOString() },
          ...lead.interactions,
        ],
      });
      setNote('');
      setShowHistory(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <article
      className={`rounded-2xl border bg-white p-4 shadow-sm ${lead.stage === 'new' ? 'border-s-4 border-s-red-400' : ''}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold ${style.cls}`}>
              <TypeIcon className="h-3.5 w-3.5" />
              {types[typeKey] ?? 'طلب عام'}
            </span>
            <span className={`rounded-lg px-2 py-1 text-xs font-semibold ${STAGE_CLS[lead.stage] ?? 'bg-blue-50 text-blue-700'}`}>
              {stageLabel}
            </span>
            <span className="text-xs text-slate-400" title={new Date(lead.createdAt).toLocaleString('en-GB')}>
              {timeAgo(lead.createdAt)}
            </span>
          </div>
          <h3 className="mt-2 text-base font-bold text-slate-900">{lead.customer.fullName}</h3>
          {phone && (
            <p className="text-sm text-slate-500" dir="ltr">
              {phone}
            </p>
          )}
        </div>
        {phone && (
          <div className="flex gap-2">
            <a
              href={`tel:${phone}`}
              onClick={markContacted}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold text-slate-700 hover:border-primary/40"
            >
              <Phone className="h-4 w-4" /> اتصال
            </a>
            <a
              href={`https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(greeting)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={markContacted}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" /> واتساب
            </a>
          </div>
        )}
      </div>

      {lead.interestNote && (
        <p className="mt-3 whitespace-pre-line rounded-xl bg-slate-50 px-3 py-2 text-sm leading-relaxed text-slate-700">
          {lead.interestNote}
        </p>
      )}

      {(lead.car || lead.expectedValue) && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          {lead.car && (
            <>
              <Link
                href={`/inventory/${lead.car.id}`}
                className="inline-flex items-center gap-2 rounded-xl border px-2 py-1.5 hover:border-primary/40"
              >
                {lead.car.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={lead.car.images[0].url} alt="" className="h-8 w-12 rounded object-cover" />
                ) : (
                  <Car className="h-4 w-4 text-slate-400" />
                )}
                <span dir="ltr" className="font-semibold text-slate-800">
                  {carTitle(lead.car)}
                </span>
              </Link>
              <a
                href={`${SITE_URL}/inventory/${lead.car.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-primary"
              >
                <ExternalLink className="h-3.5 w-3.5" /> صفحة الموقع
              </a>
            </>
          )}
          {lead.expectedValue != null && Number(lead.expectedValue) > 0 && (
            <span className="rounded-lg bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">
              القيمة المتوقعة: {Number(lead.expectedValue).toLocaleString('en-US')} JOD
            </span>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2 border-t pt-3 sm:flex-row sm:items-center">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          المرحلة
          <select
            value={lead.stage}
            onChange={(e) => void setStage(e.target.value)}
            className="rounded-lg border bg-white px-2 py-1.5 text-sm"
          >
            {STAGES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-1 gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void saveNote()}
            placeholder="ملاحظة متابعة… (مثال: اتصلت ولم يرد)"
            className="min-w-0 flex-1 rounded-lg border px-3 py-1.5 text-sm"
          />
          <button
            type="button"
            onClick={() => void saveNote()}
            disabled={saving || !note.trim()}
            className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            حفظ
          </button>
        </div>
        {lead.interactions.length > 0 && (
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="text-xs font-semibold text-primary hover:underline"
          >
            السجل ({lead.interactions.length})
          </button>
        )}
      </div>

      {showHistory && lead.interactions.length > 0 && (
        <ul className="mt-3 space-y-1.5 border-s-2 border-slate-200 ps-3 text-sm">
          {lead.interactions.map((i) => (
            <li key={i.id}>
              <span className="text-xs text-slate-400">{new Date(i.occurredAt).toLocaleString('en-GB')} — </span>
              {i.summary}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
