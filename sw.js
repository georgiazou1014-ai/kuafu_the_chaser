// 离线缓存：网络优先，断网时回退到上一次成功的副本。
// 只在 HTTPS 或 localhost 下生效——局域网 IP 访问时浏览器会拒绝注册，属正常现象。

const CACHE = 'huangpo-v1';
const CORE = ['./', './index.html', './styles.css', './dist/app.js', './favicon.svg', './manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(CORE).catch(() => undefined))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches
          .open(CACHE)
          .then((c) => c.put(req, copy))
          .catch(() => undefined);
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => hit ?? caches.match('./index.html')),
      ),
  );
});
