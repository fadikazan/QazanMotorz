'use client';

import { useLocale } from 'next-intl';
import { useCurrency } from '@/components/currency-provider';

type Props = {
  amount: number;
  /** عملة المبلغ المخزّن — افتراضي JOD */
  baseCurrency?: string;
  className?: string;
  /** للفروقات والتقديرات فقط؛ غير ذلك لا يُعرض سعر صفر أبداً */
  allowZero?: boolean;
};

/** عرض سعر يتبع عملة العرض المختارة (دينار / دولار) */
export function Money({ amount, baseCurrency = 'JOD', className, allowZero = false }: Props) {
  const { format } = useCurrency();
  const isEn = useLocale() === 'en';
  if (!allowZero && !(amount > 0)) {
    return <span className={className}>{isEn ? 'On request' : 'عند الاستفسار'}</span>;
  }
  return <span className={className}>{format(amount, baseCurrency)}</span>;
}
