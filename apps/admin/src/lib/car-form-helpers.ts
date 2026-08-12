/** أدوات مساعدة لنموذج سيارة الأدمن — تحويل نص ↔ قوائم للمعرض */

export function linesToList(text: string): string[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}

export function listToLines(list?: string[] | null): string {
  return (list ?? []).join('\n');
}

export type SpecRow = { label: string; value: string; labelEn?: string; valueEn?: string };

/** صيغة السطر: label|value أو label|value|labelEn|valueEn */
export function linesToSpecs(text: string): SpecRow[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      const [label = '', value = '', labelEn, valueEn] = parts;
      return {
        label,
        value,
        ...(labelEn ? { labelEn } : {}),
        ...(valueEn ? { valueEn } : {}),
      };
    })
    .filter((s) => s.label && s.value);
}

export function specsToLines(specs?: SpecRow[] | null): string {
  return (specs ?? [])
    .map((s) =>
      s.labelEn || s.valueEn
        ? `${s.label}|${s.value}|${s.labelEn ?? ''}|${s.valueEn ?? ''}`
        : `${s.label}|${s.value}`,
    )
    .join('\n');
}
