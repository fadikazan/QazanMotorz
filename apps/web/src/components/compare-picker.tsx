'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Grip, Plus, Search, X } from 'lucide-react';
import { getCars } from '@/lib/api';
import { COMPARE_MAX, placeInComparison, toggleCompare, useCompareIds } from '@/lib/shortlist';
import { ShowroomImage } from './showroom-image';
import { Link } from '@/i18n/navigation';

type Choice = { id: string; title: string; cover: string | null };
type Drag = { car: Choice; x: number; y: number; over: number };
function slotAt(x: number, y: number) {
  const slot = document.elementFromPoint(x,y)?.closest<HTMLElement>('[data-compare-slot]');
  return slot ? Number(slot.dataset.compareSlot) : -1;
}

export function ComparePicker({ en, selected, highlights }: {
  en: boolean;
  selected: Record<string, Choice | null>;
  highlights: Record<string, string[]>;
}) {
  const ids = useCompareIds();
  const [secondFirst, setSecondFirst] = useState(false);
  const [loading, setLoading] = useState(true);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [drag, setDrag] = useState<Drag | null>(null);
  const origin = useRef<{x:number;y:number} | null>(null);
  const moved = useRef(false);
  const search = useRef<HTMLInputElement>(null);
  const [replace, setReplace] = useState<number | null>(null);
  useEffect(() => {
    let valid = true;
    getCars({limit:'100', status:'all'}).then(r=>{
      if (valid) setChoices(r.data.filter(c=>c.status!=='sold'));
    }).catch(()=>{ if(valid) setFailed(true); }).finally(()=>{ if(valid) setLoading(false); });
    return ()=>{ valid=false; };
  }, []);
  const matches = choices.filter(c=>c.title.toLowerCase().includes(query.trim().toLowerCase()));
  const secondOnly = secondFirst && ids.length===1;
  const slots = secondOnly ? [undefined, ids[0]] : ids;
  const count = Math.min(COMPARE_MAX, Math.max(2, ids.length));
  function place(id: string, i: number) {
    setSecondFirst(i === 1 && (!ids.length || secondOnly || (ids.length === 1 && ids[0] === id)));
    placeInComparison(id, i, secondOnly);
    setReplace(null);
  }
  return <section className="mb-7">
    <label className="mb-3 flex items-center gap-2 rounded-xl border border-accent/30 px-3">
      <Search className="shrink-0 text-accent" size={17}/>
      <input ref={search} type="search" value={query} onChange={e=>setQuery(e.target.value)}
        className="min-w-0 flex-1 bg-transparent py-3 text-sm" placeholder={en?'Search by car or year':'ابحث باسم السيارة أو السنة'}
        aria-label={en?'Search cars':'البحث عن سيارة'}/>
    </label>
    <div className="flex gap-3 overflow-x-auto pb-3">
      {matches.map(c=><button key={c.id} type="button" data-choice={c.id}
        aria-label={c.title} aria-pressed={ids.includes(c.id)}
        className="w-32 shrink-0 cursor-grab touch-pan-x select-none overflow-hidden rounded-xl border border-accent/25 text-start hover:border-accent aria-pressed:border-accent sm:w-40"
        onPointerDown={e=>{
          if(!e.isPrimary || e.button!==0) return;
          moved.current=false;
          origin.current={x:e.clientX,y:e.clientY};
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={e=>{
          if(!origin.current || !e.isPrimary) return;
          const {clientX:x,clientY:y}=e;
          if(!moved.current && Math.hypot(x-origin.current.x,y-origin.current.y)<7) return;
          moved.current=true;
          setDrag({car:c,x,y,over:slotAt(x,y)});
        }}
        onPointerCancel={()=>{origin.current=null;setDrag(null);}}
        onPointerUp={e=>{
          if(!origin.current || !e.isPrimary) return;
          const slot=slotAt(e.clientX,e.clientY);
          if(moved.current && slot>=0) place(c.id,slot);
          origin.current=null;
          setDrag(null);
        }}
        onClick={e=>{
          if(e.detail && moved.current) return;
          if(replace!=null) place(c.id,replace);
          else if(ids.includes(c.id)) { setSecondFirst(false); toggleCompare(c.id); }
          else if(ids.length<COMPARE_MAX) place(c.id,secondOnly ? 0 : ids.length);
        }}>
        <span className="pointer-events-none relative block aspect-[16/9] bg-accent/5">
          {c.cover && <ShowroomImage sizes="160px" src={c.cover} alt="" className="object-cover"/>}
          <span className="absolute end-1 top-1 rounded-full bg-[#071420]/80 p-1 text-white">{ids.includes(c.id)?<Check size={15}/>:<Grip size={15}/>}</span>
        </span>
        <bdi className="line-clamp-2 min-h-12 px-2 py-1 text-xs font-semibold">{c.title}</bdi>
      </button>)}
      {!matches.length && <p className="p-3 text-sm">{loading ? (en?'Loading cars…':'جارٍ تحميل السيارات…') : failed ? (en?'Unable to load cars':'تعذّر تحميل السيارات') : !choices.length ? (en?'No cars to show':'لا توجد سيارات للعرض') : (en?'No matches':'لا توجد نتائج')}</p>}
    </div>
    <p role="status" className="my-3 text-sm text-foreground/75">{replace!=null
      ? (en?'Select a car above to replace this one.':'اختر سيارة من الأعلى لاستبدال السيارة المحددة.')
      : ids.length===COMPARE_MAX ? (en?'Select a slot to replace a car.':'اختر خانة لاستبدال سيارة.')
      : (en?'Drag a car into a slot or tap to add it.':'اسحب السيارة إلى إحدى الخانات أو اضغط عليها لإضافتها.')}</p>
    <div className="grid gap-2 sm:gap-4" style={{gridTemplateColumns:`repeat(${count}, minmax(0,1fr))`}}>
      {Array.from({length:count},(_,i)=>{
        const id=slots[i];
        const item=id ? selected[id] ?? choices.find(c=>c.id===id) : undefined;
        return <div key={i} data-compare-slot={i} className={`relative min-w-0 overflow-hidden rounded-2xl border ${drag?.over===i||replace===i?'border-accent bg-accent/15':id?'border-accent/30':'border-dashed border-accent/55'}`}>
          {id && <button type="button" className="absolute end-1 top-1 z-10 rounded-full bg-[#071420]/85 p-2 text-white"
            aria-label={en?'Remove':'إزالة'} onClick={()=>{toggleCompare(id); setReplace(null); setSecondFirst(false);}}><X size={15}/></button>}
          <button type="button" className="block w-full" aria-label={id?(en?'Replace car':'استبدل السيارة'):(en?'Add car':'أضف سيارة')}
            onClick={()=>{setReplace(replace===i?null:i); if(replace!==i)search.current?.focus({preventScroll:true});}}>
            <span className="relative grid aspect-[3/2] min-h-24 place-items-center bg-accent/5 text-accent">
              {item?.cover ? <ShowroomImage src={item.cover} alt={item.title} sizes="(max-width:640px) 48vw, 490px" className="object-cover"/> :
                <span className="flex flex-col items-center gap-2 text-xs"><Plus/>{en?'Add car':'أضف سيارة'}</span>}
            </span>
          </button>
          {item && <div className="space-y-2 p-2 sm:p-4">
            <Link href={`/inventory/${item.id}`} className="block text-xs font-bold hover:text-accent sm:text-lg"><bdi>{item.title}</bdi></Link>
            <div className="flex flex-wrap gap-1">{highlights[item.id]?.map(label=>
              <span key={label} className="inline-flex items-center gap-1 rounded-lg bg-accent/10 px-2 py-1 text-[11px] font-bold text-accent sm:text-sm"><Check size={13}/>{label}</span>)}</div>
          </div>}
          {id && selected[id]===null && <p className="p-2 text-xs">{en?'Listing unavailable':'الإعلان غير متاح'}</p>}
        </div>;
      })}
    </div>
    {drag && createPortal(<div className="pointer-events-none fixed z-[200] w-32 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border-2 border-cyan-300 bg-[#071420] text-xs text-white shadow-xl" dir="ltr"
      style={{left:drag.x,top:drag.y}}>{drag.car.cover && <div className="relative aspect-video"><ShowroomImage src={drag.car.cover} alt="" sizes="128px"/></div>}<p className="p-2">{drag.car.title}</p></div>,document.body)}
  </section>;
}
