import { Suspense } from 'react';
import FinancingCalculator from './calculator';

export default function FinancingPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">...</div>}>
      <FinancingCalculator />
    </Suspense>
  );
}
