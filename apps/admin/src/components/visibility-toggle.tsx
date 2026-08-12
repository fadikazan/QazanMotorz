'use client';

/** مفتاح إظهار / إخفاء على الموقع */
export function VisibilityToggle({
  visible,
  onToggle,
  disabled,
  busy,
}: {
  visible: boolean;
  onToggle: () => void;
  disabled?: boolean;
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={visible}
      disabled={disabled || busy}
      onClick={onToggle}
      className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
        visible
          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
          : 'border-slate-300 bg-slate-100 text-slate-600'
      }`}
      title={visible ? 'اضغط للإخفاء عن الموقع' : 'اضغط للإظهار على الموقع'}
    >
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition ${
          visible ? 'bg-emerald-500' : 'bg-slate-400'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
            visible ? 'start-4' : 'start-0.5'
          }`}
        />
      </span>
      <span className="min-w-[3.5rem] text-start">
        {busy ? '…' : visible ? 'ظاهر' : 'مخفي'}
      </span>
    </button>
  );
}
