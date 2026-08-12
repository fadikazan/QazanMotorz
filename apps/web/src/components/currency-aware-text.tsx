'use client';

import { useMemo } from 'react';
import { useCurrency } from '@/components/currency-provider';

type Props = {
  text: string;
  /** عملة المبالغ المذكورة في النص (عادة JOD) */
  baseCurrency?: string;
  className?: string;
  as?: 'p' | 'span' | 'div';
};

/**
 * يعرض نصاً ويحوّل أي مبالغ ظاهرة (دينار / JOD) إلى عملة العرض الحالية.
 */
export function CurrencyAwareText({
  text,
  baseCurrency = 'JOD',
  className,
  as: Tag = 'p',
}: Props) {
  const { format, currency } = useCurrency();

  const rendered = useMemo(() => {
    return text.replace(
      /(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*(?:دينار(?:\s*أردني)?|د\.?\s*أ\.?|JOD|USD|\$)/gi,
      (_full, num: string) => {
        const amount = Number(String(num).replace(/,/g, ''));
        if (!Number.isFinite(amount)) return _full;
        return format(amount, baseCurrency);
      },
    );
  }, [text, format, currency, baseCurrency]);

  return <Tag className={className}>{rendered}</Tag>;
}
