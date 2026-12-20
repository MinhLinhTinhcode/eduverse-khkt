/* ==========================================================================
   Huy hiệu kiểu game / Discord: độ hiếm có màu, thẻ chi tiết khi bấm,
   ghim tối đa 3 huy hiệu lên hồ sơ, lọc nhanh và thanh tiến độ bộ sưu tập.
   Dùng: BadgeUI.mount(box, { items: [{id, ico, vi, need, on, date}], pinsBox })
   ========================================================================== */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TIER = [null, ['Thường', 'c'], ['Hiếm', 'r'], ['Sử thi', 'e'], ['Huyền thoại', 'l']];
  const RAR = {
    'khoi-dau': 1, 'tuyet-doi': 2, 'tho-san': 2, 'thanh-thao': 2, 'chuoi-3': 1, 'chuoi-7': 3, 'da-nang': 2, 'cap-3': 1, 'du-ngay': 2,
    ct_join: 1, ct_5: 2, ct_15: 3, ct_top3: 2, ct_win: 4, ct_perfect: 3, pvp_first: 1, pvp_w1: 1, pvp_w5: 2, pvp_w10: 4, grp_join: 1, grp_make: 1, grp_task: 1
  };
  const rar = (id) => RAR[id] || 1;
  const KP = 'sgk.pins';
  const pins = () => { try { const v = JSON.parse(window.localStorage.getItem(KP)); return Array.isArray(v) ? v.slice(0, 3) : []; } catch (e) { return []; } };
  const setPins = (a) => { try { window.localStorage.setItem(KP, JSON.stringify(a.slice(0, 3))); } catch (e) { /* bỏ qua */ } };

  const hex = (b, cls) => '<span class="bx__hx bx--' + TIER[rar(b.id)][1] + (b.on ? ' is-on' : '') + (cls ? ' ' + cls : '') + '">' + (b.on ? b.ico : '🔒') + '</span>';

  function mount(box, opt) {
    let items = opt.items || [], flt = 'all';
    const find = (id) => items.find((x) => x.id === id);
    function paintPins() {
      const el = opt.pinsBox; if (!el) return;
      const ps = pins().map(find).filter((b) => b && b.on);
      el.innerHTML = ps.length ? ps.map((b) => '<button type="button" class="bx__pin" data-bx-open="' + esc(b.id) + '" title="' + esc(b.vi + ' · ' + TIER[rar(b.id)][0]) + '">' + hex(b, 'bx__hx--sm') + '</button>').join('') : '';
    }
    function paint() {
      const on = items.filter((b) => b.on), cnt = [0, 0, 0, 0, 0];
      on.forEach((b) => { cnt[rar(b.id)]++; });
      const pct = items.length ? Math.round(on.length / items.length * 100) : 0;
      const list = items.filter((b) => flt === 'all' || (flt === 'on' ? b.on : !b.on)).slice().sort((a, b) => (b.on - a.on) || (rar(b.id) - rar(a.id)));
      const pn = pins();
      box.innerHTML = '<div class="bx__sum"><span class="bx__bar"><i style="width:' + pct + '%"></i></span><b>' + on.length + '/' + items.length + '</b></div>' +
        '<p class="bx__tiers">' + [4, 3, 2, 1].map((t) => '<span class="bx__t bx--' + TIER[t][1] + '"><i></i>' + TIER[t][0] + ' <b>' + cnt[t] + '</b></span>').join('') + '</p>' +
        '<p class="bx__flt">' + [['all', 'Tất cả'], ['on', 'Đã mở'], ['off', 'Chưa mở']].map((f) => '<button type="button" class="bx__chip' + (flt === f[0] ? ' is-on' : '') + '" data-bx-f="' + f[0] + '">' + f[1] + '</button>').join('') + '</p>' +
        '<ul class="bx__grid">' + (list.map((b) => '<li><button type="button" class="bx__b' + (b.on ? '' : ' is-off') + '" data-bx-open="' + esc(b.id) + '">' + hex(b) + (pn.indexOf(b.id) >= 0 ? '<i class="bx__pn" aria-label="Đã ghim">📌</i>' : '') + '<small>' + esc(b.vi) + '</small></button></li>').join('') || '<li class="shp__note">Không có huy hiệu nào.</li>') + '</ul>';
      paintPins();
    }
    function card(id) {
      const b = find(id); if (!b) return;
      const t = TIER[rar(id)], d = document.createElement('dialog'); d.className = 'rkmodal bx__dlg';
      const pinned = pins().indexOf(id) >= 0;
      d.innerHTML = '<div class="bx__card bx--' + t[1] + '"><div class="bx__big">' + hex(b, 'bx__hx--lg') + '</div><h3>' + esc(b.vi) + '</h3><p class="bx__rar bx--' + t[1] + '">' + t[0] + '</p>' +
        '<p class="bx__need"><b>Cách nhận:</b> ' + esc(b.need) + '</p><p class="bx__st">' + (b.on ? '✅ Đã mở' + (b.date ? ' · ' + esc(b.date) : '') : '🔒 Chưa mở') + '</p>' +
        '<div class="adm__act">' + (b.on ? '<button type="button" class="btn btn--primary btn--sm" data-bx-pin>' + (pinned ? 'Bỏ ghim' : '📌 Ghim lên hồ sơ') + '</button>' : '') + '<button type="button" class="btn btn--ghost btn--sm" data-bx-x>Đóng</button></div><p class="adm__msg" data-bx-m></p></div>';
      document.body.appendChild(d); d.showModal(); d.addEventListener('close', () => d.remove());
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
      d.querySelector('[data-bx-x]').onclick = () => d.close();
      const pb = d.querySelector('[data-bx-pin]');
      if (pb) pb.onclick = () => { let a = pins(); if (a.indexOf(id) >= 0) a = a.filter((x) => x !== id); else { if (a.length >= 3) { d.querySelector('[data-bx-m]').textContent = 'Chỉ ghim được 3 huy hiệu. Hãy bỏ ghim một cái trước.'; return; } a.push(id); } setPins(a); d.close(); paint(); };
    }
    const click = (e) => {
      const f = e.target.closest('[data-bx-f]'); if (f && box.contains(f)) { flt = f.dataset.bxF; paint(); return; }
      const o = e.target.closest('[data-bx-open]'); if (o && (box.contains(o) || (opt.pinsBox && opt.pinsBox.contains(o)))) card(o.dataset.bxOpen);
    };
    box.addEventListener('click', click); if (opt.pinsBox) opt.pinsBox.addEventListener('click', click);
    paint();
    return { set: (a) => { items = a; paint(); } };
  }
  window.BadgeUI = { mount: mount, rarity: rar, tiers: TIER };
})();
