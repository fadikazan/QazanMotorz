'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  Building2,
  Car,
  ClipboardCheck,
  Plus,
  RefreshCw,
  Shield,
  Store,
  Trash2,
} from 'lucide-react';
import { AdminShell } from '@/components/sidebar';
import { ShowroomsAdminPanel } from '@/components/showrooms-admin-panel';
import { MakesAdminPanel } from '@/components/makes-admin-panel';
import { VisibilityToggle } from '@/components/visibility-toggle';
import {
  createFinancingBank,
  createInspectionProvider,
  createInsuranceCompany,
  createWarrantyCompany,
  deleteFinancingBank,
  deleteInspectionProvider,
  deleteInsuranceCompany,
  deleteWarrantyCompany,
  getFinancingBanksAdmin,
  getInspectionProviders,
  getInsuranceCompanies,
  getWarrantyCompanies,
  updateFinancingBank,
  updateInspectionProvider,
  updateInsuranceCompany,
  updateWarrantyCompany,
  uploadBankLogo,
  uploadInspectionLogo,
  uploadInsuranceLogo,
  uploadWarrantyLogo,
  type FinancingBankPartner,
  type InspectionProvider,
  type InsuranceCompany,
  type WarrantyCompany,
} from '@/lib/api';

type Tab = 'showrooms' | 'makes' | 'banks' | 'insurance' | 'inspection' | 'warranty';
type PartnerTab = Exclude<Tab, 'showrooms' | 'makes'>;

const VALID_TABS: Tab[] = ['showrooms', 'makes', 'banks', 'insurance', 'inspection', 'warranty'];

function readTabFromUrl(): Tab {
  if (typeof window === 'undefined') return 'showrooms';
  const t = new URLSearchParams(window.location.search).get('tab');
  return VALID_TABS.includes(t as Tab) ? (t as Tab) : 'showrooms';
}

function Field({
  label,
  children,
  wide,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`block text-sm ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="mb-1 block font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40';

export default function PartnersAdminPage() {
  const [tab, setTabState] = useState<Tab>('showrooms');
  const [reloadToken, setReloadToken] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [banks, setBanks] = useState<FinancingBankPartner[]>([]);
  const [insurers, setInsurers] = useState<InsuranceCompany[]>([]);
  const [inspectors, setInspectors] = useState<InspectionProvider[]>([]);
  const [warranties, setWarranties] = useState<WarrantyCompany[]>([]);

  useEffect(() => {
    setTabState(readTabFromUrl());
  }, []);

  function setTab(next: Tab) {
    setTabState(next);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', next);
    window.history.replaceState({}, '', url.toString());
  }

  const [bankForm, setBankForm] = useState({
    id: '',
    nameAr: '',
    logoUrl: '',
    website: '',
    productAr: 'مرابحة إسلامية',
    formalNameAr: '',
    rateFromLabelAr: '',
    details: '',
    /** نسبة المرابحة السنوية كنسبة مئوية للعرض (مثال 4.9) */
    profitRatePct: '4.9',
    minDownPaymentPct: '20',
    /** مخفي حتى التعاقد */
    isActive: false,
  });

  const [insForm, setInsForm] = useState({
    id: '',
    nameAr: '',
    logoUrl: '',
    website: '',
    description: '',
    detailsThirdParty: '',
    detailsComprehensive: '',
    isActive: false,
  });

  const [inspForm, setInspForm] = useState({
    id: '',
    nameAr: '',
    logoUrl: '',
    website: '',
    description: '',
    details: '',
    isActive: false,
  });

  const [warForm, setWarForm] = useState({
    id: '',
    nameAr: '',
    logoUrl: '',
    website: '',
    description: '',
    details: '',
    isActive: false,
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [b, i, p, w] = await Promise.all([
        getFinancingBanksAdmin(true),
        getInsuranceCompanies(true),
        getInspectionProviders(true),
        getWarrantyCompanies(true),
      ]);
      setBanks(b);
      setInsurers(i);
      setInspectors(p);
      setWarranties(w);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تحميل الشركاء');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function resetBank() {
    setBankForm({
      id: '',
      nameAr: '',
      logoUrl: '',
      website: '',
      productAr: 'مرابحة إسلامية',
      formalNameAr: '',
      rateFromLabelAr: '',
      details: '',
      profitRatePct: '4.9',
      minDownPaymentPct: '20',
      isActive: false,
    });
  }

  function resetIns() {
    setInsForm({
      id: '',
      nameAr: '',
      logoUrl: '',
      website: '',
      description: '',
      detailsThirdParty: '',
      detailsComprehensive: '',
      isActive: false,
    });
  }

  function resetInsp() {
    setInspForm({
      id: '',
      nameAr: '',
      logoUrl: '',
      website: '',
      description: '',
      details: '',
      isActive: false,
    });
  }

  function resetWar() {
    setWarForm({
      id: '',
      nameAr: '',
      logoUrl: '',
      website: '',
      description: '',
      details: '',
      isActive: false,
    });
  }

  async function togglePartnerActive(
    kind: PartnerTab,
    id: string,
    currentlyActive: boolean,
  ) {
    const next = !currentlyActive;
    setError('');
    setTogglingId(id);
    try {
      if (kind === 'banks') {
        await updateFinancingBank(id, { isActive: next });
        setBanks((list) =>
          list.map((x) => (x.id === id ? { ...x, isActive: next } : x)),
        );
      } else if (kind === 'insurance') {
        await updateInsuranceCompany(id, { isActive: next });
        setInsurers((list) =>
          list.map((x) => (x.id === id ? { ...x, isActive: next } : x)),
        );
      } else if (kind === 'inspection') {
        await updateInspectionProvider(id, { isActive: next });
        setInspectors((list) =>
          list.map((x) => (x.id === id ? { ...x, isActive: next } : x)),
        );
      } else {
        await updateWarrantyCompany(id, { isActive: next });
        setWarranties((list) =>
          list.map((x) => (x.id === id ? { ...x, isActive: next } : x)),
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل تغيير الظهور على الموقع');
    } finally {
      setTogglingId(null);
    }
  }

  async function handleLogo(kind: PartnerTab, file: File | null) {
    if (!file) return;
    try {
      const up =
        kind === 'banks'
          ? await uploadBankLogo(file)
          : kind === 'insurance'
            ? await uploadInsuranceLogo(file)
            : kind === 'inspection'
              ? await uploadInspectionLogo(file)
              : await uploadWarrantyLogo(file);
      if (kind === 'banks') setBankForm((f) => ({ ...f, logoUrl: up.url }));
      if (kind === 'insurance') setInsForm((f) => ({ ...f, logoUrl: up.url }));
      if (kind === 'inspection') setInspForm((f) => ({ ...f, logoUrl: up.url }));
      if (kind === 'warranty') setWarForm((f) => ({ ...f, logoUrl: up.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل رفع اللوقو');
    }
  }

  async function saveBank(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const pct = Number(bankForm.profitRatePct);
      const profitRate = Number.isFinite(pct) && pct > 0 ? pct / 100 : 0.049;
      const rateLabel =
        bankForm.rateFromLabelAr.trim() ||
        `ابتداءً من ${Number.isFinite(pct) ? pct : 4.9}%`;
      const body = {
        nameAr: bankForm.nameAr,
        logoUrl: bankForm.logoUrl || undefined,
        website: bankForm.website || undefined,
        productAr: bankForm.productAr || undefined,
        formalNameAr: bankForm.formalNameAr || bankForm.nameAr,
        rateFromLabelAr: rateLabel,
        details: bankForm.details || undefined,
        profitRate,
        minDownPaymentPct: Number(bankForm.minDownPaymentPct) || 20,
        isActive: bankForm.isActive,
        isHalal: true,
        adminFee: 0,
      };
      if (bankForm.id) await updateFinancingBank(bankForm.id, body);
      else await createFinancingBank(body);
      resetBank();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حفظ البنك');
    } finally {
      setSaving(false);
    }
  }

  async function saveIns(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = {
        nameAr: insForm.nameAr,
        logoUrl: insForm.logoUrl || undefined,
        website: insForm.website || undefined,
        description: insForm.description || undefined,
        detailsThirdParty: insForm.detailsThirdParty || undefined,
        detailsComprehensive: insForm.detailsComprehensive || undefined,
        isActive: insForm.isActive,
        isIslamic: true,
      };
      if (insForm.id) await updateInsuranceCompany(insForm.id, body);
      else await createInsuranceCompany(body);
      resetIns();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حفظ شركة التأمين');
    } finally {
      setSaving(false);
    }
  }

  async function saveInsp(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = {
        nameAr: inspForm.nameAr,
        logoUrl: inspForm.logoUrl || undefined,
        website: inspForm.website || undefined,
        description: inspForm.description || undefined,
        details: inspForm.details || undefined,
        isActive: inspForm.isActive,
      };
      if (inspForm.id) await updateInspectionProvider(inspForm.id, body);
      else await createInspectionProvider(body);
      resetInsp();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حفظ شركة الفحص');
    } finally {
      setSaving(false);
    }
  }

  async function saveWar(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = {
        nameAr: warForm.nameAr,
        logoUrl: warForm.logoUrl || undefined,
        website: warForm.website || undefined,
        description: warForm.description || undefined,
        details: warForm.details || undefined,
        isActive: warForm.isActive,
      };
      if (warForm.id) await updateWarrantyCompany(warForm.id, body);
      else await createWarrantyCompany(body);
      resetWar();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل حفظ شركة الكفالة');
    } finally {
      setSaving(false);
    }
  }

  const tabs: Array<{ key: Tab; label: string; icon: typeof Building2 }> = [
    { key: 'showrooms', label: 'المعارض', icon: Store },
    { key: 'makes', label: 'ماركات السيارات', icon: Car },
    { key: 'banks', label: 'البنوك المعتمدة', icon: Building2 },
    { key: 'insurance', label: 'شركات التأمين', icon: Shield },
    { key: 'inspection', label: 'شركات الفحص', icon: ClipboardCheck },
    { key: 'warranty', label: 'شركات الكفالة', icon: BadgeCheck },
  ];

  return (
    <AdminShell
      title="المعارض والشركاء المعتمدون"
      actions={
        <button
          type="button"
          onClick={() => {
            if (tab === 'showrooms' || tab === 'makes') setReloadToken((n) => n + 1);
            else void load();
          }}
          className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" />
          تحديث
        </button>
      }
    >
      <p className="mb-3 text-xs text-slate-500">
        الإدخال بالعربية فقط. استخدم مفتاح{' '}
        <span className="font-semibold text-slate-700">ظاهر / مخفي</span> على كل بطاقة لإظهار
        المعرض أو الشريك على الموقع أو إخفائه حتى يتم التعاقد.
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === t.key
                ? 'bg-primary text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {error && tab !== 'showrooms' && tab !== 'makes' && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {tab === 'showrooms' ? (
        <ShowroomsAdminPanel compact reloadToken={reloadToken} />
      ) : tab === 'makes' ? (
        <MakesAdminPanel reloadToken={reloadToken} />
      ) : loading ? (
        <p className="text-sm text-slate-500">جاري التحميل…</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          {/* القائمة */}
          <div className="space-y-3">
            {tab === 'banks' &&
              banks.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.logoUrl || '/brand/banks/jordan-islamic.svg'}
                    alt={b.nameAr}
                    className="h-12 w-28 rounded-md border bg-slate-50 object-contain"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900">{b.nameAr}</p>
                    <p className="text-xs text-slate-500">
                      {b.productAr || '—'} · نسبة{' '}
                      {b.profitRate != null
                        ? `${Math.round(Number(b.profitRate) * 1000) / 10}%`
                        : '—'}{' '}
                      · دفعة أولى {b.minDownPaymentPct}%
                    </p>
                    {b.details && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{b.details}</p>
                    )}
                  </div>
                  <VisibilityToggle
                    visible={b.isActive !== false}
                    busy={togglingId === b.id}
                    onToggle={() =>
                      void togglePartnerActive('banks', b.id, b.isActive !== false)
                    }
                  />
                  <button
                    type="button"
                    className="rounded-lg border px-3 py-1.5 text-xs font-semibold"
                    onClick={() =>
                      setBankForm({
                        id: b.id,
                        nameAr: b.nameAr,
                        logoUrl: b.logoUrl || '',
                        website: b.website || '',
                        productAr: b.productAr || '',
                        formalNameAr: b.formalNameAr || '',
                        rateFromLabelAr: b.rateFromLabelAr || '',
                        details: b.details || '',
                        profitRatePct: String(
                          b.profitRate != null
                            ? Math.round(Number(b.profitRate) * 1000) / 10
                            : 4.9,
                        ),
                        minDownPaymentPct: String(b.minDownPaymentPct ?? 20),
                        isActive: b.isActive !== false,
                      })
                    }
                  >
                    تعديل
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-red-200 p-2 text-red-600"
                    onClick={() => {
                      if (!window.confirm(`حذف البنك «${b.nameAr}» نهائياً؟`)) return;
                      void deleteFinancingBank(b.id)
                        .then(() => {
                          if (bankForm.id === b.id) resetBank();
                          return load();
                        })
                        .catch((err) =>
                          setError(err instanceof Error ? err.message : 'فشل حذف البنك'),
                        );
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}

            {tab === 'insurance' &&
              insurers.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.logoUrl}
                    alt={c.nameAr}
                    className="h-12 w-28 rounded-md border bg-slate-50 object-contain"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900">{c.nameAr}</p>
                    <p className="text-xs text-slate-500">إسلامي</p>
                    <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">
                      ضد الغير: {c.detailsThirdParty || '—'}
                    </p>
                    <p className="line-clamp-1 text-[11px] text-slate-500">
                      شامل: {c.detailsComprehensive || '—'}
                    </p>
                  </div>
                  <VisibilityToggle
                    visible={c.isActive !== false}
                    busy={togglingId === c.id}
                    onToggle={() =>
                      void togglePartnerActive(
                        'insurance',
                        c.id,
                        c.isActive !== false,
                      )
                    }
                  />
                  <button
                    type="button"
                    className="rounded-lg border px-3 py-1.5 text-xs font-semibold"
                    onClick={() =>
                      setInsForm({
                        id: c.id,
                        nameAr: c.nameAr,
                        logoUrl: c.logoUrl || '',
                        website: c.website || '',
                        description: c.description || '',
                        detailsThirdParty: c.detailsThirdParty || '',
                        detailsComprehensive: c.detailsComprehensive || '',
                        isActive: c.isActive !== false,
                      })
                    }
                  >
                    تعديل
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-red-200 p-2 text-red-600"
                    onClick={() => void deleteInsuranceCompany(c.id).then(load)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}

            {tab === 'inspection' &&
              inspectors.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.logoUrl}
                    alt={p.nameAr}
                    className="h-12 w-28 rounded-md border bg-slate-50 object-contain"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900">{p.nameAr}</p>
                    <p className="text-xs text-slate-500">{p.description || '—'}</p>
                    {p.details && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{p.details}</p>
                    )}
                  </div>
                  <VisibilityToggle
                    visible={p.isActive !== false}
                    busy={togglingId === p.id}
                    onToggle={() =>
                      void togglePartnerActive(
                        'inspection',
                        p.id,
                        p.isActive !== false,
                      )
                    }
                  />
                  <button
                    type="button"
                    className="rounded-lg border px-3 py-1.5 text-xs font-semibold"
                    onClick={() =>
                      setInspForm({
                        id: p.id,
                        nameAr: p.nameAr,
                        logoUrl: p.logoUrl || '',
                        website: p.website || '',
                        description: p.description || '',
                        details: p.details || '',
                        isActive: p.isActive !== false,
                      })
                    }
                  >
                    تعديل
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-red-200 p-2 text-red-600"
                    onClick={() => void deleteInspectionProvider(p.id).then(load)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}

            {tab === 'warranty' &&
              warranties.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={w.logoUrl}
                    alt={w.nameAr}
                    className="h-12 w-28 rounded-md border bg-slate-50 object-contain"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900">{w.nameAr}</p>
                    <p className="text-xs text-slate-500">
                      {w.description || '—'} · حرة فقط
                    </p>
                    {w.details && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{w.details}</p>
                    )}
                  </div>
                  <VisibilityToggle
                    visible={w.isActive !== false}
                    busy={togglingId === w.id}
                    onToggle={() =>
                      void togglePartnerActive(
                        'warranty',
                        w.id,
                        w.isActive !== false,
                      )
                    }
                  />
                  <button
                    type="button"
                    className="rounded-lg border px-3 py-1.5 text-xs font-semibold"
                    onClick={() =>
                      setWarForm({
                        id: w.id,
                        nameAr: w.nameAr,
                        logoUrl: w.logoUrl || '',
                        website: w.website || '',
                        description: w.description || '',
                        details: w.details || '',
                        isActive: w.isActive !== false,
                      })
                    }
                  >
                    تعديل
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-red-200 p-2 text-red-600"
                    onClick={() => void deleteWarrantyCompany(w.id).then(load)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
          </div>

          {/* النموذج */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {tab === 'banks' && (
              <form onSubmit={saveBank} className="space-y-3">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900">
                    {bankForm.id ? 'تعديل بنك' : 'إضافة بنك معتمد'}
                  </h3>
                  {bankForm.id && (
                    <button type="button" onClick={resetBank} className="text-xs text-slate-500">
                      جديد
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="الاسم *">
                    <input
                      required
                      className={inputCls}
                      value={bankForm.nameAr}
                      onChange={(e) => setBankForm({ ...bankForm, nameAr: e.target.value })}
                    />
                  </Field>
                  <Field label="المنتج">
                    <input
                      className={inputCls}
                      value={bankForm.productAr}
                      onChange={(e) => setBankForm({ ...bankForm, productAr: e.target.value })}
                    />
                  </Field>
                  <Field label="نسبة المرابحة السنوية %">
                    <input
                      className={inputCls}
                      inputMode="decimal"
                      placeholder="مثال: 4.9"
                      value={bankForm.profitRatePct}
                      onChange={(e) =>
                        setBankForm({ ...bankForm, profitRatePct: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="الحد الأدنى للدفعة الأولى %">
                    <input
                      className={inputCls}
                      value={bankForm.minDownPaymentPct}
                      onChange={(e) =>
                        setBankForm({ ...bankForm, minDownPaymentPct: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="تسمية النسبة">
                    <input
                      className={inputCls}
                      placeholder="ابتداءً من 4.9%"
                      value={bankForm.rateFromLabelAr}
                      onChange={(e) =>
                        setBankForm({ ...bankForm, rateFromLabelAr: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="الموقع">
                    <input
                      className={inputCls}
                      value={bankForm.website}
                      onChange={(e) => setBankForm({ ...bankForm, website: e.target.value })}
                    />
                  </Field>
                  <Field label="اللوقو" wide>
                    <div className="flex flex-wrap items-center gap-3">
                      {bankForm.logoUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={bankForm.logoUrl}
                          alt=""
                          className="h-12 w-28 rounded border object-contain"
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*,.svg"
                        onChange={(e) => void handleLogo('banks', e.target.files?.[0] || null)}
                      />
                    </div>
                  </Field>
                  <Field label="تفاصيل التمويل" wide>
                    <textarea
                      rows={4}
                      className={inputCls}
                      placeholder="شروط التمويل، المرابحة، المستندات المطلوبة…"
                      value={bankForm.details}
                      onChange={(e) => setBankForm({ ...bankForm, details: e.target.value })}
                    />
                  </Field>
                </div>
                <label className="inline-flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={bankForm.isActive}
                    onChange={(e) => setBankForm({ ...bankForm, isActive: e.target.checked })}
                  />
                  <span>
                    <span className="font-medium">ظاهر على الموقع</span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      فعّله بعد إتمام التعاقد فقط.
                    </span>
                  </span>
                </label>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {saving ? 'جاري الحفظ…' : bankForm.id ? 'حفظ التعديلات' : 'إضافة البنك'}
                </button>
              </form>
            )}

            {tab === 'insurance' && (
              <form onSubmit={saveIns} className="space-y-3">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900">
                    {insForm.id ? 'تعديل شركة تأمين' : 'إضافة شركة تأمين'}
                  </h3>
                  {insForm.id && (
                    <button type="button" onClick={resetIns} className="text-xs text-slate-500">
                      جديد
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="الاسم *">
                    <input
                      required
                      className={inputCls}
                      value={insForm.nameAr}
                      onChange={(e) => setInsForm({ ...insForm, nameAr: e.target.value })}
                    />
                  </Field>
                  <Field label="الموقع" wide>
                    <input
                      className={inputCls}
                      value={insForm.website}
                      onChange={(e) => setInsForm({ ...insForm, website: e.target.value })}
                    />
                  </Field>
                  <Field label="اللوقو" wide>
                    <div className="flex flex-wrap items-center gap-3">
                      {insForm.logoUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={insForm.logoUrl}
                          alt=""
                          className="h-12 w-28 rounded border object-contain"
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*,.svg"
                        onChange={(e) =>
                          void handleLogo('insurance', e.target.files?.[0] || null)
                        }
                      />
                    </div>
                  </Field>
                  <Field label="وصف مختصر" wide>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={insForm.description}
                      onChange={(e) => setInsForm({ ...insForm, description: e.target.value })}
                    />
                  </Field>
                  <Field label="تفاصيل تأمين ضد الغير" wide>
                    <textarea
                      rows={3}
                      className={inputCls}
                      placeholder="حدود التغطية، الاستثناءات، ملاحظات ضد الغير…"
                      value={insForm.detailsThirdParty}
                      onChange={(e) =>
                        setInsForm({ ...insForm, detailsThirdParty: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="تفاصيل التأمين الشامل" wide>
                    <textarea
                      rows={3}
                      className={inputCls}
                      placeholder="ما يشمله الشامل، التحمل، الإضافات…"
                      value={insForm.detailsComprehensive}
                      onChange={(e) =>
                        setInsForm({ ...insForm, detailsComprehensive: e.target.value })
                      }
                    />
                  </Field>
                </div>
                <label className="inline-flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={insForm.isActive}
                    onChange={(e) => setInsForm({ ...insForm, isActive: e.target.checked })}
                  />
                  <span>
                    <span className="font-medium">ظاهر على الموقع</span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      فعّله بعد إتمام التعاقد فقط.
                    </span>
                  </span>
                </label>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {saving ? 'جاري الحفظ…' : insForm.id ? 'حفظ التعديلات' : 'إضافة الشركة'}
                </button>
              </form>
            )}

            {tab === 'inspection' && (
              <form onSubmit={saveInsp} className="space-y-3">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900">
                    {inspForm.id ? 'تعديل شركة فحص' : 'إضافة شركة فحص'}
                  </h3>
                  {inspForm.id && (
                    <button type="button" onClick={resetInsp} className="text-xs text-slate-500">
                      جديد
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="الاسم *">
                    <input
                      required
                      className={inputCls}
                      value={inspForm.nameAr}
                      onChange={(e) => setInspForm({ ...inspForm, nameAr: e.target.value })}
                    />
                  </Field>
                  <Field label="الموقع" wide>
                    <input
                      className={inputCls}
                      value={inspForm.website}
                      onChange={(e) => setInspForm({ ...inspForm, website: e.target.value })}
                    />
                  </Field>
                  <Field label="اللوقو" wide>
                    <div className="flex flex-wrap items-center gap-3">
                      {inspForm.logoUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={inspForm.logoUrl}
                          alt=""
                          className="h-12 w-28 rounded border object-contain"
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*,.svg"
                        onChange={(e) =>
                          void handleLogo('inspection', e.target.files?.[0] || null)
                        }
                      />
                    </div>
                  </Field>
                  <Field label="وصف مختصر" wide>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={inspForm.description}
                      onChange={(e) => setInspForm({ ...inspForm, description: e.target.value })}
                    />
                  </Field>
                  <Field label="تفاصيل الفحص" wide>
                    <textarea
                      rows={4}
                      className={inputCls}
                      placeholder="ما يشمله الفحص، مدة التقرير، طريقة الحجز…"
                      value={inspForm.details}
                      onChange={(e) => setInspForm({ ...inspForm, details: e.target.value })}
                    />
                  </Field>
                </div>
                <label className="inline-flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={inspForm.isActive}
                    onChange={(e) => setInspForm({ ...inspForm, isActive: e.target.checked })}
                  />
                  <span>
                    <span className="font-medium">ظاهر على الموقع</span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      فعّله بعد إتمام التعاقد فقط.
                    </span>
                  </span>
                </label>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {saving ? 'جاري الحفظ…' : inspForm.id ? 'حفظ التعديلات' : 'إضافة شركة الفحص'}
                </button>
              </form>
            )}

            {tab === 'warranty' && (
              <form onSubmit={saveWar} className="space-y-3">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900">
                    {warForm.id ? 'تعديل شركة كفالة' : 'إضافة شركة كفالة'}
                  </h3>
                  {warForm.id && (
                    <button type="button" onClick={resetWar} className="text-xs text-slate-500">
                      جديد
                    </button>
                  )}
                </div>
                <p className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-xs text-orange-800">
                  تظهر شركات الكفالة على الموقع للسيارات الحرة فقط (مثل أوتو هب).
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="الاسم *">
                    <input
                      required
                      className={inputCls}
                      value={warForm.nameAr}
                      onChange={(e) => setWarForm({ ...warForm, nameAr: e.target.value })}
                    />
                  </Field>
                  <Field label="الموقع" wide>
                    <input
                      className={inputCls}
                      value={warForm.website}
                      onChange={(e) => setWarForm({ ...warForm, website: e.target.value })}
                    />
                  </Field>
                  <Field label="اللوقو" wide>
                    <div className="flex flex-wrap items-center gap-3">
                      {warForm.logoUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={warForm.logoUrl}
                          alt=""
                          className="h-12 w-28 rounded border object-contain"
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*,.svg"
                        onChange={(e) => void handleLogo('warranty', e.target.files?.[0] || null)}
                      />
                    </div>
                  </Field>
                  <Field label="وصف مختصر" wide>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={warForm.description}
                      onChange={(e) => setWarForm({ ...warForm, description: e.target.value })}
                    />
                  </Field>
                  <Field label="تفاصيل الكفالة" wide>
                    <textarea
                      rows={4}
                      className={inputCls}
                      placeholder="مدة الكفالة، التغطية، الشروط، طريقة المطالبة…"
                      value={warForm.details}
                      onChange={(e) => setWarForm({ ...warForm, details: e.target.value })}
                    />
                  </Field>
                </div>
                <label className="inline-flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={warForm.isActive}
                    onChange={(e) => setWarForm({ ...warForm, isActive: e.target.checked })}
                  />
                  <span>
                    <span className="font-medium">ظاهر على الموقع</span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      فعّله بعد إتمام التعاقد فقط.
                    </span>
                  </span>
                </label>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {saving ? 'جاري الحفظ…' : warForm.id ? 'حفظ التعديلات' : 'إضافة شركة الكفالة'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
