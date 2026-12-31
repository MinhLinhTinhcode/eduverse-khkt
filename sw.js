/* EduVerse service worker: mạng trước, mất mạng thì dùng bản đã lưu.
   Không lưu /api và không bao giờ giữ bản cũ khi có mạng, nên không gây lỗi trang trắng. */
const CACHE = 'eduverse-v7';
/* Lưu sẵn trang chính, kiểu dáng và mã ngay lần mở đầu, để bài đã mở vẫn dùng được khi mất mạng.
   Địa chỉ tính theo thư mục đặt app (chạy được cả ở gốc tên miền lẫn thư mục con của GitHub Pages). */
/* Hình minh hoạ: lưu thêm sau, thiếu hình nào cũng không làm hỏng phần chính. */
const HINH = 'linhvat chao trat-tu mo-sach nhom hoi khen-ngoi gv-toan gv-khtn gv-tin ve em-chao xin-phep hoi-gv tra-loi em-nhom tin toan khtn cam-on suc-khoe ra-choi chuc-mung co-gang d-dien d-tu d-quang d-nangluong d-hoa d-phantu d-trai d-sinh d-toan d-tin'.split(' ').map((x) => 'img/hinh/' + x + '.webp').concat(['latin', 'latin-ext', 'vietnamese'].map((x) => 'fonts/nunito-' + x + '.woff2'), ['fonts/andika-latin.woff2', 'fonts/andika-latin-ext.woff2']);
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(fetch('./', { cache: 'no-cache' }).then((r) => r.text().then((t) => {
    const f = (t.match(/(?:href|src)="((?:css|js)\/[^"]+)"/g) || []).map((x) => x.replace(/^.*?"|"$/g, ''));
    return caches.open(CACHE).then((c) => c.addAll(['./'].concat(f.filter((x, i) => f.indexOf(x) === i))).then(() => Promise.all(HINH.map((h) => c.add(h).catch(() => undefined)))));
  })).catch(() => undefined));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(r).then((res) => {
      if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.open(CACHE).then((ch) => { ch.put(r, c); if (/\/js\/eduverse\.[0-9a-f]+\.js$/.test(u.pathname)) ch.keys().then((ks) => ks.forEach((k) => { const p = new URL(k.url).pathname; if (p !== u.pathname && /\/js\/eduverse\.[0-9a-f]+\.js$/.test(p)) ch.delete(k); })); }); }
      return res;
    }).catch(() => caches.match(r).then((m) => m || (r.mode === 'navigate' ? caches.match('./').then((x) => x || caches.match('index.html')) : undefined)))
  );
});
