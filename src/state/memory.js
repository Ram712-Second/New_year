import { useSyncExternalStore } from 'react';

/**
 * Teddy's memory for this device (localStorage): visits, hugs, tickles,
 * hidden stars found, and whether the letter seal was scratched.
 * No backend — it simply makes the surprise remember her between visits.
 */
const STORAGE_KEY = 'gouri-new-year-2027-memory';
const DEFAULTS = { visits: 0, hugs: 0, tickles: 0, stars: [false, false, false], scratched: false };

function load() {
  if (typeof window === 'undefined') return { ...DEFAULTS, stars: [...DEFAULTS.stars] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS, stars: [...DEFAULTS.stars] };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULTS,
      ...parsed,
      stars: [0, 1, 2].map((i) => !!(parsed.stars && parsed.stars[i])),
    };
  } catch {
    return { ...DEFAULTS, stars: [...DEFAULTS.stars] };
  }
}

const boot = load();
/** True when this device has opened the surprise before (i.e. this is a return visit). */
export const wasReturning = boot.visits >= 1;

let memory = { ...boot, visits: boot.visits + 1 };
const listeners = new Set();

function persist() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch {
    /* private mode / storage disabled — memory simply works for this session only */
  }
}

// count this visit once per page load
if (typeof window !== 'undefined') persist();

export function getMemory() {
  return memory;
}

export function updateMemory(patch) {
  const next = typeof patch === 'function' ? patch(memory) : patch;
  memory = { ...memory, ...next };
  persist();
  listeners.forEach((listener) => listener());
}

export function recordTickle() {
  updateMemory((m) => ({ tickles: m.tickles + 1 }));
}

function subscribe(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

/** Reactive snapshot for components (background moon, top bar, final card…). */
export function useMemory() {
  return useSyncExternalStore(subscribe, getMemory, getMemory);
}
