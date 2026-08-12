'use client';

import { Sparkles } from 'lucide-react';
import { listToLines, specsToLines } from '@/lib/car-form-helpers';
import type { CarAiSuggestion } from '@/lib/api';

/** حقول النموذج المشتركة بين إضافة/تعديل السيارة التي تملؤها مساعدة AI */
export type AiFillableCarForm = {
  trimName: string;
  fuelType: string;
  transmission: string;
  bodyType: string;
  engine: string;
  wheelSize: string;
  warranty: string;
  seats: number;
  badge: string;
  headline: string;
  summary: string;
  highlightsText: string;
  specsText: string;
  publicNotes: string;
};

export function suggestionToFormPatch(s: CarAiSuggestion): Partial<AiFillableCarForm> {
  // عند عدم وجود OEM: لا نفرض قيماً فارغة تمسح إدخال المستخدم الفني
  if (s.source === 'none') {
    return {
      ...(s.badge ? { badge: s.badge } : {}),
      ...(s.headline ? { headline: s.headline } : {}),
      ...(s.summary ? { summary: s.summary } : {}),
      ...(s.highlights?.length ? { highlightsText: listToLines(s.highlights) } : {}),
      ...(s.publicNotes ? { publicNotes: s.publicNotes } : {}),
      ...(s.specs?.length ? { specsText: specsToLines(s.specs) } : {}),
    };
  }
  return {
    ...(s.trimName ? { trimName: s.trimName } : {}),
    ...(s.fuelType ? { fuelType: s.fuelType } : {}),
    ...(s.transmission ? { transmission: s.transmission } : {}),
    ...(s.bodyType ? { bodyType: s.bodyType } : {}),
    ...(s.engine ? { engine: s.engine } : {}),
    ...(s.wheelSize ? { wheelSize: s.wheelSize } : {}),
    ...(s.warranty ? { warranty: s.warranty } : {}),
    ...(s.seats ? { seats: s.seats } : {}),
    ...(s.badge ? { badge: s.badge } : {}),
    ...(s.headline ? { headline: s.headline } : {}),
    ...(s.summary ? { summary: s.summary } : {}),
    ...(s.highlights?.length ? { highlightsText: listToLines(s.highlights) } : {}),
    ...(s.specs?.length ? { specsText: specsToLines(s.specs) } : {}),
    ...(s.publicNotes ? { publicNotes: s.publicNotes } : {}),
  };
}

export function AiAssistButton({
  loading,
  disabled,
  onClick,
  sourceHint,
}: {
  loading: boolean;
  disabled?: boolean;
  onClick: () => void;
  sourceHint?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={disabled || loading}
        onClick={onClick}
        className="inline-flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-800 hover:bg-violet-100 disabled:opacity-60"
      >
        <Sparkles className={`h-4 w-4 ${loading ? 'animate-pulse' : ''}`} />
        {loading ? 'جاري اقتراح المحتوى…' : 'مساعدة AI — تعبئة تلقائية'}
      </button>
      {sourceHint && <span className="text-xs text-slate-500">{sourceHint}</span>}
    </div>
  );
}
