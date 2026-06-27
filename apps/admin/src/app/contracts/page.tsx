'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/sidebar';
import {
  getContracts,
  requestContractOtp,
  signContract,
  createInstallmentPlan,
  archiveContract,
} from '@/lib/api';

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Array<Record<string, unknown>>>([]);
  const [otp, setOtp] = useState('');
  const [signId, setSignId] = useState<string | null>(null);

  function reload() {
    getContracts().then((r) => setContracts(r.data as Array<Record<string, unknown>>)).catch(() => {});
  }

  useEffect(() => { reload(); }, []);

  return (
    <AdminShell>
      <h1 className="mb-6 text-2xl font-bold">العقود</h1>
      <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="p-3 text-right">رقم العقد</th>
              <th className="p-3 text-right">النوع</th>
              <th className="p-3 text-right">العميل</th>
              <th className="p-3 text-right">الحالة</th>
              <th className="p-3 text-right">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {contracts.map((c) => (
              <tr key={c.id as string} className="border-b">
                <td className="p-3">{c.contractNumber as string}</td>
                <td className="p-3">{c.type as string}</td>
                <td className="p-3">{(c.customer as { fullName?: string })?.fullName ?? '—'}</td>
                <td className="p-3">{c.status as string}</td>
                <td className="p-3 space-x-2 space-x-reverse">
                  {c.status === 'draft' && (
                    <>
                      <button
                        type="button"
                        onClick={() => requestContractOtp(c.id as string).then(() => setSignId(c.id as string))}
                        className="text-primary hover:underline"
                      >
                        OTP
                      </button>
                      <button
                        type="button"
                        onClick={() => createInstallmentPlan(c.id as string, 48).then(reload)}
                        className="text-primary hover:underline"
                      >
                        أقساط
                      </button>
                    </>
                  )}
                  {c.status === 'signed' && (
                    <button type="button" onClick={() => archiveContract(c.id as string).then(reload)} className="text-slate-500 hover:underline">
                      أرشفة
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!contracts.length && <p className="p-6 text-center text-slate-500">لا توجد عقود</p>}
      </div>

      {signId && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            signContract(signId, otp).then(() => { setSignId(null); setOtp(''); reload(); });
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
        >
          <div className="w-full max-w-sm rounded-xl bg-white p-6">
            <h3 className="mb-4 font-bold">توقيع العقد (OTP)</h3>
            <input value={otp} onChange={(e) => setOtp(e.target.value)} className="mb-4 w-full rounded border px-3 py-2" placeholder="123456" />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 rounded bg-primary py-2 text-white">توقيع</button>
              <button type="button" onClick={() => setSignId(null)} className="flex-1 rounded border py-2">إلغاء</button>
            </div>
          </div>
        </form>
      )}
    </AdminShell>
  );
}
