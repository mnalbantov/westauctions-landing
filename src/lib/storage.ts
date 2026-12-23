// Browser storage that never throws (private mode, blocked storage).
const wrap = (pick: () => Storage) => ({
  get(key: string): string | null {
    try { return pick().getItem(key); } catch { return null; }
  },
  set(key: string, value: string | null) {
    try {
      if (value === null) pick().removeItem(key);
      else pick().setItem(key, value);
    } catch { /* not available */ }
  },
});

export const local = wrap(() => window.localStorage);
export const session = wrap(() => window.sessionStorage);
