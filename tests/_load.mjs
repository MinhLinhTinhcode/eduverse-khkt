/* Nạp các tệp mã trình duyệt vào một "window" giả để kiểm thử hàm tính toán thuần bằng Node. */
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function load(files) {
  const noop = () => {};
  const el = () => ({ addEventListener: noop, removeEventListener: noop, setAttribute: noop, appendChild: noop, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, style: {}, querySelector: () => null, querySelectorAll: () => [] });
  const document = Object.assign(el(), { createElement: el, getElementById: () => null, body: el(), documentElement: el() });
  const store = {};
  const window = { document, addEventListener: noop, removeEventListener: noop, matchMedia: () => ({ matches: false, addEventListener: noop }),
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    requestAnimationFrame: noop, setTimeout: noop, clearTimeout: noop, location: { hash: '' }, history: { replaceState: noop }, navigator: { userAgent: 'node' } };
  window.window = window; window.self = window;
  const ctx = vm.createContext(Object.assign(window, { console, Math, JSON, Date, Number, String, Array, Object, Set, Map, Promise, CustomEvent: function () {}, HashChangeEvent: function () {} }));
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  return window;
}
export { root };
