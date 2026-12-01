// Merge two progress snapshots so work done on different devices is kept.
// Rules: objects merge key by key; booleans keep true (a pass stays a pass);
// numbers keep the larger value (best scores, latest timestamps);
// arrays of objects or strings are unioned; arrays of numbers (answers,
// ratings) and strings (code, notes) come from the more recently changed side.
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const positional = list => list.every(item => item === null || typeof item === 'number');

const SET_KEYS = new Set(['read', 'bookmarks']);

export function mergeProgress(newer, older, key = '') {
  if (newer === undefined) return older;
  if (older === undefined) return newer;
  if (Array.isArray(newer) && Array.isArray(older)) {
    if (positional(newer) && positional(older) && !SET_KEYS.has(key)) return newer;
    const seen = new Set(), out = [];
    for (const item of [...older, ...newer]) {
      const key = JSON.stringify(item);
      if (!seen.has(key)) { seen.add(key); out.push(item); }
    }
    return out;
  }
  if (isObject(newer) && isObject(older)) {
    const out = {...older};
    for (const [key, value] of Object.entries(newer)) out[key] = mergeProgress(value, older[key], key);
    return out;
  }
  if (typeof newer === 'boolean' && typeof older === 'boolean') return newer || older;
  if (typeof newer === 'number' && typeof older === 'number') return Math.max(newer, older);
  return newer;
}
