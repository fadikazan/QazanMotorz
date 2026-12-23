'use client';
import { useEffect, useState } from 'react';
import { ammanLight } from '@/lib/amman-light';

export function useLighting(initialNight: boolean, initialAuto: boolean) {
  const [auto, setAuto] = useState(initialAuto);
  const [night, setNight] = useState(initialNight);
  const [sunset, setSunset] = useState('');

  function choose(mode: 'auto' | 'light' | 'dark') {
    document.cookie = `qazan-theme=${mode}; Path=/; Max-Age=31536000; SameSite=Lax`;
    setAuto(mode === 'auto');
    if (mode !== 'auto') {
      document.documentElement.dataset.theme = mode;
      setNight(mode === 'dark');
    }
  }

  useEffect(() => {
    const root = document.documentElement;
    const refresh = () => {
      const sun = ammanLight();
      setSunset(new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Amman', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      }).format(sun.sunset));
      if (!auto) return;
      root.dataset.theme = sun.night ? 'dark' : 'light';
      root.dataset.solar = 'true';
      root.style.setProperty('--night-level', String(sun.darkness));
      root.style.setProperty('--twilight', String(1 - Math.abs(2 * sun.darkness - 1)));
      setNight(sun.night);
    };
    refresh();
    const timer = window.setInterval(refresh, auto ? 30000 : 3600000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      delete root.dataset.solar;
      root.style.removeProperty('--night-level');
      root.style.removeProperty('--twilight');
    };
  }, [auto]);
  return { auto, night, sunset, choose };
}
