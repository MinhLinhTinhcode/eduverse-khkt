/* Dò chữ thiếu tương phản và tấm nền sáng ở chế độ tối. Chạy: node tests/kiem-tra-che-do-toi.mjs 1280 [danh sách địa chỉ, cách nhau dấu phẩy] */
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const W = +process.argv[2] || 1280;
const p = await b.newPage({ viewport: { width: W, height: 900 } });
await p.route(/fonts\.g/, (r) => r.abort());
await p.goto('http://localhost:8788/#/');
await p.evaluate(() => { localStorage.setItem('sgk.theme', JSON.stringify('dark')); localStorage.setItem('sgk.grade','"9"'); });
const urls = (process.argv[3] || '#/,#/khtn-9,#/khtn-9/bai-6/30,#/xep-hang,#/giao-tiep,#/tai-khoan,#/cua-hang,#/hoc-lieu,#/thanh-tich').split(',');
const all = {};
for (const u of urls) {
  await p.goto('http://localhost:8788/' + u); await p.waitForTimeout(700);
  await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await p.waitForTimeout(150);
  const r = await p.evaluate(() => {
    const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b, a] = m.map(Number); if (a === 0) return null; const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const bgOf = (e) => { while (e && e.nodeType === 1) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none' && !/gradient\(.*rgba?\(\s*0,\s*0,\s*0,\s*0/.test(s.backgroundImage)) return { img: true, el: e }; const L = lum(s.backgroundColor); if (L != null) return { L, el: e }; e = e.parentElement; } return { L: 0.01 }; };
    const name = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
    const out = [];
    document.querySelectorAll('body *').forEach((e) => {
      if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') return;
      if (e.closest('.fig__art, .olab, .sim, .ilab, svg')) return;
      const t = Array.from(e.childNodes).filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(' ');
      if (!t) return;
      const fg = lum(getComputedStyle(e).color), bg = bgOf(e);
      if (fg == null || bg.img) return;
      const cr = (Math.max(fg, bg.L) + 0.05) / (Math.min(fg, bg.L) + 0.05);
      if (cr < 3.2) out.push(name(e) + ' on ' + name(bg.el || e) + ' cr=' + cr.toFixed(1) + ' «' + t.slice(0, 25) + '»');
    });
    /* tấm nền sáng lớn */
    document.querySelectorAll('body *').forEach((e) => {
      if (!e.offsetParent) return; if (e.closest('.fig__art, .olab, .sim, .ilab, svg, .book')) return;
      const s = getComputedStyle(e), L = lum(s.backgroundColor), r = e.getBoundingClientRect();
      if (L != null && L > 0.5 && r.width * r.height > 6000) out.push('LIGHT ' + name(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    });
    return [...new Set(out)];
  });
  all[u] = r;
}
for (const u in all) { console.log('== ' + u + ' (' + all[u].length + ')'); all[u].slice(0, 40).forEach((x) => console.log('  ' + x)); }
await b.close();
