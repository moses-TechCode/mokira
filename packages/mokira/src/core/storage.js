import { useState, useLayoutEffect } from './index.js';

// State saved in localStorage. Falls back to memory if storage is blocked.
export function useStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initial : JSON.parse(saved);
    } catch { return initial; }
  });
  useLayoutEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }, [key, value]);
  return [value, setValue];
}
