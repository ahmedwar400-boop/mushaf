/* ===== مصحف المدينة — app ===== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var CLS = ['', 'ghunnah', 'ikhafa', 'ikhafa_shafawi', 'idgham_ghunnah', 'idgham_wo_ghunnah',
    'idgham_shafawi', 'idgham_mutajanisayn', 'idgham_mutaqaribayn', 'iqlab', 'qalaqah',
    'madda_normal', 'madda_permissible', 'madda_obligatory', 'madda_necessary',
    'ham_wasl', 'laam_shamsiyah', 'slnt'];

  var RULES = {
    ghunnah: ['غنة', 'غنّة بمقدار حركتين عند النون أو الميم المشدّدة.'],
    ikhafa: ['إخفاء', 'إخفاء النون الساكنة أو التنوين عند حروف الإخفاء مع غنّة.'],
    ikhafa_shafawi: ['إخفاء شفوي', 'إخفاء الميم الساكنة عند الباء مع غنّة.'],
    idgham_ghunnah: ['إدغام بغنة', 'إدغام النون الساكنة أو التنوين في (ي، ن، م، و) مع غنّة.'],
    idgham_wo_ghunnah: ['إدغام بغير غنة', 'إدغام النون الساكنة أو التنوين في (ل، ر) بغير غنّة.'],
    idgham_shafawi: ['إدغام شفوي', 'إدغام الميم الساكنة في الميم.'],
    idgham_mutajanisayn: ['إدغام متجانسين', 'إدغام حرفين اتحدا مخرجًا واختلفا صفة.'],
    idgham_mutaqaribayn: ['إدغام متقاربين', 'إدغام حرفين تقاربا مخرجًا وصفة.'],
    iqlab: ['قلب', 'قلب النون الساكنة أو التنوين ميمًا عند الباء مع غنّة.'],
    qalaqah: ['قلقلة', 'اضطراب الحرف عند سكونه في (ق، ط، ب، ج، د).'],
    madda_normal: ['مد طبيعي', 'مدّ بمقدار حركتين.'],
    madda_permissible: ['مد جائز', 'مدّ منفصل أو بدل بمقدار ٢ أو ٤ أو ٦ حركات.'],
    madda_obligatory: ['مد واجب', 'مدّ متصل بمقدار ٤ أو ٥ حركات.'],
    madda_necessary: ['مد لازم', 'مدّ لازم بمقدار ٦ حركات.'],
    ham_wasl: ['همزة وصل', 'تُنطق في الابتداء وتُسقط في الوصل.'],
    laam_shamsiyah: ['لام شمسية', 'اللام لا تُنطق ويُشدّد الحرف بعدها.'],
    slnt: ['حرف لا يُنطق', 'حرف زائد لا يُنطق في الوصل.']
  };

  var state = {
    index: null,
    surah: null,
    settings: Object.assign({ fs: 30, theme: 'cream', tajweed: false, dst: 'auto', method: 'egypt' }, read('settings', {})),
    last: read('last', null),
    loc: read('loc', { lat: 30.4647, lng: 31.1848, name: 'بنها، القليوبية' }),
    view: 'home',
    prayerTimes: null,
    clockTimer: null
  };

  function read(k, d) {
    try { var v = localStorage.getItem('mushaf.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
  }
  function write(k, v) {
    try { localStorage.setItem('mushaf.' + k, JSON.stringify(v)); } catch (e) { }
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  /* ---------- settings ---------- */
  function applySettings() {
    var s = state.settings;
    document.documentElement.style.setProperty('--fs', s.fs + 'px');
    document.body.dataset.theme = s.theme;
    var m = document.querySelector('meta[name=theme-color]');
    if (m) m.setAttribute('content', s.theme === 'night' ? '#0e1315' : '#f3ecdc');
  }

  /* ---------- views ---------- */
  function setView(v) {
    state.view = v;
    document.body.dataset.view = v;
    ['home', 'read', 'prayer'].forEach(function (name) {
      var el = $('#view-' + name);
      if (el) el.hidden = (name !== v);
    });
    $$('#tabbar .tab').forEach(function (t) {
      t.classList.toggle('active', t.dataset.go === v || (v === 'read' && t.dataset.go === 'home'));
    });
    $('#btn-back').hidden = (v !== 'read');
    $('#topbar-title').textContent = v === 'prayer' ? 'مواقيت الصلاة' : 'مصحف المدينة';
    window.scrollTo(0, 0);
  }

  /* ---------- index ---------- */
  function loadIndex() {
    return fetch('data/index.json').then(function (r) { return r.json(); }).then(function (idx) {
      state.index = idx;
      renderSurahs('');
      renderJuz();
      renderResume();
      return idx;
    });
  }

  function renderResume() {
    var card = $('#resume-card');
    if (!state.last || !state.index) { card.hidden = true; return; }
    var s = state.index.surahs.filter(function (x) { return x.n === state.last.s; })[0];
    if (!s) { card.hidden = true; return; }
    $('#resume-surah').textContent = 'سورة ' + s.name;
    $('#resume-ayah').textContent = 'آية ' + ar(state.last.a);
    card.hidden = false;
  }

  function renderSurahs(q) {
    var box = $('#list-surah');
    box.innerHTML = '';
    var nq = q.trim();
    state.index.surahs.forEach(function (s) {
      if (nq && s.name.indexOf(nq) < 0 && String(s.n).indexOf(nq) < 0) return;
      var b = document.createElement('button');
      b.className = 'row';
      b.innerHTML = '<span class="num">' + ar(s.n) + '</span><span class="name">' + esc(s.name) +
        '</span><span class="meta">' + esc(s.type) + ' · ' + ar(s.ayahs) + ' آية</span>';
      b.addEventListener('click', function () { openSurah(s.n); });
      box.appendChild(b);
    });
  }

  function renderJuz() {
    var box = $('#list-juz');
    box.innerHTML = '';
    state.index.juz.forEach(function (j) {
      var s = state.index.surahs.filter(function (x) { return x.n === j.s; })[0];
      var b = document.createElement('button');
      b.className = 'row';
      b.innerHTML = '<span class="num">' + ar(j.n) + '</span><span class="name">الجزء ' + ar(j.n) +
        '</span><span class="meta">' + esc(s ? s.name : '') + ' · آية ' + ar(j.a) + '</span>';
      b.addEventListener('click', function () { openSurah(j.s, j.a); });
      box.appendChild(b);
    });
  }

  /* ---------- mushaf ---------- */
  function openSurah(n, ayah) {
    var cached = state.surah && state.surah.n === n ? state.surah : null;
    var p = cached ? Promise.resolve(cached) : fetch('data/s/' + n + '.json').then(function (r) {
      if (!r.ok) throw new Error('fail');
      return r.json();
    });
    p.then(function (data) {
      state.surah = data;
      renderMushaf(data, ayah);
      setView('read');
      if (ayah) {
        setTimeout(function () {
          var el = document.getElementById('a' + ayah);
          if (el) {
            el.scrollIntoView({ block: 'center' });
            el.classList.add('hl');
            setTimeout(function () { el.classList.remove('hl'); }, 2400);
          }
        }, 60);
      }
    }).catch(function () {
      openSheet('<h3>مش قادر أحمّل السورة</h3><p class="about">اتأكد إن فيه إنترنت، أو نزّل المصحف كامل من الإعدادات للاستخدام بدون نت.</p>');
    });
  }

  function renderMushaf(data, targetAyah) {
    var box = $('#mushaf');
    box.innerHTML = '';
    $('#read-surah-name').textContent = 'سورة ' + data.name;
    var first = data.ayahs[0];
    var lastA = data.ayahs[data.ayahs.length - 1];
    $('#read-surah-meta').textContent = 'الجزء ' + ar(first.j) + ' · صفحة ' + ar(first.p) +
      (lastA.p !== first.p ? ' – ' + ar(lastA.p) : '');
    if (data.n !== 1 && data.n !== 9 && state.index.bismillah) {
      var b = document.createElement('div');
      b.className = 'bismillah';
      b.textContent = state.index.bismillah;
      box.appendChild(b);
    }
    data.ayahs.forEach(function (a) { box.appendChild(buildAyah(a)); });
    $('#btn-prev-surah').disabled = data.n <= 1;
    $('#btn-next-surah').disabled = data.n >= 114;
  }

  function buildAyah(a) {
    var wrap = document.createElement('span');
    wrap.className = 'ayah';
    wrap.id = 'a' + a.n;
    wrap.dataset.a = a.n;
    var words = a.t.split(' ');
    var offsets = [], pos = 0;
    words.forEach(function (w) { offsets.push(pos); pos += w.length + 1; });
    var ranges = state.settings.tajweed ? (a.tj || []) : [];
    var ri = 0;
    words.forEach(function (w, i) {
      var wEl = document.createElement('span');
      wEl.className = 'word';
      wEl.dataset.w = i;
      wEl.dataset.a = a.n;
      var wStart = offsets[i], wEnd = wStart + w.length;
      while (ri < ranges.length && ranges[ri][1] <= wStart) ri++;
      var html = '', cursor = 0, k = ri;
      while (k < ranges.length && ranges[k][0] < wEnd) {
        var s = Math.max(ranges[k][0], wStart) - wStart;
        var e = Math.min(ranges[k][1], wEnd) - wStart;
        if (e > s) {
          if (s > cursor) html += esc(w.slice(cursor, s));
          html += '<span class="tj tj-' + CLS[ranges[k][2]] + '">' + esc(w.slice(s, e)) + '</span>';
          cursor = e;
        }
        k++;
      }
      if (cursor < w.length) html += esc(w.slice(cursor));
      wEl.innerHTML = html || esc(w);
      wrap.appendChild(wEl);
      wrap.appendChild(document.createTextNode(' '));
    });
    var num = document.createElement('span');
    num.className = 'ayah-num';
    num.dataset.a = a.n;
    num.textContent = ar(a.n);
    wrap.appendChild(num);
    return wrap;
  }

  function ayahByNum(n) {
    if (!state.surah) return null;
    return state.surah.ayahs.filter(function (a) { return a.n === n; })[0];
  }

  /* ---------- word / tafsir sheets ---------- */
  function wordRules(a, wordIdx) {
    var words = a.t.split(' ');
    var offsets = [], pos = 0;
    words.forEach(function (w) { offsets.push(pos); pos += w.length + 1; });
    var wStart = offsets[wordIdx], wEnd = wStart + words[wordIdx].length;
    var out = [];
    (a.tj || []).forEach(function (r) {
      if (r[0] < wEnd && r[1] > wStart) {
        var c = CLS[r[2]];
        if (c && out.indexOf(c) < 0) out.push(c);
      }
    });
    return out;
  }

  function openWord(ayahNum, wordIdx) {
    var a = ayahByNum(ayahNum);
    if (!a) return;
    var words = a.t.split(' ');
    var w = words[wordIdx] || '';
    var meaning = null;
    (a.m || []).forEach(function (m) {
      if (wordIdx >= m[0] && wordIdx <= m[1] && !meaning) meaning = m[2];
    });
    var rules = wordRules(a, wordIdx);
    var html = '<div class="word-card">';
    html += '<div class="word-big">' + esc(w) + '</div>';
    if (meaning) {
      html += '<div class="meaning">' + esc(meaning) + '</div>';
    } else {
      html += '<div class="no-meaning">مفيش معنى مسجّل للكلمة دي في كتاب «السراج في بيان غريب القرآن» — يمكنك تشوف تفسير الآية.</div>';
    }
    html += '<div class="ref">سورة ' + esc(state.surah.name) + ' · آية ' + ar(a.n) + '</div>';
    if (rules.length) {
      html += '<div class="rule-box">';
      rules.forEach(function (r) {
        html += '<div><b>' + RULES[r][0] + '</b> — ' + RULES[r][1] + '</div>';
      });
      html += '</div>';
    }
    html += '<button class="btn-primary" data-tafsir="' + a.n + '">التفسير الميسر للآية</button>';
    html += '</div>';
    openSheet(html);
  }

  function openTafsir(n) {
    var a = ayahByNum(n);
    if (!a) return;
    var html = '<div class="tafsir-sheet">';
    html += '<h3>سورة ' + esc(state.surah.name) + ' · آية ' + ar(a.n) + '</h3>';
    html += '<div class="ayah-text">' + esc(a.t) + '</div>';
    html += '<div class="tafsir-text">' + esc(a.tf || 'لا يوجد تفسير مسجّل لهذه الآية.') + '</div>';
    html += '<div class="src">المصدر: التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف.</div>';
    html += '</div>';
    openSheet(html);
  }

  /* ---------- sheet ---------- */
  function openSheet(html) {
    $('#sheet-body').innerHTML = html;
    $('#sheet').hidden = false;
    $('#overlay').hidden = false;
    document.body.style.overflow = 'hidden';
    var t = $('#sheet-body [data-tafsir]');
    if (t) t.addEventListener('click', function () { closeSheet(); setTimeout(function () { openTafsir(+t.dataset.tafsir); }, 180); });
  }
  function closeSheet() {
    $('#sheet').hidden = true;
    $('#overlay').hidden = true;
    document.body.style.overflow = '';
  }

  /* ---------- settings sheet ---------- */
  function openSettings() {
    var s = state.settings;
    var html = '<h3>الإعدادات</h3>';
    html += '<div class="setting-block"><h4>حجم الخط</h4><div class="fs-row">' +
      '<input type="range" id="rng-fs" min="22" max="52" step="2" value="' + s.fs + '">' +
      '<span id="fs-val">' + s.fs + '</span></div>' +
      '<div class="fs-preview" id="fs-preview">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div></div>';
    html += '<div class="setting-block"><h4>خلفية الورق</h4><div class="swatches">' +
      ['cream|كريمي', 'sepia|بيج', 'green|أخضر', 'night|ليلي'].map(function (x) {
        var k = x.split('|')[0], l = x.split('|')[1];
        return '<button class="swatch sw-' + k + (s.theme === k ? ' sel' : '') + '" data-theme="' + k + '">' + l + '</button>';
      }).join('') + '</div></div>';
    html += '<div class="setting-block"><h4>التجويد</h4>' +
      '<div class="toggle-row"><span>تلوين أحكام التجويد</span>' +
      '<label class="switch"><input type="checkbox" id="chk-tajweed"' + (s.tajweed ? ' checked' : '') + '><span class="track"></span></label></div>' +
      '<div class="hint">لما تدوس على كلمة ملوّنة يظهر الحكم مع معناها.</div></div>';
    html += '<div class="setting-block"><h4>بدون إنترنت</h4>' +
      '<button class="btn-line" id="btn-offline">تحميل المصحف كامل للاستخدام بدون نت</button>' +
      '<div class="hint" id="offline-status">المصحف بيتحمّل سورة سورة وأنت بتقرأ، وبيتخزن على جهازك.</div></div>';
    html += '<div class="setting-block"><h4>عن التطبيق</h4><div class="about">' +
      '<b>نص المصحف:</b> الرسم العثماني (مصحف المدينة — حفص عن عاصم) من الموسوعة القرآنية quranpedia.net، إصدار 2026-12-16.<br>' +
      '<b>التفسير:</b> التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف.<br>' +
      '<b>معاني الكلمات:</b> السراج في بيان غريب القرآن — د. محمد بن عبد العزيز الخضيري، مكتبة الملك فهد الوطنية.<br>' +
      '<b>التجويد:</b> تلوين أحكام التجويد من بيانات quran.com.<br>' +
      '<b>الخط:</b> Uthmanic Hafs (KFGQPC).</div></div>';
    openSheet(html);

    var rng = $('#rng-fs');
    rng.addEventListener('input', function () {
      state.settings.fs = +rng.value;
      $('#fs-val').textContent = rng.value;
      applySettings();
      write('settings', state.settings);
    });
    $$('.swatch').forEach(function (b) {
      b.addEventListener('click', function () {
        state.settings.theme = b.dataset.theme;
        $$('.swatch').forEach(function (x) { x.classList.toggle('sel', x === b); });
        applySettings();
        write('settings', state.settings);
      });
    });
    $('#chk-tajweed').addEventListener('change', function (e) {
      state.settings.tajweed = e.target.checked;
      write('settings', state.settings);
      if (state.surah) renderMushaf(state.surah);
    });
    $('#btn-offline').addEventListener('click', downloadAll);
  }

  function downloadAll() {
    var st = $('#offline-status');
    var done = 0, failed = 0;
    function next(i) {
      if (i > 114) {
        st.textContent = failed ? ('تم تحميل ' + ar(done) + ' سورة، وفشل ' + ar(failed) + '. جرّب تاني.') : 'تم تحميل المصحف كامل ✅';
        return;
      }
      st.textContent = 'جارٍ التحميل… ' + ar(i) + ' / ' + ar(114);
      fetch('data/s/' + i + '.json').then(function (r) {
        if (!r.ok) throw 0;
        return r.json();
      }).then(function () { done++; }).catch(function () { failed++; })
        .then(function () { next(i + 1); });
    }
    next(1);
  }

  /* ---------- prayer ---------- */
  function offsetHours() {
    var d = state.settings.dst;
    if (d === 'summer') return 3;
    if (d === 'winter') return 2;
    return -new Date().getTimezoneOffset() / 60;
  }

  function localNow() {
    var off = offsetHours();
    return new Date(Date.now() + off * 3600 * 1000);
  }

  function renderClock() {
    var n = localNow();
    var h = n.getUTCHours(), m = n.getUTCMinutes(), s = n.getUTCSeconds();
    var t12 = h % 12 === 0 ? 12 : h % 12;
    var ampm = h < 12 ? 'ص' : 'م';
    $('#clock-time').textContent = t12 + ':' + PrayerTimes.pad(m) + ' ' + ampm;
    var days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    $('#clock-date').textContent = days[n.getUTCDay()] + ' ' + n.getUTCDate() + ' ' + months[n.getUTCMonth()] + ' ' + n.getUTCFullYear();
    try {
      $('#clock-hijri').textContent = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura',
        { day: 'numeric', month: 'long', year: 'numeric' }).format(n);
    } catch (e) { $('#clock-hijri').textContent = ''; }
    updatePrayerState(n, h + m / 60 + s / 3600);
  }

  function computePrayer() {
    var n = localNow();
    var d = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()));
    state.prayerTimes = PrayerTimes.compute(d, {
      lat: state.loc.lat, lng: state.loc.lng, tz: offsetHours(), method: state.settings.method
    });
    var mth = PrayerTimes.methods.filter(function (x) { return x.id === state.settings.method; })[0];
    $('#prayer-place').textContent = state.loc.name;
    $('#prayer-method-label').textContent = mth ? mth.name : '';
    var list = $('#prayer-list');
    list.innerHTML = '';
    state.prayerTimes.forEach(function (p) {
      var li = document.createElement('li');
      li.dataset.k = p.key;
      li.innerHTML = '<span>' + p.name + '</span><span class="t">' + PrayerTimes.fmt(p.hours) + '</span>';
      list.appendChild(li);
    });
  }

  function updatePrayerState(n, nowH) {
    if (!state.prayerTimes) return;
    var next = null;
    for (var i = 0; i < state.prayerTimes.length; i++) {
      if (state.prayerTimes[i].hours > nowH) { next = state.prayerTimes[i]; break; }
    }
    var box = $('#next-prayer');
    if (!next) {
      box.textContent = 'باقي على فجر بكرة ' + countdown(state.prayerTimes[0].hours + 24 - nowH);
    } else {
      box.textContent = 'باقي على ' + next.name + ' ' + countdown(next.hours - nowH) + ' · ' + PrayerTimes.fmt(next.hours);
    }
    $$('#prayer-list li').forEach(function (li) { li.classList.remove('now'); });
    for (var j = state.prayerTimes.length - 1; j >= 0; j--) {
      if (state.prayerTimes[j].hours <= nowH) {
        var el = $('#prayer-list li[data-k="' + state.prayerTimes[j].key + '"]');
        if (el) el.classList.add('now');
        break;
      }
    }
  }

  function countdown(hours) {
    var total = Math.max(0, Math.round(hours * 3600));
    var h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
    return (h ? h + ' س ' : '') + m + ' د ' + s + ' ث';
  }

  function openPrayer() {
    setView('prayer');
    computePrayer();
    renderClock();
    if (!state.clockTimer) state.clockTimer = setInterval(renderClock, 1000);
  }

  function locate() {
    if (!navigator.geolocation) { alert('المتصفح مش بيدعم تحديد الموقع.'); return; }
    $('#btn-locate').textContent = '…';
    navigator.geolocation.getCurrentPosition(function (pos) {
      state.loc = { lat: pos.coords.latitude, lng: pos.coords.longitude, name: 'موقعي الحالي' };
      write('loc', state.loc);
      computePrayer(); renderClock();
      $('#btn-locate').textContent = 'موقعي الحالي';
    }, function () {
      $('#btn-locate').textContent = 'موقعي الحالي';
      alert('مش قادر أحدد موقعك. اتأكد من إذن الموقع في المتصفح.');
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 600000 });
  }

  /* ---------- last read ---------- */
  var saveTimer = null;
  function trackLastRead() {
    if (state.view !== 'read' || !state.surah) return;
    var ayahs = $$('#mushaf .ayah');
    if (!ayahs.length) return;
    var top = $('#topbar').getBoundingClientRect().bottom + 8;
    var best = ayahs[0];
    for (var i = 0; i < ayahs.length; i++) {
      var r = ayahs[i].getBoundingClientRect();
      if (r.bottom > top + 40) { best = ayahs[i]; break; }
    }
    var n = +best.dataset.a;
    if (!state.last || state.last.s !== state.surah.n || state.last.a !== n) {
      state.last = { s: state.surah.n, a: n };
      write('last', state.last);
      renderResume();
    }
  }

  /* ---------- wiring ---------- */
  function wire() {
    $('#mushaf').addEventListener('click', function (e) {
      var num = e.target.closest('.ayah-num');
      if (num) { openTafsir(+num.dataset.a); return; }
      var w = e.target.closest('.word');
      if (w) openWord(+w.dataset.a, +w.dataset.w);
    });

    $('#overlay').addEventListener('click', closeSheet);
    $('#btn-settings').addEventListener('click', openSettings);
    $('#btn-index').addEventListener('click', function () {
      setView('home');
      $('#index-tabs').scrollIntoView({ block: 'start' });
    });
    $('#btn-back').addEventListener('click', function () { setView('home'); });
    $('#resume-card').addEventListener('click', function () {
      if (state.last) openSurah(state.last.s, state.last.a);
    });
    $('#btn-prev-surah').addEventListener('click', function () {
      if (state.surah && state.surah.n > 1) openSurah(state.surah.n - 1);
    });
    $('#btn-next-surah').addEventListener('click', function () {
      if (state.surah && state.surah.n < 114) openSurah(state.surah.n + 1);
    });

    $$('#index-tabs .seg').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#index-tabs .seg').forEach(function (x) { x.classList.toggle('active', x === b); });
        var tab = b.dataset.tab;
        $('#list-surah').hidden = tab !== 'surah';
        $('#list-juz').hidden = tab !== 'juz';
        $('#surah-search-wrap').hidden = tab !== 'surah';
      });
    });
    $('#surah-search').addEventListener('input', function (e) { renderSurahs(e.target.value); });

    $$('#tabbar .tab').forEach(function (t) {
      t.addEventListener('click', function () {
        var go = t.dataset.go;
        if (go === 'home') { setView('home'); }
        else if (go === 'prayer') { openPrayer(); }
        else { openSettings(); }
      });
    });

    $$('.dst-switch .seg').forEach(function (b) {
      b.addEventListener('click', function () {
        state.settings.dst = b.dataset.dst;
        write('settings', state.settings);
        $$('.dst-switch .seg').forEach(function (x) { x.classList.toggle('sel', x === b); x.classList.toggle('active', x === b); });
        computePrayer(); renderClock();
      });
    });

    var sel = $('#sel-method');
    PrayerTimes.methods.forEach(function (m) {
      var o = document.createElement('option');
      o.value = m.id; o.textContent = m.name;
      sel.appendChild(o);
    });
    sel.value = state.settings.method;
    sel.addEventListener('change', function () {
      state.settings.method = sel.value;
      write('settings', state.settings);
      computePrayer(); renderClock();
    });
    $('#btn-locate').addEventListener('click', locate);

    window.addEventListener('scroll', function () {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(trackLastRead, 350);
    }, { passive: true });

    // dst segmented initial state
    $$('.dst-switch .seg').forEach(function (x) {
      var on = x.dataset.dst === state.settings.dst;
      x.classList.toggle('active', on);
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    applySettings();
    wire();
    setView('home');
    loadIndex().then(function () {
      if (state.last) renderResume();
    });
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () { });
    }
    // hidden shortcut: ?s=2&a=255
    var q = new URLSearchParams(location.search);
    if (q.get('s')) openSurah(+q.get('s'), q.get('a') ? +q.get('a') : null);
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
