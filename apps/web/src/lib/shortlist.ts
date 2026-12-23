'use client';

import { useSyncExternalStore } from 'react';

/** السيارات المحفوظة والمقارنة — على الجهاز فقط (localStorage) */
export type SavedCar = { price: number; title: string; cover: string | null; savedAt: string };

const SAVED_KEY = 'qazan_saved_cars_v1';
const COMPARE_KEY = 'qazan_compare_v1';
const EVENT = 'qazan-shortlist';
export const COMPARE_MAX = 3;

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
  cache.clear();
  window.dispatchEvent(new Event(EVENT));
}

/** نسخة ثابتة لكل مفتاح حتى لا يعيد useSyncExternalStore الرسم بلا نهاية */
const cache = new Map<string, unknown>();
function snapshot<T>(key: string, fallback: T): T {
  if (!cache.has(key)) cache.set(key, read(key, fallback));
  return cache.get(key) as T;
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === SAVED_KEY || e.key === COMPARE_KEY) {
      cache.clear();
      cb();
    }
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', onStorage);
  };
}

const EMPTY_SAVED: Record<string, SavedCar> = {};
const EMPTY_COMPARE: string[] = [];

export function useSavedCars() {
  return useSyncExternalStore(
    subscribe,
    () => snapshot(SAVED_KEY, EMPTY_SAVED),
    () => EMPTY_SAVED,
  );
}

export function useCompareIds() {
  return useSyncExternalStore(
    subscribe,
    () => snapshot(COMPARE_KEY, EMPTY_COMPARE),
    () => EMPTY_COMPARE,
  );
}

export function toggleSaved(id: string, car: Omit<SavedCar, 'savedAt'>) {
  const saved = { ...read(SAVED_KEY, EMPTY_SAVED) };
  if (saved[id]) delete saved[id];
  else saved[id] = { ...car, savedAt: new Date().toISOString() };
  write(SAVED_KEY, saved);
  return Boolean(saved[id]);
}

/** يرجع false إذا امتلأت المقارنة */
export function toggleCompare(id: string) {
  const ids = read(COMPARE_KEY, EMPTY_COMPARE);
  if (ids.includes(id)) {
    write(COMPARE_KEY, ids.filter((x) => x !== id));
    return true;
  }
  if (ids.length >= COMPARE_MAX) return false;
  write(COMPARE_KEY, [...ids, id]);
  return true;
}

export function clearCompare() {
  write(COMPARE_KEY, []);
}

export function placeInComparison(id: string, index: number, secondOnly = false) {
  const ids = [...read(COMPARE_KEY, EMPTY_COMPARE)];
  if (index < 0 || index >= COMPARE_MAX) return;
  if (secondOnly && ids.length === 1) {
    if (index === 0 && ids[0] !== id) ids.unshift(id);
    else ids[0] = id;
    write(COMPARE_KEY, ids);
    return;
  }
  const target = Math.min(index, ids.length);
  const previous = ids.indexOf(id);
  if (previous >= 0) {
    if (target === ids.length || target === previous) return;
    ids[previous] = ids[target]!;
  }
  ids[target] = id;
  write(COMPARE_KEY, ids);
}
