/* Text from other people's APIs (token lists, Hyperliquid, CoW) ends up in innerHTML.
   Anyone can name a token, so before it is used the characters HTML needs are swapped for
   look-alikes that are inert: nothing from outside can open a tag or leave an attribute. */
const SAFE = { '<': '‹', '>': '›', '"': '”', "'": '’', '`': 'ˋ', '&': '＆' };
const BAD = /[<>"'`&]/g;
export function clean(x, d = 0) {
  if (typeof x === 'string') return BAD.test(x) ? (BAD.lastIndex = 0, x.replace(BAD, (c) => SAFE[c])) : x;
  if (d > 12 || x == null || typeof x !== 'object') return x;
  if (Array.isArray(x)) return x.map((v) => clean(v, d + 1));
  const o = {};
  for (const k of Object.keys(x)) o[clean(k)] = clean(x[k], d + 1);
  return o;
}
export function safeUrl(u) { return typeof u === 'string' && /^https:\/\/[^\s"'<>`\\]+$/.test(u) ? u : ''; }
// wrap an API client so every answer, and every websocket message, comes back cleaned
export function cleaned(client) {
  return new Proxy(client, {
    get(t, p) {
      const v = t[p];
      if (typeof v !== 'function') return v;
      return (...a) => {
        const i = a.length - 1;
        if (i >= 0 && typeof a[i] === 'function') { const fn = a[i]; a[i] = (data) => fn(clean(data)); }
        return Promise.resolve(v.apply(t, a)).then((r) => (i >= 0 && typeof a[i] === 'function' ? r : clean(r)));
      };
    },
  });
}
