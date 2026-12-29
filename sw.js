// Giữ sẵn giao diện để app mở nhanh và vẫn mở được khi mạng yếu. Không lưu điểm hay tên học sinh ở đây.
const KHO = 'tin-tri-duc-1.0.0';
const FILE = ['./', 'index.html', 'style.css', 'app.js', 'qrcode.js', 'config.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(KHO).then((k) => k.addAll(FILE))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ds) => Promise.all(ds.filter((x) => x.startsWith('tin-tri-duc-') && x !== KHO).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  // Chỉ xử lý file của app; mọi yêu cầu tới Google đi thẳng
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Ưu tiên bản mới trên mạng, mất mạng mới dùng bản đã giữ
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const b = r.clone(); caches.open(KHO).then((k) => k.put(e.request, b)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
