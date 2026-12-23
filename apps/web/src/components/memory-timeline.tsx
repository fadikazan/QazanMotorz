'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { ShowroomImage } from './showroom-image';

type Memory = { id: string; year: number; title: string; cover: string | null };

export function MemoryTimeline({ cars }: { cars: Memory[] }) {
  const en = useLocale() === 'en';
  const slides = cars.filter(c => c.cover).sort((a,b) => a.year - b.year);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const start = useRef<number | null>(null);
  const active = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const pos = Math.min(index, slides.length - 1);
  const car = slides[pos];
  const size = slides.length;
  function go(n: number) {
    setPlaying(false);
    setIndex((n + size) % size);
  }
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (pos + 1 === size) setPlaying(false);
      else setIndex(pos + 1);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [playing, pos, size]);
  useEffect(() => {
    const track = strip.current;
    const item = active.current;
    if (!track || !item) return;
    track.scrollLeft = item.offsetLeft - (track.clientWidth - item.offsetWidth) / 2;
  }, [pos]);
  if (!car?.cover) return null;
  const Back = en ? ChevronLeft : ChevronRight;
  const Forward = en ? ChevronRight : ChevronLeft;
  const name = car.title.replace(new RegExp('\\s*'+car.year+'$'), '').trim() || car.title;
  const action = 'grid size-10 place-items-center rounded-full border border-white/40 bg-[#071420]/80 hover:border-cyan-200';
  return (
    <section aria-label={en ? 'Model year timeline' : 'خط زمني حسب سنة الموديل'} className="mb-7 overflow-hidden rounded-3xl bg-[#071420] text-white">
      <div className="grid sm:grid-cols-[1.15fr_1fr]">
        <div className="relative aspect-[3/2] min-w-0 touch-pan-y overflow-hidden sm:aspect-auto sm:min-h-64 sm:w-full"
          onTouchStart={e => { start.current = e.touches[0]?.clientX ?? null; }}
          onTouchEnd={e => {
            if (start.current == null) return;
            const dx = (e.changedTouches[0]?.clientX ?? start.current) - start.current;
            if (Math.abs(dx) > 48) go(pos + ((dx < 0) === en ? 1 : -1));
            start.current = null;
          }}>
          <ShowroomImage key={car.id} src={car.cover} alt={car.title} sizes="(max-width:640px) 100vw, 55vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center gap-3 bg-[radial-gradient(ellipse_at_top_right,#163748,transparent_72%)] p-5 md:p-9">
          <div className="flex items-center justify-between gap-2 text-xs text-cyan-100">
            <span>{en ? 'Qazan memories · Model year' : 'ذاكرة قازان · سنة الموديل'}</span>
            <span dir="ltr">{pos+1} / {size}</span>
          </div>
          <div aria-live={playing ? 'off' : 'polite'}>
            <p className="text-5xl font-bold tabular-nums text-[#3de7ff] md:text-7xl">{car.year}</p>
            <h3 className="mt-3 text-xl font-bold md:text-2xl"><bdi>{name}</bdi></h3>
          </div>
          {size > 1 && <div className="mt-2 flex items-center gap-2">
            <button className={action} aria-label={en?'Previous car':'السيارة السابقة'} onClick={()=>go(pos-1)}><Back size={19}/></button>
            <button className={action} aria-label={en?'Next car':'السيارة التالية'} onClick={()=>go(pos+1)}><Forward size={19}/></button>
            <button className="ms-auto flex items-center gap-2 rounded-full border border-cyan-200/50 px-4 py-2 text-sm" aria-pressed={playing}
              onClick={()=>{ if(!playing && pos===size-1) setIndex(0); setPlaying(!playing); }}>
              {playing ? <Pause size={14}/> : <Play size={14}/>}
              {playing ? (en?'Pause':'إيقاف') : (en?'Play story':'شاهد القصة')}
            </button>
          </div>}
        </div>
      </div>
      <div ref={strip} dir="ltr" className="relative flex gap-2 overflow-x-auto border-t border-white/15 p-3">
        {slides.map((s,i)=>(
          <button key={s.id} ref={i===pos?active:null} onClick={()=>go(i)} aria-label={s.title} title={s.title}
            aria-current={pos===i?'step':undefined}
            className={`shrink-0 rounded-xl border p-1 text-xs font-bold ${pos===i?'border-[#3de7ff] text-[#3de7ff]':'border-transparent text-white/75 hover:border-white/50'}`}>
            <span className="relative mb-1 block h-11 w-[72px] overflow-hidden rounded-lg">
              <ShowroomImage src={s.cover!} alt="" sizes="80px" className={pos===i?'object-cover':'object-cover grayscale'}/>
            </span>{s.year}
          </button>
        ))}
      </div>
    </section>
  );
}
