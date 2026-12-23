'use client';

import { useState } from 'react';
import { Copy, Share2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { GARAGE_CODE, GARAGE_MAX } from '@/lib/garage-share';
import { useSavedCars } from '@/lib/shortlist';

export function GarageShare({ en }: { en: boolean }) {
  const saved = useSavedCars();
  const ids = Object.keys(saved);
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [link, setLink] = useState<{ selection: string; url: string } | null>(null);
  const chosen = selected.filter(id => saved[id]);
  const title = en ? 'My garage at Qazan Motors' : 'كراجي في قازان موتورز';
  const selection = chosen.join(',');
  const url = link?.selection === selection ? link.url : '';

  async function createLink() {
    if (pending || !chosen.length) return;
    setPending(true);
    setMessage('');
    try {
      const { code } = await apiFetch<{ code: string }>('/garages', {
        method: 'POST', body: JSON.stringify({ ids: chosen }),
      });
      if (!GARAGE_CODE.test(code)) throw new Error('Invalid link');
      const path = (en ? '/en/g/' : '/g/') + code;
      setLink({ selection, url: new URL(path, window.location.origin).href });
    } catch (error) {
      setMessage(error instanceof Error && error.message === 'API error: 400'
        ? (en ? 'Remove unavailable cars and try again.' : 'أزل السيارات غير المتاحة وحاول مجددًا.')
        : (en ? 'Could not create the link. Try again.' : 'تعذّر إنشاء الرابط. حاول مجددًا.'));
    } finally {
      setPending(false);
    }
  }

  async function share(copy: boolean) {
    try {
      if (!copy && navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setMessage(en ? 'Link copied' : 'تم نسخ الرابط');
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setMessage(en ? 'Select the link below to copy it.' : 'حدّد الرابط أدناه لنسخه.');
    }
  }

  if (!ids.length) return null;
  return (
    <section className="mb-6">
      <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-black"
        aria-expanded={open} onClick={() => { setOpen(!open); setMessage(''); setSelected(ids.slice(0, GARAGE_MAX)); }}>
        <Share2 size={17}/>{open ? (en?'Close':'إغلاق') : (en?'Share your garage':'شارك كراجك')}
      </button>
      {open && <div className="mt-3 space-y-4 rounded-2xl border border-accent/30 bg-surface p-4">
        <p className="text-sm">{en ? 'Choose up to 12 cars. Anyone with this link can see these listings only.' : 'اختر حتى 12 سيارة. أي شخص معه الرابط سيشاهد الإعلانات المحدّدة فقط.'}</p>
        <div className="grid max-h-48 gap-2 overflow-y-auto sm:grid-cols-2">
          {ids.map(id => <label key={id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-accent/20 p-2 text-sm">
            <input type="checkbox" className="size-5 accent-accent" checked={chosen.includes(id)} disabled={pending || (!chosen.includes(id) && chosen.length >= GARAGE_MAX)}
              onChange={e=>{ setSelected(e.target.checked?[...chosen,id]:chosen.filter(x=>x!==id)); setMessage(''); }}/>
            <bdi>{saved[id]?.title}</bdi>
          </label>)}
        </div>
        {!url && <button type="button" onClick={createLink} disabled={pending || !chosen.length}
          className="rounded-xl bg-accent px-5 py-3 text-sm font-bold text-black disabled:opacity-50">
          {pending ? (en ? 'Creating link…' : 'جارٍ إنشاء الرابط…') : (en ? 'Create short link' : 'إنشاء رابط مختصر')}
        </button>}
        {url && <>
          <input aria-label={en?'Garage link':'رابط الكراج'} dir="ltr" readOnly value={url} onFocus={e=>e.target.select()} className="w-full rounded-lg border border-accent/30 bg-surface p-2 text-sm"/>
          <div className="flex flex-wrap items-center gap-3 text-sm text-accent">
            <button onClick={()=>share(true)} className="inline-flex items-center gap-2 rounded-full border border-accent/40 px-4 py-2"><Copy size={15}/>{en?'Copy link':'نسخ الرابط'}</button>
            {typeof navigator.share === 'function' && <button onClick={()=>share(false)} className="inline-flex items-center gap-2 rounded-full border border-accent/40 px-4 py-2"><Share2 size={15}/>{en?'Share':'مشاركة'}</button>}
          </div>
        </>}
        <span role="status" className="block text-sm text-accent empty:hidden">{message}</span>
      </div>}
    </section>
  );
}
