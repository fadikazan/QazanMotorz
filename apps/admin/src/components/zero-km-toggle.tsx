'use client';

/** بدون هذا التأكيد يظهر الممشى 0 في الموقع كـ«غير محدد» */
export function ZeroKmToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="mt-2 flex items-start gap-2 text-xs text-slate-600">
      <input
        type="checkbox"
        className="mt-0.5"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        عداد زيرو مؤكد — يظهر «0 كم».
        <span className="block text-slate-400">بدونه يظهر الممشى «غير محدد».</span>
      </span>
    </label>
  );
}
