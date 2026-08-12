'use client';

import { useCurrency } from '@/components/currency-provider';

type Props = {
  amount: number;
  /** عملة المبلغ المخزّن — افتراضي JOD */
  baseCurrency?: string;
  className?: string;
};

/** عرض سعر يتبع عملة العرض المختارة (دينار / دولار) */
export function Money({ amount, baseCurrency = 'JOD', className }: Props) {
  const { format } = useCurrency();
  return <span className={className}>{format(amount, baseCurrency)}</span>;
}
