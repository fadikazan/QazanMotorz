'use client';

import { useEffect } from 'react';

const RELOAD_KEY = 'qazan-chunk-reload';

function isStaleBuildError(error: Error) {
  return /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
    `${error.name} ${error.message}`,
  );
}

export default function LocaleError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (!isStaleBuildError(error)) return;
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < 30_000) return;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    window.location.reload();
  }, [error]);

  const isEn = typeof document !== 'undefined' && document.documentElement.lang === 'en';

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-lg font-bold text-foreground">
        {isEn ? 'Something went wrong loading this page.' : 'حدث خطأ أثناء تحميل الصفحة.'}
      </p>
      <button
        type="button"
        onClick={() => {
          sessionStorage.removeItem(RELOAD_KEY);
          reset();
          window.location.reload();
        }}
        className="rounded-xl border border-accent bg-accent/15 px-6 py-3 text-sm font-bold text-accent"
      >
        {isEn ? 'Try again' : 'إعادة المحاولة'}
      </button>
    </div>
  );
}
