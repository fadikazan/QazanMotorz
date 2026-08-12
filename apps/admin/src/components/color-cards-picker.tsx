'use client';

import { Check } from 'lucide-react';
import {
  CAR_COLOR_OPTIONS,
  resolveColorHex,
  type CarColorOption,
} from '@/lib/car-colors';
import { CarSideSilhouette } from '@/components/car-color-silhouette';

type Props = {
  value: string[];
  onChange: (next: string[]) => void;
  label?: string;
  hint?: string;
};

function ColorCard({
  name,
  hex,
  selected,
  onToggle,
  idPrefix,
}: {
  name: string;
  hex: string;
  selected: boolean;
  onToggle: () => void;
  idPrefix: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`group relative w-[132px] overflow-hidden rounded-2xl border text-start transition duration-300 ${
        selected
          ? 'border-primary/80 shadow-[0_8px_28px_rgba(14,165,233,0.22)] ring-2 ring-primary/40'
          : 'border-slate-200/90 shadow-sm hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md'
      }`}
      title={name}
    >
      <span className="relative flex h-[72px] items-end justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,_#f8fafc_0%,_#e2e8f0_70%)] px-1.5 pb-1">
        <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,transparent_40%,rgba(255,255,255,0.55)_50%,transparent_60%)] opacity-40" />
        <CarSideSilhouette hex={hex} idPrefix={idPrefix} className="relative z-[1] h-14 w-full" />
      </span>
      {selected && (
        <span className="absolute end-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white shadow-md">
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </span>
      )}
      <span className="block bg-white px-2 py-2 text-center text-[12px] font-bold tracking-wide text-slate-800">
        {name}
      </span>
    </button>
  );
}

export function ColorCardsPicker({
  value,
  onChange,
  label = 'الألوان الرئيسية المتوفرة',
  hint = 'اختر لوناً أو أكثر، ثم حدّد لكل لون هيكله وداخله وصورهما',
}: Props) {
  const selected = new Set(value);

  function toggle(name: string) {
    if (selected.has(name)) {
      onChange(value.filter((v) => v !== name));
      return;
    }
    onChange([...value, name]);
  }

  const knownAr = new Set(CAR_COLOR_OPTIONS.map((c) => c.nameAr));
  const custom = value.filter((v) => v && !knownAr.has(v));

  return (
    <div className="sm:col-span-2">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-800">{label}</p>
          <p className="text-xs text-slate-500">{hint}</p>
        </div>
        {value.length > 0 && (
          <p className="text-xs font-medium text-primary">{value.length} لون مختار</p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {CAR_COLOR_OPTIONS.map((c: CarColorOption) => (
          <ColorCard
            key={c.id}
            name={c.nameAr}
            hex={c.hex}
            idPrefix={`pick-${c.id}`}
            selected={selected.has(c.nameAr)}
            onToggle={() => toggle(c.nameAr)}
          />
        ))}
        {custom.map((name) => (
          <ColorCard
            key={name}
            name={name}
            hex={resolveColorHex(name)}
            idPrefix={`pick-custom-${name}`}
            selected
            onToggle={() => toggle(name)}
          />
        ))}
      </div>
    </div>
  );
}
