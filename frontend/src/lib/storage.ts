/**
 * Tiny, SSR-safe localStorage wrapper. All reads/writes are guarded so the code
 * is also safe to import on the server (where `window` is undefined).
 */
export const STORAGE_KEYS = {
  schema: 'dfb.schema',
  submissions: 'dfb.submissions',
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / serialization errors are non-fatal for this demo */
  }
}
