'use client';

import { useEffect } from 'react';

const RELOAD_KEY = 'qazan-chunk-reload';

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < 30_000) return;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    window.location.reload();
  }, [error]);

  return (
    <html lang="ar" dir="rtl">
      <body style={{ margin: 0, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#03101c', color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ textAlign: 'center', padding: 24 }}>
          <p style={{ fontWeight: 700, marginBottom: 16 }}>حدث خطأ أثناء تحميل الصفحة</p>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem(RELOAD_KEY);
              window.location.reload();
            }}
            style={{ border: '1px solid #3de7ff', background: 'rgba(61,231,255,.15)', color: '#3de7ff', borderRadius: 12, padding: '12px 24px', fontWeight: 700 }}
          >
            إعادة المحاولة
          </button>
        </div>
      </body>
    </html>
  );
}
