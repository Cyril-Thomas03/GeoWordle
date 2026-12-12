// Daily puzzle numbering and a small seeded RNG, so every player gets the
// same location on the same (local) day.

const EPOCH = Date.UTC(2024, 0, 1);
const DAY_MS = 86400000;

/** Local calendar date as YYYY-MM-DD. */
export function dateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

/** Puzzle number for a YYYY-MM-DD key (#1 is 2024-01-01). */
export function dayNumber(key = dateKey()) {
    const [y, m, d] = key.split('-').map(Number);
    return Math.round((Date.UTC(y, m - 1, d) - EPOCH) / DAY_MS) + 1;
}

export function msUntilTomorrow(now = new Date()) {
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return next - now;
}

/** 32-bit FNV-1a hash of a string. */
export function hashString(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
}

/** mulberry32: tiny, fast, deterministic PRNG returning floats in [0, 1). */
export function createRng(seed) {
    let a = typeof seed === 'string' ? hashString(seed) : seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
