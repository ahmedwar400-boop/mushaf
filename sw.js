/* الذكر الحكيم — service worker (v427: كاشات ثابتة — التحديث ما يمسحش نص ولا صوت) */
var VERSION = 'mushaf-v456';
/* v444: كاش القشرة بقى مربوط بالنسخة. كاشات نص السور والصوت ثابتة بقصد —
   السور المحفوظة والتلاوات لازم تفضل على الجهاز بين النسخ. */
var SHELL_CACHE = 'mushaf-shell-' + VERSION.replace('mushaf-', '');   /* v444: كاش القشرة مربوط بالنسخة — كل نسخة كاشها، فالملفات الجديدة بتتحمّل فعلاً */
var DATA_CACHE = 'mushaf-data-v3';
var AUDIO_CACHE = 'mushaf-audio-v1';
var SHELL = [
  'index.html', 'styles.css', 'app.js', 'prayer.js',
  'manifest.webmanifest', 'version.json', 'data/index.json', 'data/quarters.json', 'data/sajda.json',
  'data/duas.json', 'data/daily.json', 'data/plate-letters.json', 'data/makharij.json',
  'data/azkar.json', 'data/hadith.json', 'data/hadith-extra.json', 'data/hadith-books.json', 'data/mutun.json', 'data/ghazawat.json', 'data/search-ayah.json',
  'fonts/UthmanicHafs.woff2', 'fonts/AmiriQuran.woff2', 'fonts/NotoNaskhArabic.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'img/makharij-plate.svg',
  'data/wq/w0.png','data/wq/w1.png','data/wq/w2.png','data/wq/w3.png','data/wq/w4.png','data/wq/w5.png'
];

self.addEventListener('install', function (e) {
  /* v427: كل ملف لوحده — قبل كده addAll كان لو ملف واحد فشل الكاش كله بيفضل فاضي
     (وده اللي كان بيخلّي التطبيق يقطع وهو أوفلاين) */
  /* v444: بنحمّل ملفات القشرة كلها من الشبكة (cache:'reload') ونحفظها في كاش النسخة الجديدة.
     قبل كده كنا بنتخطى الموجود، فالكاش الثابت القديم كان بيمنع أي تحديث يوصل. */
  e.waitUntil(caches.open(SHELL_CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (f) {
      return fetch(f, { cache: 'reload' }).then(function (r) { if (r && r.ok) return c.put(f, r); }).catch(function () { });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

/* تحميل سور القرآن كلها في الخلفية مرة واحدة، عشان النص والتلوين يشتغلوا أوفلاين من أول مرة */
function precacheSurahs() {
  return caches.open(DATA_CACHE).then(function (c) {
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
          }).catch(function () { }).then(step);
        });
      }
      return step();
    });
  });
}

/* v427: ننقل اللي محفوظ في كاشات النظام القديم (نص السور + التلاوات) للكاشات الثابتة
   قبل ما نمسحها — عشان التحديث ما يعيدش تنزيل القرآن كله من الأول */
function migrateLegacy(legacy) {
  if (!legacy.length) return Promise.resolve();
  return Promise.all([caches.open(DATA_CACHE), caches.open(AUDIO_CACHE)]).then(function (both) {
    var dataC = both[0], audioC = both[1];
    return Promise.all(legacy.map(function (name) {
      return caches.open(name).then(function (old) {
        return old.keys().then(function (reqs) {
          var isAudio = /-audio$/.test(name);
          var target = isAudio ? audioC : dataC;
          return Promise.all(reqs.map(function (req) {
            var u = req.url || '';
            if (!isAudio && !/\/data\//.test(u)) return null;
            return target.match(req).then(function (hit) {
              if (hit) return null;
              return old.match(req).then(function (res) { if (res) return target.put(req, res); }).catch(function () { });
            }).catch(function () { });
          }));
        });
      }).catch(function () { });
    }));
  }).catch(function () { });
}

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    /* v427: بننقل المحفوظ من كاشات النظام القديم (mushaf-vNNN) للكاشات الثابتة وبعدين نمسحها */
    var legacy = keys.filter(function (k) { return /^mushaf-v\d+/.test(k); });
    return migrateLegacy(legacy).then(function () {
      return Promise.all(legacy.map(function (k) { return caches.delete(k); }));
    });
  }).then(function () {
    /* v444: نمسح كاشات القشرة بتاعة النسخ القديمة — نص السور والصوت في كاشات ثابتة مش بتتمسح */
    return caches.keys().then(function (keys) {
      var old = keys.filter(function (k) { return /^mushaf-shell-/.test(k) && k !== SHELL_CACHE; });
      return Promise.all(old.map(function (k) { return caches.delete(k); }));
    }).catch(function () { });
  }).then(function () { return self.clients.claim(); }).then(function () {
    precacheSurahs().catch(function () { });
  }));
});

/* v427: نجهّز ملفات القشرة اللي بيشير ليها index.html الجديد (app.js?v=N وstyles.css?v=N …) */
function prefetchShellRefs(c, html) {
  var re = /(?:src|href)="([^"]+\?v=\d+)"/g, m, jobs = [];
  while ((m = re.exec(html))) {
    (function (u) {
      jobs.push(c.match(u).then(function (hit) {
        if (hit) return;
        return fetch(u, { cache: 'reload' }).then(function (r) { if (r && r.ok) return c.put(u, r); }).catch(function () { });
      }));
    })(m[1]);
  }
  return Promise.all(jobs);
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.hostname === 'everyayah.com') {
    e.respondWith(caches.open(AUDIO_CACHE).then(function (c) {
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

  /* v427: القشرة من الكاش فورًا وبعدها تتحدّث في الخلفية، والتحديث بيطبق في الفتحة الجاية
     (مفيش reload أثناء القراءة، والكاش القديم بيفضل موجود لو النت قطع). */
  var shell = /(?:^|\/)(index\.html|app\.js|styles\.css|prayer\.js|manifest\.webmanifest)$/.test(url.pathname) || req.mode === 'navigate';
  if (shell) {
    e.respondWith(caches.open(SHELL_CACHE).then(function (c) {
      var nav = req.mode === 'navigate' || /index\.html$/.test(url.pathname);
      var mkey = nav ? 'index.html' : req;
      var net = fetch(req, { cache: 'no-store' }).then(function (res) {
        if (res && res.ok) {
          c.put(mkey, res.clone());
          /* v427: أول ما نسخة جديدة توصل، نجهّز ملفاتها (app.js?v=…) في الكاش فورًا
             عشان تبقى جاهزة للفتحة الجاية من غير أي انتظار أو reload */
          if (nav) res.clone().text().then(function (h) { prefetchShellRefs(c, h); }).catch(function () { });
        }
        return res;
      }).catch(function () { return null; });
      return c.match(mkey).then(function (hit) {
        if (hit) return hit;
        return net.then(function (res) {
          return res || c.match(req, { ignoreSearch: true }) || c.match('index.html', { ignoreSearch: true });
        });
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
          caches.open(DATA_CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.open(DATA_CACHE).then(function (c) {
          return c.match(req, { ignoreSearch: true });
        }).then(function (hit) {
          return hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined);
        });
      })
    );
    return;
  }

  e.respondWith(caches.open(DATA_CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) c.put(req, res.clone());
        return res;
      }).catch(function () {
        if (req.mode === 'navigate') return caches.match('index.html');
        /* v401: بدل ما نرجّع undefined (اللي بيطلع «فشل تحميل» مبهم) نرجّع رد واضح */
        return new Response('', { status: 503, statusText: 'offline' });
      });
    });
  }));
});
