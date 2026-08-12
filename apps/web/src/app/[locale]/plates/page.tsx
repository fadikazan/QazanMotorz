import { Suspense } from 'react';
import { PlatesCatalog } from '@/components/plates-catalog';

export default function PlatesPage() {
  return (
    <div className="bg-surface pb-20 pt-10">
      <div className="mx-auto max-w-7xl px-4">
        <Suspense fallback={<div className="py-20 text-center text-foreground/50">…</div>}>
          <PlatesCatalog />
        </Suspense>
      </div>
    </div>
  );
}
