'use client';

import type { BranchOption, ShowroomService } from '@/lib/api';

const OPTIONS: Array<{ key: ShowroomService; title: string; hint: string }> = [
  {
    key: 'free',
    title: 'إعلان مجاني',
    hint: 'يظهر رقم المعرض، والزائر يتواصل معه مباشرة. بلا عمولة.',
  },
  {
    key: 'pro',
    title: 'خدمة PRO',
    hint: 'يظهر رقم قازان، وفريقنا يتابع الزائر. رقم المعرض مخفي.',
  },
];

/** يظهر فقط حين تكون السيارة لدى معرض شريك */
export function ShowroomServiceField({
  branch,
  value,
  onChange,
}: {
  branch?: BranchOption;
  value: ShowroomService | '';
  onChange: (next: ShowroomService) => void;
}) {
  if (!branch?.isPartner) return null;
  return (
    <fieldset className="rounded-xl border border-orange-200 bg-orange-50/40 p-4 sm:col-span-2">
      <legend className="px-1 text-sm font-bold text-slate-800">خدمة السيارة لدى {branch.name}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {OPTIONS.map((o) => (
          <label
            key={o.key}
            className={`flex cursor-pointer items-start gap-2 rounded-xl border bg-white p-3 text-sm ${
              value === o.key ? 'border-primary ring-2 ring-primary/30' : 'border-slate-200'
            }`}
          >
            <input
              type="radio"
              name="showroomService"
              required
              className="mt-1"
              checked={value === o.key}
              onChange={() => onChange(o.key)}
            />
            <span>
              <span className="font-semibold text-slate-900">{o.title}</span>
              <span className="mt-0.5 block text-xs text-slate-500">{o.hint}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
