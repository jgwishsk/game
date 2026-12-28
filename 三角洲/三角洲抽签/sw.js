// 三角洲抽签 · 资源本地缓存（优先用缓存，其次走网络并回写）
var CACHE = 'sj-assets-v1';

self.addEventListener('install', function (e) {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  // 页面本身永远走网络，保证更新能立刻生效
  if (req.mode === 'navigate') return;
  // 只缓存静态资源，避免把接口之类混进来
  if (!/\.(html|css|js|mp4|mp3|webp|jpg|png|woff2?)$/i.test(u.pathname)) return;

  e.respondWith(
    caches.open(CACHE).then(function (c) {
      return c.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.status === 200 && res.type !== 'opaque') {
            try { c.put(req, res.clone()); } catch (err) {}
          }
          return res;
        });
      });
    })
  );
});
