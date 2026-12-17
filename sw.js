/* الذكر الحكيم — service worker */
var VERSION = 'mushaf-v104';
var SHELL = [
  './', 'index.html', 'styles.css?v=97', 'app.js?v=97', 'prayer.js?v=97',
  'manifest.webmanifest', 'data/index.json', 'data/duas.json', 'data/daily.json', 'data/plate-letters.json', 'data/makharij.json', 'data/azkar.json', 'data/hadith.json', 'data/mutun.json', 'data/ghazawat.json', 'data/search-ayah.json',
  'fonts/UthmanicHafs.woff2', 'fonts/AmiriQuran.woff2', 'fonts/NotoNaskhArabic.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'img/makharij-plate.svg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(SHELL).catch(function () { });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.hostname === 'everyayah.com') {
    e.respondWith(caches.open(VERSION + '-audio').then(function (c) {
      return c.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) {
          if (res && res.ok) c.put(req, res.clone());
          return res;
        });
      });
    }));
    return;
  }
  if (url.origin !== location.origin) return;

  /* شبكة أولًا للكود نفسه حتى يوصل التحديث فورًا، والكاش بديل عند انقطاع النت */
  var fresh = /(?:^|\/)(index\.html|app\.js|styles\.css|prayer\.js|sw\.js)$/.test(url.pathname) || req.mode === 'navigate';
  if (fresh) {
    e.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          return hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined);
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (req.mode === 'navigate') return caches.match('index.html');
      });
    })
  );
});
