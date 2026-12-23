import { Suspense } from 'react';
import { PlatesCatalog } from '@/components/plates-catalog';

export default function PlatesPage() {
  return (
    <div className="under-header bg-surface">
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-10">
        <Suspense fallback={<div className="py-20 text-center text-foreground/50">…</div>}>
          <PlatesCatalog />
        </Suspense>
      </div>
    </div>
  );
}
