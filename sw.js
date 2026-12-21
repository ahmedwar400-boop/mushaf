/* الذكر الحكيم — service worker */
var VERSION = 'mushaf-v415';
var SHELL = [
  './', 'index.html', 'styles.css', 'app.js', 'prayer.js',
  'manifest.webmanifest', 'version.json', 'data/index.json', 'data/quarters.json', 'data/sajda.json',
  'data/duas.json', 'data/daily.json', 'data/plate-letters.json', 'data/makharij.json',
  'data/azkar.json', 'data/hadith.json', 'data/hadith-extra.json', 'data/hadith-books.json', 'data/mutun.json', 'data/ghazawat.json', 'data/search-ayah.json',
  'fonts/UthmanicHafs.woff2', 'fonts/AmiriQuran.woff2', 'fonts/NotoNaskhArabic.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'img/makharij-plate.svg',
  'data/wq/w0.png','data/wq/w1.png','data/wq/w2.png','data/wq/w3.png','data/wq/w4.png','data/wq/w5.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(SHELL).catch(function () { });
  }).then(function () { return self.skipWaiting(); }));
});

/* تحميل سور القرآن كلها في الخلفية مرة واحدة، عشان النص والتلوين يشتغلوا أوفلاين من أول مرة */
function precacheSurahs() {
  return caches.open(VERSION).then(function (c) {
    return c.match('data/s/114.json').then(function (hit) {
      if (hit) return;
      var i = 1;
      function step() {
        if (i > 114) return Promise.resolve();
        var n = i++;
        return c.match('data/s/' + n + '.json').then(function (has) {
          if (has) return;
          return fetch('data/s/' + n + '.json').then(function (r) {
            if (r && r.ok) return c.put('data/s/' + n + '.json', r);
          }).catch(function () { });
        }).then(step);
      }
      return step();
    });
  });
}

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION && k !== 'mushaf-tafsir-v1'; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }).then(function () {
    precacheSurahs().catch(function () { });
  }));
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
  /* v411: القشرة (index/app/styles/prayer) تتقدّم من الكاش فورًا وبعدها تتحدّث في الخلفية —
     عشان الشاشة البيضا أول ما التطبيق يفتح على شبكة بطيئة. version.json وsw.js يفضلوا شبكة أولًا
     عشان التحديث يبان فورًا. */
  var shell = /(?:^|\/)(index\.html|app\.js|styles\.css|prayer\.js|manifest\.webmanifest)$/.test(url.pathname) || req.mode === 'navigate';
  if (shell) {
    e.respondWith(caches.open(VERSION).then(function (c) {
      return c.match(req, { ignoreSearch: true }).then(function (hit) {
        var net = fetch(req, { cache: 'no-store' }).then(function (res) {
          if (res && res.ok) c.put(req, res.clone());
          return res;
        }).catch(function () { return null; });
        if (hit) return hit;
        return net.then(function (res) { return res || c.match('index.html'); });
      });
    }));
    return;
  }
  var fresh = /(?:^|\/)(sw\.js|version\.json)$/.test(url.pathname) ||
    /\/data\/(ghazawat|futuhat|sahaba|hadith|hadith-extra|duas|azkar|daily|quiz|quiz-meaning|faceyn|waqf|mutun)\.json$/.test(url.pathname);
  if (fresh) {
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then(function (res) {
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
        /* v401: بدل ما نرجّع undefined (اللي بيطلع «فشل تحميل» مبهم) نرجّع رد واضح */
        return new Response('', { status: 503, statusText: 'offline' });
      });
    })
  );
});
