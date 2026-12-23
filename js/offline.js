/* ==========================================================================
   OFFLINE + DỮ LIỆU HỌC TẬP (Giai đoạn 6, mục 2 và 3)
   - Cài đặt → Ngoại tuyến: trạng thái dùng khi mất mạng, dung lượng đã lưu, tải trước từng phần (sách lớp 9,
     bài giáo viên soạn, thư viện 3D), kiểm tra bản mới.
   - Báo có bản mới: so tên gói mã trên máy chủ với gói đang chạy; tải lại KHÔNG mất tiến độ (tiến độ ở localStorage).
   - Cài đặt → Dữ liệu học tập: 5 chỉ số ghi ngay trên máy; chỉ tạo mã gửi thầy cô khi em đồng ý (không tự gửi đi).
   Khoá mới: sgk.shareConsent, sgk.labRows (số lần đo, do lab-kit.js ghi).
   ========================================================================== */
(function () {
  'use strict';
  const CACHE = 'eduverse-v2';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const rd = (k, d) => { try { const v = JSON.parse(window.localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const kb = (n) => (n == null ? '—' : n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  const bundle = () => { const s = Array.from(document.scripts).map((x) => x.getAttribute('src') || '').find((x) => /js\/eduverse\.[0-9a-f]+\.js/.test(x)); return s || ''; };
  /* Các phần có thể tải trước. Sách lớp 9 nằm trong gói mã chính. */
  function parts() {
    const au = (window.Authored && window.Authored.files) ? window.Authored.files() : [];
    return [
      { id: 'core', vi: 'Sách lớp 9 (mọi bài, thí nghiệm, Nói ngay)', urls: [bundle(), './', 'css/styles.css'].filter(Boolean) },
      { id: 'authored', vi: 'Bài giáo viên soạn (lớp 6–8) · ' + au.length + ' bài', urls: ['content/index.json'].concat(au.map((L) => 'content/lessons/' + L.id + '.json')) },
      { id: 'three', vi: 'Thư viện mô hình 3D', urls: ['js/vendor/three-lite.js'] }
    ];
  }
  async function sizeOf(urls) {
    if (!window.caches) return { have: 0, total: urls.length, bytes: null };
    const c = await caches.open(CACHE); let have = 0, bytes = 0;
    for (const u of urls) { const r = await c.match(new URL(u, document.baseURI).href); if (r) { have++; bytes += (await r.clone().blob()).size; } }
    return { have, total: urls.length, bytes };
  }
  /* Tải trước: tải qua mạng, service worker tự lưu bản sao. Không có service worker thì tự lưu vào bộ nhớ đệm. */
  async function prefetch(urls) {
    const c = window.caches ? await caches.open(CACHE) : null;
    for (const u of urls) { const href = new URL(u, document.baseURI).href; const r = await fetch(href, { cache: 'no-cache' }); if (r.ok && c && !(navigator.serviceWorker && navigator.serviceWorker.controller)) await c.put(href, r.clone()); }
  }
  function panelOffline() {
    const sw = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
    return '<section class="adm__box stg" data-off><h2 class="hm-sub"><span class="vi">Dùng khi mất mạng</span><span class="en" lang="en">Offline</span></h2>' +
      '<p class="m3-read">' + (sw ? '✅ Đã bật: các phần đã tải vẫn mở được khi mất mạng.' : '⚠ Chưa bật. Mở lại trang này khi có mạng (trình duyệt cần hỗ trợ service worker).') + '</p>' +
      '<p class="shp__note" data-off-quota>Đang tính dung lượng…</p>' +
      '<ul class="off-l">' + parts().map((p) => '<li><span><b>' + esc(p.vi) + '</b><br><small data-off-size="' + p.id + '">…</small></span><button type="button" class="btn btn--sm" data-off-get="' + p.id + '">Tải về máy</button></li>').join('') + '</ul>' +
      '<p class="shp__note">Tiến độ học, điểm và cài đặt lưu riêng trên máy, không mất khi tải bản mới.</p>' +
      '<div class="ilab-nav"><button type="button" class="btn" data-off-check>Kiểm tra bản mới</button></div><p data-off-msg role="status"></p></section>';
  }
  async function fillOffline(root) {
    if (!root) return;
    try { const e = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null; const q = $('[data-off-quota]', root); if (q) q.textContent = e ? 'Đã dùng ' + kb(e.usage) + ' trên máy (còn trống khoảng ' + kb(e.quota - e.usage) + ').' : 'Trình duyệt không cho biết dung lượng.'; } catch (er) { /* bỏ qua */ }
    for (const p of parts()) {
      const s = await sizeOf(p.urls), el = $('[data-off-size="' + p.id + '"]', root), b = $('[data-off-get="' + p.id + '"]', root);
      if (el) el.textContent = s.have === s.total ? '✓ Đã có trên máy · ' + kb(s.bytes) : s.have ? 'Có ' + s.have + '/' + s.total + ' tệp · ' + kb(s.bytes) : 'Chưa tải';
      if (b) b.textContent = s.have === s.total ? 'Tải lại' : 'Tải về máy';
    }
  }
  /* ---------- Báo có bản mới ---------- */
  async function latest() {
    const r = await fetch(new URL('./', document.baseURI).href + '?v=' + Date.now(), { cache: 'no-store' });
    const t = await r.text(); const m = t.match(/js\/eduverse\.([0-9a-f]+)\.js/); return m ? m[1] : null;
  }
  async function checkUpdate(manual) {
    const cur = (bundle().match(/eduverse\.([0-9a-f]+)\.js/) || [])[1];
    try {
      const nx = await latest();
      if (nx && cur && nx !== cur) { banner(); return 'new'; }
      return nx ? 'same' : 'unknown';
    } catch (e) { return manual ? 'offline' : 'offline'; }
  }
  function banner() {
    if ($('#upd-bar')) return;
    const d = document.createElement('div'); d.id = 'upd-bar'; d.className = 'upd'; d.setAttribute('role', 'status');
    d.innerHTML = '<span>🎉 Có bản mới của EduVerse. Tiến độ của em vẫn giữ nguyên.</span><button type="button" class="btn btn--primary btn--sm" data-upd-go>Tải lại</button><button type="button" class="btn btn--sm" data-upd-x aria-label="Để sau">Để sau</button>';
    document.body.appendChild(d);
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target : null; if (!t) return;
    if (t.closest('[data-upd-go]')) { window.location.reload(); return; }
    if (t.closest('[data-upd-x]')) { const b = $('#upd-bar'); if (b) b.remove(); return; }
    const g = t.closest('[data-off-get]');
    if (g) { const p = parts().find((x) => x.id === g.dataset.offGet); g.disabled = true; g.textContent = 'Đang tải…'; prefetch(p.urls).then(() => fillOffline(g.closest('[data-off]'))).catch(() => { const m = $('[data-off-msg]'); if (m) m.textContent = 'Chưa tải được: kiểm tra kết nối mạng.'; }).then(() => { g.disabled = false; }); return; }
    if (t.closest('[data-off-check]')) { const m = $('[data-off-msg]'); if (m) m.textContent = 'Đang kiểm tra…'; checkUpdate(true).then((r) => { if (m) m.textContent = r === 'new' ? 'Có bản mới — bấm Tải lại ở thanh phía trên.' : r === 'same' ? 'Em đang dùng bản mới nhất.' : 'Đang mất mạng, chưa kiểm tra được.'; }); }
  });
  window.addEventListener('online', () => checkUpdate());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
  setTimeout(() => checkUpdate(), 8000);

  /* ---------- 5 chỉ số học tập (ghi ngay trên máy) ---------- */
  function metrics() {
    const D = window.TEXTBOOK || {}, P = window.Practice, scores = rd('sgk.labScores', {});
    const lessonsDone = P && P.best ? Object.keys(D.lessons || {}).filter((k) => { const b = P.best(k); return !!(b && b['cuoi-tiet']); }).length : 0;
    const labs = Object.keys(scores).map((k) => scores[k]), labsDone = labs.filter((x) => x.done).length;
    const prod = labs.filter((x) => x.done && x.english && (x.english.spoke || x.english.wrote)).length;
    let lv = 1; try { lv = Number(window.localStorage.getItem('sgk.supportLevel')) || 1; } catch (e) { /* bỏ qua */ }
    let rows = 0; try { rows = Number(window.localStorage.getItem('sgk.labRows')) || 0; } catch (e) { /* bỏ qua */ }
    return { lessonsDone, labsDone, rows, level: lv, productRate: labsDone ? Math.round(prod / labsDone * 100) : 0 };
  }
  const consent = () => { try { return window.localStorage.getItem('sgk.shareConsent') === '1'; } catch (e) { return false; } };
  function shareCode(cls) { const m = metrics(); return 'CS1.' + btoa(unescape(encodeURIComponent(JSON.stringify({ l: String(cls || '').slice(0, 12), m, d: new Date().toISOString().slice(0, 10) })))); }
  function panelData() {
    const m = metrics(), on = consent();
    const row = (ico, l, v) => '<li><span aria-hidden="true">' + ico + '</span> ' + l + ': <b>' + v + '</b></li>';
    return '<section class="adm__box stg" data-share><h2 class="hm-sub"><span class="vi">Dữ liệu học tập của em</span></h2>' +
      '<ul class="off-m">' + row('📖', 'Bài đã hoàn thành', m.lessonsDone) + row('🧪', 'Thí nghiệm đã hoàn thành', m.labsDone) + row('📏', 'Số lần đo đã ghi', m.rows) + row('🌐', 'Bậc song ngữ đang dùng', 'Bậc ' + m.level) + row('🗣️', 'Thí nghiệm có sản phẩm nói hoặc viết', m.productRate + '%') + '</ul>' +
      '<p class="shp__note">Các số này chỉ nằm trên máy em. EduVerse không tự gửi đi đâu.</p>' +
      '<label class="stg__row"><input type="checkbox" data-share-ok' + (on ? ' checked' : '') + '> <span>Em đồng ý gửi các số trên (không có tên) cho thầy cô.</span></label>' +
      (on ? '<label class="stg__sel"><span>Lớp</span><input data-share-cls maxlength="12" placeholder="Ví dụ: 9A"></label><div class="ilab-nav"><button type="button" class="btn btn--primary" data-share-make>Tạo mã gửi thầy cô</button></div><textarea class="tarea" rows="3" readonly data-share-out hidden></textarea>' : '') +
      '<h2 class="hm-sub"><span class="vi">Bài đo trước – sau</span></h2><p class="shp__note">Khi thầy cô yêu cầu, em làm bài đo (không ghi tên).</p><p><a class="btn" href="#/bai-do">📈 Làm bài đo</a></p></section>';
  }
  document.addEventListener('change', (e) => { if (e.target.matches && e.target.matches('[data-share-ok]')) { try { window.localStorage.setItem('sgk.shareConsent', e.target.checked ? '1' : '0'); } catch (er) { /* bỏ qua */ } window.dispatchEvent(new HashChangeEvent('hashchange')); } });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-share-make]'); if (!b || !consent()) return; const o = $('[data-share-out]'); o.value = shareCode(($('[data-share-cls]') || {}).value); o.hidden = false; o.select(); });
  window.Offline = { panelOffline, fillOffline, panelData, metrics, checkUpdate, parts, shareCode };
})();
