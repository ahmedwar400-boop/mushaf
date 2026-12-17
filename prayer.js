/* أوقات الصلاة — حساب فلكي محلي (طريقة PrayTimes) */
(function (global) {
  var DEG = Math.PI / 180;
  function sin(d) { return Math.sin(d * DEG); }
  function cos(d) { return Math.cos(d * DEG); }
  function tan(d) { return Math.tan(d * DEG); }
  function arcsin(x) { return Math.asin(x) / DEG; }
  function arccos(x) { return Math.acos(x) / DEG; }
  function arctan2(y, x) { return Math.atan2(y, x) / DEG; }
  function fixAngle(a) { a = a - 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; }
  function fixHour(a) { a = a - 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; }

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
    var e = 23.439 - 0.00000036 * D;
    var RA = fixHour(arctan2(cos(e) * sin(L), cos(L)) / 15);
    var eqt = q / 15 - RA;
    var decl = arcsin(sin(e) * sin(L));
    return { decl: decl, eqt: eqt };
  }

  var METHODS = [
    { id: 'egypt', name: 'الهيئة المصرية العامة للمساحة', fajr: 19.5, isha: 17.5 },
    { id: 'mwl', name: 'رابطة العالم الإسلامي', fajr: 18, isha: 17 },
    { id: 'umm', name: 'أم القرى — مكة المكرمة', fajr: 18.5, ishaMinutes: 90 },
    { id: 'karachi', name: 'جامعة العلوم الإسلامية — كراتشي', fajr: 18, isha: 18 },
    { id: 'isna', name: 'الجمعية الإسلامية لأمريكا الشمالية', fajr: 15, isha: 15 },
    { id: 'dubai', name: 'الهيئة العامة للشؤون الإسلامية — دبي', fajr: 18.2, isha: 18.2 },
    { id: 'kuwait', name: 'الكويت', fajr: 18, isha: 17.5 },
    { id: 'qatar', name: 'قطر', fajr: 18, ishaMinutes: 90 },
    { id: 'singapore', name: 'سنغافورة', fajr: 20, isha: 18 },
    { id: 'turkey', name: 'تركيا', fajr: 18, isha: 17 }
  ];

  function compute(date, opts) {
    var lat = opts.lat, lng = opts.lng, tz = opts.tz;
    var method = METHODS.filter(function (m) { return m.id === opts.method; })[0] || METHODS[0];
    var jd = julian(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()) - lng / (15 * 24);

    function midDay(t) { return fixHour(12 - sunPosition(jd + t).eqt); }
    function sunAngleTime(angle, t, ccw) {
      var decl = sunPosition(jd + t).decl;
      var noon = midDay(t);
      var x = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
      if (x > 1) x = 1; if (x < -1) x = -1;
      var dt = (1 / 15) * arccos(x);
      return noon + (ccw ? -dt : dt);
    }
    function asrTime(factor, t) {
      var decl = sunPosition(jd + t).decl;
      var angle = -arctan2(1, factor + tan(Math.abs(lat - decl)));
      return sunAngleTime(angle, t, false);
    }

    var shift = tz - lng / 15;
    var times = {
      fajr: sunAngleTime(method.fajr, 5 / 24, true) + shift,
      sunrise: sunAngleTime(0.833, 6 / 24, true) + shift,
      dhuhr: midDay(12 / 24) + shift,
      asr: asrTime(1, 13 / 24) + shift,
      maghrib: sunAngleTime(0.833, 18 / 24, false) + shift,
      isha: method.ishaMinutes ? 0 : sunAngleTime(method.isha, 18 / 24, false) + shift
    };
    if (method.ishaMinutes) { times.isha = times.maghrib + method.ishaMinutes / 60; }

    var labels = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
    var out = [];
    ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(function (k) {
      out.push({ key: k, name: labels[k], hours: fixHour(times[k]) });
    });
    return out;
  }

  /* 12 ساعة بصيغة عربية: 5:12 م — أرقام غربية كما هو معتمد في التطبيق */
  function fmt(hours) {
    var total = Math.round(hours * 60);
    var h = Math.floor(total / 60) % 24, m = total % 60;
    if (h < 0) h += 24;
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + pad(m) + ' ' + (h < 12 ? 'ص' : 'م');
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  global.PrayerTimes = { methods: METHODS, compute: compute, fmt: fmt, pad: pad };
})(typeof window !== 'undefined' ? window : globalThis);
