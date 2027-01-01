// 逃离总裁室 运行时缓存：二次打开秒开。HTML 与跨域请求不拦截；只缓存逃离静态资源。
var CACHE = 'tl-assets-v1';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('tl-') === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  if (req.mode === 'navigate') return;
  if (u.pathname.indexOf('/逃离总裁室/') < 0) return;
  if (!/\.(html|css|js|mp3|mp4|webp|jpg|jpeg|png|gif|woff2?|json|wav|ogg)$/i.test(u.pathname)) return;
  e.respondWith(
    caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.status === 200 && res.type === 'basic') {
            try { c.put(req, res.clone()); } catch (err) {}
          }
          return res;
        }).catch(function () { return hit; });
      });
    })
  );
});