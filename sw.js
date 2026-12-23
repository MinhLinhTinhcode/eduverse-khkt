/* EduVerse service worker: mạng trước, mất mạng thì dùng bản đã lưu.
   Không lưu /api và không bao giờ giữ bản cũ khi có mạng, nên không gây lỗi trang trắng. */
const CACHE = 'eduverse-v2';
self.addEventListener('install', (e) => { self.skipWaiting(); });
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
    }).catch(() => caches.match(r).then((m) => m || (r.mode === 'navigate' ? caches.match('/').then((x) => x || caches.match('/index.html')) : undefined)))
  );
});
