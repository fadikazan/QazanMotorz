'use client';
import { useEffect, useState } from 'react';
import { ammanLight } from '@/lib/amman-light';

/** أضواء السيارات في الصور: تشغيل أو إطفاء باللمبة، أو تلقائيًا مع غروب عمّان. */
export function useLighting(initialOn: boolean, initialAuto: boolean) {
  const [auto, setAuto] = useState(initialAuto);
  const [on, setOn] = useState(initialOn);
  const [sunset, setSunset] = useState('');

  function choose(mode: 'auto' | 'on' | 'off') {
    document.cookie = `qazan-lights=${mode}; Path=/; Max-Age=31536000; SameSite=Lax`;
    setAuto(mode === 'auto');
    setOn(mode === 'auto' ? ammanLight().night : mode === 'on');
  }

  useEffect(() => {
    document.documentElement.dataset.lights = on ? 'on' : 'off';
  }, [on]);

  useEffect(() => {
    const refresh = () => {
      const sun = ammanLight();
      setSunset(new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Amman', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      }).format(sun.sunset));
      if (auto) setOn(sun.night);
    };
    refresh();
    const timer = window.setInterval(refresh, auto ? 30000 : 3600000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [auto]);
  return { auto, on, sunset, choose };
}
