/* ===== الذكر الحكيم — app ===== */
(function () {
  'use strict';

  /* v485: كل ملفات البيانات بتتطلب برقم النسخة (?v=) — أي تصحيح في البيانات يوصل فورًا
     بدل ما المتصفح أو CDN يخدموا نسخة قديمة لثواني أو دقايق. */
  var ASSET_V = '505';
  var _fetch = (typeof window !== 'undefined' && window.fetch) ? window.fetch.bind(window) : null;
  function dfetch(u, o) {
    if (typeof u === 'string' && u.indexOf('data/') === 0) u += (u.indexOf('?') >= 0 ? '&' : '?') + 'v=' + ASSET_V;
    return _fetch(u, o);
  }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* حكم المد المحسوب من الموضع ← اسم قاعدة العرض */
  /* التلوين للمدود الفرعية بس: بدل/متصل/منفصل/لازم. الطبيعي واللين والعارض في البطاقة بس */
  /* v545: ألوان المدود زي كتالوج tajweed4u بالظبط — الأصلي كله ذهبي (طبيعي/بدل/عوض/صلة صغرى)،
     والفرعي أحمر (متصل/منفصل/صلة كبرى/عارض للسكون/لين)، واللازم أحمر غامق */
  /* هل الحكم ده من أحكام النون والميم (بتتأثر بالتنوين) */
  function kcls0(id) {
    var c = CLS[id] || '';
    return /^(ghunnah|ikhafa|idgham|iqlab|izhar)/.test(c) && c !== 'izhar_mutlaq' && c !== 'izhar_fawatih';
  }
  var MADD_CLASS = {
    tabiei: 'madda_normal', badal: 'madda_badal',
    munfasil: 'madda_permissible', arid: 'madda_permissible', lin: 'madda_permissible',
    muttasil: 'madda_obligatory', lazim: 'madda_necessary', farq: 'madda_necessary'
  };
  /* v518: مدّ الفرق — همزة استفهام دخلت على همزة وصل في «ال» فأُبدلت همزة الوصل ألفًا ممدودة
     ست حركات فرقًا بين الاستفهام والخبر. مواضعه ستة في ثلاث كلمات:
     ءَآلذَّكَرَيۡنِ (الأنعام ١٤٣، ١٤٤) · ءَآللَّهُ (يونس ٥٩، النمل ٥٩) · ءَآلۡآنَ (يونس ٥١، ٩١).
     العلامة في الرسم: همزة ثم ألف عليها مدّة ثم لام التعريف بلا حركة على لامها. */
  var FARQ_PFX = '\u0621\u064E\u0627\u0653';
  function isFarqWord(w) {
    if (!w || w.indexOf(FARQ_PFX) !== 0) return false;
    var j = FARQ_PFX.length;
    while (j < w.length && isMarkCh(w[j])) j++;
    if (w[j] !== '\u0644') return false;
    var k = j + 1, vowel = false;
    while (k < w.length && isMarkCh(w[k])) {
      if (w[k] === '\u064E' || w[k] === '\u064F' || w[k] === '\u0650') vowel = true;
      k++;
    }
    return !vowel;   /* «ءَآلِهَةً» لامها مكسورة فمش مدّ فرق */
  }

  var ARABIC_LETTERS = '\u0621\u0622\u0623\u0624\u0625\u0626\u0627\u0628\u0629\u062A\u062B\u062C\u062D\u062E\u062F\u0630\u0631\u0632\u0633\u0634\u0635\u0636\u0637\u0638\u0639\u063A\u0641\u0642\u0643\u0644\u0645\u0646\u0647\u0648\u0649\u064A';
  var CLS = ['', 'ghunnah', 'ikhafa', 'ikhafa_shafawi', 'idgham_ghunnah', 'idgham_wo_ghunnah',
    'idgham_shafawi', 'idgham_mutajanisayn', 'idgham_mutaqaribayn', 'iqlab', 'qalaqah',
    'madda_normal', 'madda_permissible', 'madda_obligatory', 'madda_necessary',
    'ham_wasl', 'laam_shamsiyah', 'slnt', 'izhar', 'izhar_mutlaq', 'izhar_fawatih'];

  /* v421: مفاتيح الألوان اللي بتتلوّن فعلاً في الصفحة — من غير تسميات بطاقة الكلمة المكرّرة */
  var TJ_LEGEND = ['ghunnah', 'ikhafa', 'ikhafa_shafawi', 'idgham_ghunnah', 'idgham_wo_ghunnah',
    'idgham_shafawi', 'idgham_mutajanisayn', 'idgham_mutaqaribayn', 'izhar_halqi', 'iqlab', 'qalaqah',
    'madda_normal', 'madda_badal', 'madda_permissible', 'madda_obligatory', 'madda_necessary',
    'ham_wasl', 'laam_shamsiyah', 'slnt', 'izhar_mutlaq', 'izhar_fawatih'];

  var RULES = {
    ghunnah: ['غنة', 'غنّة بمقدار حركتين عند النون أو الميم المشدّدة.'],
    ikhafa: ['إخفاء النون', 'إخفاء النون الساكنة أو التنوين عند حروف الإخفاء، مع غنّة بمقدار حركتين.'],
    ikhafa_shafawi: ['إخفاء شفوي', 'إخفاء الميم الساكنة عند الباء مع غنّة بمقدار حركتين.'],
    izhar_shafawi: ['إظهار شفوي', 'إظهار الميم الساكنة عند أي حرف غير الباء والميم، من غير غنّة.'],
    idgham_ghunnah: ['إدغام بغنة', 'إدغام النون الساكنة أو التنوين في (ي، ن، م، و) مع غنّة بمقدار حركتين.'],
    idgham_wo_ghunnah: ['إدغام بدون غنة', 'إدغام النون الساكنة أو التنوين في (ل، ر) بغير غنّة. المرجع هنا كتب التجويد (تحفة الأطفال) — نص كتالوج الموقع في هذا البند فيه خطأ مطبعي بيقول «بغنة»، والصواب بغير غنّة.'],
    idgham_shafawi: ['إدغام شفوي', 'إدغام الميم الساكنة في الميم.'],
    izhar_halqi: ['إظهار حلقي', 'إظهار النون الساكنة أو التنوين عند حروف الحلق (ء، هـ، ع، ح، غ، خ) بغير غنّة.'],
    izhar_mutlaq: ['إظهار مطلق', 'إذا وقعت النون الساكنة قبل حرف من حروف الإدغام (يرملون) في كلمة واحدة وجب إظهارها ولا يجوز إدغامها؛ خوفًا من الالتباس بالمضاعف، ولأنها لم تتقيد بحلق ولا شفة سُمّي مطلقًا. ولم يقع في القرآن إلا في أربع كلمات: الدنيا، بنيان، صنوان، قنوان. المصادر: وزارة الأوقاف المصرية — أحكام النون الساكنة والتنوين (awkafonline.gov.eg/content-sections/116/4995)، الفريد في فن التجويد ج١ (دار القرآن الكريم — الكويت)، إسلام ويب فتوى ٥٤٨٧٨ (islamweb.net/ar/fatwa/54878).'],
    izhar_fawatih: ['إظهار فواتح السور', 'نون «يسٓ» و«نٓ» حرف هجاء لا حرف مبنى، فحقهما الفصل عمّا بعدهما (انفصال حكمي)، فتظهر النون عند واو «وَٱلْقُرْءَانِ» و«وَٱلْقَلَمِ» وصلاً كما تظهر وقفًا — على رواية حفص من طريق الشاطبية. والإدغام بغنة وجه من طريق طيبة النشر لا من الشاطبية. المصادر: مصحف التجويد الملون (surahquran.com/mushaf-tajweed-36-page-1.html)، القول السديد في علم التجويد (alsunniah.com/book/4801/44).'],
    idgham_mutajanisayn: ['إدغام متجانسين', 'إدغام حرفين اتحدا مخرجًا واختلفا صفة.'],
    idgham_mutaqaribayn: ['إدغام متقاربين', 'إدغام حرفين تقاربا مخرجًا أو صفة أو فيهما معًا، ومنه اللام في الراء «قُل رَّبِّ». المرجع هنا كتب التجويد: تحفة الأطفال (البيت ٣١) والجزرية — كتالوج الموقع يحصره في القاف في الكاف واللام الشمسية، وهو أضيق من تعريف المتون.'],
    /* v542: بند زيادة على مخطط tajweed4u — يظهر في بطاقة الكلمة بس، من غير تلوين على الصفحة */
    idgham_mutamathilayn: ['إدغام متماثلين', 'إدغام حرفين اتحدا مخرجًا وصفة (اتفاق الحرفين لفظًا)، فإن كان الأول ساكنًا فهو المتماثلان الصغير. المصدر: المقدمة الجزرية — باب المتماثلين، وتحفة الأطفال — البيت ٣٠، ووزارة الأوقاف المصرية — المثلان والمتقاربان والمتجانسين.'],
    madda_ewad: ['مدّ العوض', 'إذا وقفتَ على كلمة آخرها تنوين منصوب بُدِّل التنوين ألفًا فتُمدّ حركتين عوضًا عن التنوين، ويسقط التنوين وصلاً. المصدر: المقدمة الجزرية — باب المد والقصر، والوجيز في علم التجويد.'],
    iqlab: ['إقلاب النون', 'إقلاب النون الساكنة أو التنوين ميمًا عند الباء، مع غنّة بمقدار حركتين.'],
    qalaqah: ['قلقلة', 'اضطراب الحرف عند سكونه في (ق، ط، ب، ج، د).'],
    madda_normal: ['مدّ طبيعي', 'مدّ أصلي حركتان، لا يتوقف على همز ولا سكون.', 'حركتان، وصلاً ووقفًا، لا يزيد ولا ينقص.'],
    madda_permissible: ['مدّ جائز منفصل', 'حرف مدّ في آخر الكلمة والهمزة في أول الكلمة التالية (والعارض للسكون واللين وقفًا يأخذ اللون نفسه).', 'المنفصل: ٤ أو ٥ حركات، ومقداره أصغر من المتصل أو يساويه (والقصر حركتان وجه من طريق طيبة النشر). والعارض للسكون واللين وقفًا: ٢ أو ٤ أو ٦ حركات.'],
    madda_obligatory: ['مدّ واجب متصل', 'حرف مدّ والهمزة بعده في الكلمة نفسها، ولا يجوز قصره.', '٤ أو ٥ حركات وجوبًا، ومقداره أكبر من المنفصل أو يساويه.'],
    madda_lazim_kalimi: ['المد اللازم الكلمي', 'حرف مدّ بعده سكون لازم أو حرف مشدّد في كلمة واحدة: مثقل إذا أُدغم الحرف المشدّد (أَتُحَٰٓجُّوٓنِّي · وَلَا ٱلضَّآلِّينَ)، ومخفف إذا كان السكون أصليًا بغير إدغام (ءَآلۡآنَ).', '٦ حركات وجوبًا، وصلاً ووقفًا.'],
    madda_lazim_harfi: ['المد اللازم الحرفي', 'حرف مدّ في حرف هجاء مقطوع من فواتح السور: مثقل إذا أُدغم آخر حرف الهجاء فيما بعده (الٓمٓ · المصٓ)، ومخفف إذا لم يُدغم (يسٓ · نٓ · حمٓ).', '٦ حركات وجوبًا، وصلاً ووقفًا.'],
    madda_necessary: ['مدّ لازم (ومنه مدّ الفرق)', 'مدّ لازم بمقدار ٦ حركات، ومدّ الفرق مثله ست حركات (ءَآلذَّكَرَيۡنِ · ءَآللَّهُ · ءَآلۡآنَ).', '٦ حركات وجوبًا، وصلاً ووقفًا.'],
    madda_none: ['مدّ طبيعي ولين وعارض', 'تُذكر في بطاقة الكلمة فقط من غير تلوين في الصفحة.', 'الطبيعي حركتان، والعارض للسكون واللين وقفًا ٢ أو ٤ أو ٦ حركات.'],
    madda_badal: ['مدّ بدل', 'همزة قبل حرف المد في الكلمة نفسها، حركتان عند حفص.', 'حركتان، ومنه مدّ العوض: حركتان وقفًا.'],
    /* أحكام المد بعد حسابها من موضع الكلمة — كل شريحة حكم واحد */
    tabiei: ['مدّ طبيعي', 'مدّ أصلي لا يقوم الحرف إلا به، حركتان.'],
    badal: ['مدّ بدل', 'همزة قبل حرف المد في الكلمة نفسها: حركتان عند حفص، وكذلك مدّ العوض (التنوين الموقوف عليه) حركتان.'],
    munfasil: ['مدّ منفصل', 'حرف مدّ في آخر الكلمة والهمزة في أول الكلمة التالية: ٤ أو ٥ حركات جوازًا، والقصر حركتان وجه من طريق طيبة النشر لا من الشاطبية.'],
    muttasil: ['مدّ متصل', 'حرف مدّ والهمزة بعده في الكلمة نفسها: ٤ أو ٥ حركات وجوبًا، ويجوز ٦ إذا وقف على الهمزة المتطرفة (حفص من الشاطبية)، ولا يجوز قصره.'],
    lazim: ['مدّ لازم', 'حرف مدّ بعده سكون لازم أو حرف مشدّد: ٦ حركات.'],
    farq: ['مدّ الفرق', 'همزة استفهام دخلت على همزة وصل في «ال» فأُبدلت ألفًا ممدودة ٦ حركات، فرقًا بين الاستفهام والخبر. مواضعه ستة: ءَآلذَّكَرَيۡنِ · ءَآللَّهُ · ءَآلۡآنَ.'],
    silah_sughra: ['مد الصلة الصغرى', 'هاء الضمير للمفرد الغائب المذكر بين حرفين متحركين وليس بعدها همز: تُبدل الضمة واوًا والكسرة ياءً وتُمدّ حركتين، وتلحق بالمدّ الطبيعي.'],
    silah_kubra: ['مد الصلة الكبرى', 'هاء الضمير للمفرد الغائب المذكر بعدها همز: تُبدل الضمة واوًا والكسرة ياءً وتُمدّ ٤ أو ٥ حركات، وتلحق بالمدّ المنفصل.'],
    arid: ['مدّ عارض للسكون', 'حرف مدّ في آخر الكلمة الموقوف عليها، والسكون عارض بسبب الوقف: ٢ أو ٤ أو ٦ حركات، وكلها جائزة عند الوقف — والتوسط والإشباع هما الأصلان، والقصر مع الحدر.'],
    lin: ['مدّ لين', 'حرف لين (و أو ي ساكنان بعد فتح) في كلمة موقوف عليها: ٢ أو ٤ أو ٦ حركات، وكلها جائزة عند الوقف — والتوسط والإشباع هما الأصلان، والقصر مع الحدر.'],
    ham_wasl: ['همزة وصل', 'تُنطق في الابتداء وتُسقط في الوصل.'],
    laam_shamsiyah: ['لام شمسية', 'اللام لا تُنطق ويُشدّد الحرف بعدها.'],
    slnt: ['حرف لا يُنطق', 'حرف زائد لا يُنطق في الوصل.']
  };


  /* v549: حكم حفص عن عاصم (من طريق الشاطبية) هو المقدَّم في كل بطاقة —
     بيتعرض أول سطر، وبعده تفصيل باقي القراءات والوجوه كتفصيل ثانوي */
  var HAFS = {
    ghunnah: 'غنّة بمقدار حركتين في النون والميم المشدّدتين.',
    ikhafa: 'إخفاء النون الساكنة والتنوين عند حروف الإخفاء، مع غنّة حركتين.',
    ikhafa_shafawi: 'إخفاء الميم الساكنة عند الباء، مع غنّة حركتين.',
    izhar_shafawi: 'إظهار الميم الساكنة عند غير الميم والباء، بغير غنّة.',
    izhar_halqi: 'إظهار النون الساكنة والتنوين عند حروف الحلق، بغير غنّة.',
    idgham_ghunnah: 'إدغام النون الساكنة والتنوين في (ي ن م و) مع غنّة حركتين.',
    idgham_wo_ghunnah: 'إدغام النون الساكنة والتنوين في (ل ر) بغير غنّة.',
    idgham_shafawi: 'إدغام الميم الساكنة في الميم مع غنّة حركتين.',
    iqlab: 'قلب النون الساكنة والتنوين ميمًا عند الباء، مع غنّة حركتين.',
    qalaqah: 'قلقلة حروف (قُطْبُ جَدٍّ) عند سكونها، وأوضحها عند الوقف.',
    madda_normal: 'مدّ حركتين وصلاً ووقفًا.', tabiei: 'مدّ حركتين وصلاً ووقفًا.',
    madda_badal: 'مدّ حركتين.', badal: 'مدّ حركتين.',
    madda_ewad: 'مدّ حركتين وقفًا على المنوّن المنصوب.',
    silah_sughra: 'مدّ هاء الضمير حركتين بين متحركين.',
    silah_kubra: 'مدّ هاء الضمير ٤ أو ٥ حركات إذا بعدها همز.',
    madda_obligatory: 'مدّ ٤ أو ٥ حركات وجوبًا، ولا يجوز قصره.', muttasil: 'مدّ ٤ أو ٥ حركات وجوبًا، ولا يجوز قصره.',
    madda_permissible: 'مدّ ٤ أو ٥ حركات، والقصر حركتان وجه من طريق طيبة لا من الشاطبية.', munfasil: 'مدّ ٤ أو ٥ حركات، والقصر حركتان وجه من طريق طيبة لا من الشاطبية.',
    arid: '٢ أو ٤ أو ٦ حركات وقفًا، وكلها جائزة.',
    lin: '٢ أو ٤ أو ٦ حركات وقفًا، وكلها جائزة.',
    madda_necessary: '٦ حركات وصلاً ووقفًا.', lazim: '٦ حركات وصلاً ووقفًا.',
    madda_lazim_kalimi: '٦ حركات وصلاً ووقفًا، مثقلًا كان أو مخففًا.',
    madda_lazim_harfi: '٦ حركات وصلاً ووقفًا في فواتح السور.',
    farq: '٦ حركات في المواضع الستة (ءَآلذَّكَرَيْنِ · ءَآللَّهُ · ءَآلْآنَ).',
    idgham_mutamathilayn: 'يُدغم حفص المتماثلين إذا كان الأول ساكنًا، نحو (ٱضْرِب بِّعَصَاكَ).',
    idgham_mutajanisayn: 'يُدغم حفص في الخمسة الواجبة: تاء التأنيث في الطاء، والطاء في التاء، وتاء التأنيث في الدال، والدال في التاء، والذال في الظاء؛ وفي (يَلْهَث ذَّٰلِكَ) و(ٱرْكَب مَّعَنَا) الإدغام هو المروي من الشاطبية ويجوز الإظهار. والكبير والمطلق إظهار.',
    idgham_mutaqaribayn: 'يُظهر حفص المتقاربين، وله سكتة لطيفة على (بَلْ رَانَ)؛ وإدغام اللام في الراء لغيره من القراء.',
    izhar_mutlaq: 'يُظهر حفص النون في الأربع كلمات: الدُّنْيَا · بُنْيَان · صِنْوَان · قِنْوَان.',
    izhar_fawatih: 'يُظهر حفص نون (يسٓ) و(نٓ) وصلاً ووقفًا.',
    ham_wasl: 'تُنطق همزة الوصل في الابتداء وتُسقط في الوصل.',
    laam_shamsiyah: 'اللام الشمسية لا تُنطق ويُشدّد الحرف بعدها.',
    slnt: 'حرف زائد لا يُنطق في الوصل.'
  };

  var RECITERS = [
    { id: 'husary', name: 'محمود خليل الحصري', dir: 'Husary_128kbps' },
    { id: 'minshawy', name: 'محمد صديق المنشاوي (مرتل)', dir: 'Minshawy_Murattal_128kbps' },
    { id: 'minshawy_mj', name: 'محمد صديق المنشاوي (مجود)', dir: 'Minshawy_Mujawwad_192kbps' },
    { id: 'basit', name: 'عبد الباسط عبد الصمد (مرتل)', dir: 'Abdul_Basit_Murattal_192kbps' },
    { id: 'basit_mj', name: 'عبد الباسط عبد الصمد (مجود)', dir: 'Abdul_Basit_Mujawwad_128kbps' },
    { id: 'sudais', name: 'عبد الرحمن السديس', dir: 'Abdurrahmaan_As-Sudais_192kbps' },
    { id: 'shuraym', name: 'سعود الشريم', dir: 'Saood_ash-Shuraym_128kbps' },
    { id: 'maher', name: 'ماهر المعيقلي', dir: 'MaherAlMuaiqly128kbps' },
    { id: 'alafasy', name: 'مشاري العفاسي', dir: 'Alafasy_128kbps' },
    { id: 'ayyoub', name: 'محمد أيوب', dir: 'Muhammad_Ayyoub_128kbps' },
    { id: 'shaatree', name: 'أبو بكر الشاطري', dir: 'Abu_Bakr_Ash-Shaatree_128kbps' },
    { id: 'dussary', name: 'ياسر الدوسري', dir: 'Yasser_Ad-Dussary_128kbps' },
    { id: 'qatami', name: 'ناصر القطامي', dir: 'Nasser_Alqatami_128kbps' },
    { id: 'banna', name: 'محمود علي البنا', dir: 'mahmoud_ali_al_banna_32kbps' }
  ];

  var state = {
    index: null,
    surah: null,
    settings: Object.assign({ fs: 30, theme: 'cream', tajweed: true, tafkhim: true, tjTap: true, dst: 'auto', method: 'egypt', reciter: 'husary', font: 'hafs', layout: 'calm', mode: 'scroll', counter: true, viewer: 'text', tafsir: 'moyassar', tjLegend: true, adhkarReminder: false, remMorning: '06:30', remEvening: '18:00' }, read('settings', {})),
    last: read('last', null),
    loc: read('loc', { lat: 30.4647, lng: 31.1848, name: 'بنها، القليوبية' }),
    view: 'home',
    prayerTimes: null,
    clockTimer: null,
    khatma: read('khatma', null),
    khatmas: read('khatmas', []),
    activeKhatma: read('activeKhatma', null),
    duas: null,
    azkar: null,
    dhikr: null,
    hadith: null,
    mutun: null,
    makharij: null,
    ghazawat: null,
    futuhat: null,
    qurra: null,
    anbiya: null,
    sahaba: null,
    mutunView: {text: null, bab: null},
    ayahIndex: null,
    moreIndex: null,
    azkarCounts: read('azkarCounts', {}),
    quiz: null,
    quizTypes: null,
    quizRun: null,
    quizStats: read('quizStats', { right: 0, wrong: 0 }),
    quizMistakes: read('quizMistakes', []),
    quizFilter: { type: '', grp: '', j: 0, s: 0, n: 20 }
  };

  /* ---------- v349: أي إشارة لآية تبقى قابلة للضغط وتفتح المصحف على الآية ---------- */
  function toLatin(s) {
    return String(s).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  }
  function suraNoByName(nm) {
    if (!nm || !state.index || !state.index.surahs) return 0;
    var t = String(nm).replace(/^سورة\s+/, '').replace(/^و/, '').trim();
    var bare = t.replace(/^ال/, '');
    var found = 0;
    state.index.surahs.forEach(function (s) {
      if (found) return;
      var n1 = String(s.name).trim(), n2 = n1.replace(/^ال/, '');
      if (t === n1 || t === n2 || bare === n2 || bare === n1) found = s.n;
    });
    return found;
  }
  function ayahBtn(sn, an, label) {
    if (!sn || !an) return esc(label || '');
    return '<button class="ayah-go" data-go-s="' + sn + '" data-go-a="' + an + '">' + esc(label || (sn + ':' + ar(an))) + '</button>';
  }
  /* يحوّل نصًّا فيه إشارات آيات زي «البقرة ٣١–٣٧، الأعراف ١١» إلى أزرار تفتح المصحف */
  function ayahRefs(text) {
    if (!text) return '';
    var parts = String(text).split('،');
    return parts.map(function (seg) {
      var raw = seg.trim();
      var trail = (raw.match(/[.؛!]+$/) || [''])[0];
      raw = raw.replace(/[.؛!]+$/, '').trim();
      var m = raw.match(/(?:^|\s)([^\d]+?)\s+([\d٠-٩]+)(?:\s*[–\-]\s*([\d٠-٩]+))?\s*$/);
      if (!m) return esc(seg);
      var nm = m[1].trim(), a1 = parseInt(toLatin(m[2]), 10), a2 = m[3] ? parseInt(toLatin(m[3]), 10) : 0;
      var sn = suraNoByName(nm);
      if (!sn) return esc(seg);
      var lbl = nm + ' ' + ar(a1) + (a2 ? '–' + ar(a2) : '');
      return ' ' + ayahBtn(sn, a1, lbl) + trail;
    }).join('،').replace(/^،\s*/, '');
  }
  /* إشارات زي [التحريم: 4] أو [الأحزاب: 37] */
  function bracketRefs(html) {
    return String(html).replace(/\[([^\[\]:\d]{2,20})\s*:\s*([\d٠-٩]+)\]/g, function (all, nm, an) {
      var sn = suraNoByName(nm);
      if (!sn) return all;
      var n = parseInt(toLatin(an), 10);
      return '[' + ayahBtn(sn, n, nm + ': ' + ar(n)) + ']';
    });
  }
  function read(k, d) {
    try { var v = localStorage.getItem('mushaf.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
  }
  function write(k, v) {
    try { localStorage.setItem('mushaf.' + k, JSON.stringify(v)); } catch (e) { }
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function toAr(s) { return String(s).replace(/[0-9]/g, function (d) { return ARD[+d]; }); }
  /* v403: أرقام المصحف (الآيات/السور/الصفحات/الأجزاء/الأرباع) لاتينية زي ما أحمد طلب.
     الأرقام العربية باقية في النصوص والشرح (مقادير المد، أرقام الأبيات والصفحات في المصادر). */
  function ar(n) {
    return String(n);
  }
  /* v403: اتشال تحويل الأرقام لعربية بالكامل. كان فيه مراقب DOM بيحوّل أي رقم لاتيني
     لأرقام هندية (٤) وده اللي كان بيخلّي أرقام الآيات عربية. دلوقتي الأرقام بتتكتب زي ما هي
     وقت الرسم — ومفيش مراقب DOM خالص (أحسن للأداء كمان). */
  function arabize(root) { /* معطّل بقرار المستخدم: الأرقام تفضل لاتينية */ }
  function watchDigits() { /* مفيش تحويل أرقام — شيلنا المراقب */ }

  /* ---------- settings ---------- */
  var FONTS = {
    hafs: { name: 'خط المصحف (مجمع الملك فهد)', css: '"QuranHafs"' },
    amiri: { name: 'أميري قرآن', css: '"AmiriQuran"' },
    naskh: { name: 'نسخ (Noto Naskh)', css: '"NotoNaskh"' }
  };
  var LAYOUTS = {
    calm: { name: 'مريح', lh: 2.15, ws: '0.04em' },
    compact: { name: 'مضغوط', lh: 1.85, ws: '0.02em' },
    wide: { name: 'واسع', lh: 2.6, ws: '0.08em' },
    page: { name: 'صفحة مطبوعة', lh: 2.35, ws: '0.14em' }
  };

  /* مفاتيح ألوان التجويد تحت الصفحة — اختيارية ومحفوظة */
  /* v544: المفتاح بقى مطابق لمخطط tajweed4u — إدغام الشفوي/المتجانسين/المتقاربين، والإظهار،
     والصلة الصغرى والكبرى، ومدّ البدل زي ما هو في كتالوجهم */
  /* v545: المفتاح = كتالوج tajweed4u حرفيًا (٢٨ بندًا بترتيبهم وتسمياتهم وألوانهم) */
  var TJ_CATALOG = [
    ['izhar_halqi', 'إظهار النون', 'tj-izhar_halqi'],
    ['idgham_ghunnah', 'إدغام بغنة', 'tj-idgham_ghunnah'],
    ['idgham_wo_ghunnah', 'إدغام بدون غنة', 'tj-idgham_wo_ghunnah'],
    ['iqlab', 'إقلاب النون', 'tj-iqlab'],
    ['ikhafa', 'إخفاء النون', 'tj-ikhafa'],
    ['ikhafa_shafawi', 'إخفاء شفوي', 'tj-ikhafa_shafawi'],
    ['idgham_shafawi', 'إدغام شفوي', 'tj-idgham_shafawi'],
    ['izhar_shafawi', 'إظهار شفوي', 'tj-izhar_shafawi'],
    ['ghunnah', 'النون والميم المشددتان', 'tj-ghunnah'],
    ['qalaqah', 'القلقلة', 'tj-qalaqah'],
    ['tf_always', 'الحروف المفخمة دائمًا', 'tf-legend'],
    ['tf_alef', 'الألف المفخمة', 'tf-legend'],
    ['tf_ra', 'الراء المفخمة', 'tf-legend'],
    ['tf_ghalala', 'لام لفظ الجلالة', 'tf-legend'],
    ['idgham_mutamathilayn', 'المتماثلين', 'tj-idgham_mutamathilayn'],
    ['idgham_mutajanisayn', 'المتجانسين', 'tj-idgham_mutajanisayn'],
    ['idgham_mutaqaribayn', 'المتقاربين', 'tj-idgham_mutaqaribayn'],
    ['madda_normal', 'مد طبيعي', 'tj-madda_normal'],
    ['madda_badal', 'مد البدل', 'tj-madda_badal'],
    ['madda_ewad', 'مد العوض', 'tj-madda_ewad'],
    ['silah_sughra', 'مد الصلة الصغرى', 'tj-silah_sughra'],
    ['madda_obligatory', 'مد واجب متصل', 'tj-madda_obligatory'],
    ['madda_permissible', 'مد جائز منفصل', 'tj-madda_permissible'],
    ['silah_kubra', 'مد الصلة الكبرى', 'tj-silah_kubra'],
    ['madda_lazim_kalimi', 'المد اللازم الكلمي', 'tj-madda_necessary'],
    ['madda_lazim_harfi', 'المد اللازم الحرفي', 'tj-madda_necessary'],
    ['arid', 'المد العارض للسكون', 'tj-madda_permissible'],
    ['lin', 'مد اللين', 'tj-madda_permissible']
  ];
  /* v545: أحكام عندنا ومش في كتالوج tajweed4u — بتتشال من المفتاح ومن التلوين، وشرحها يفضل في البطاقة */
  var TJ_NOCOLOR = { ham_wasl: 1, laam_shamsiyah: 1, slnt: 1, izhar_mutlaq: 1, izhar_fawatih: 1 };
  var TJ_KEYS = TJ_CATALOG.map(function (it) { return it[0]; });


  /* ===== التفخيم والترقيق: لون واحد للمفخم فقط، والمرقق بلون النص ===== */
  var TF_ISTILA = '\u062E\u0635\u0636\u063A\u0637\u0642\u0638'; /* خ ص ض غ ط ق ظ */
  var V_FATHA = '\u064E', V_DAMMA = '\u064F', V_KASRA = '\u0650', V_SUKUN = '\u0652', V_SHADDA = '\u0651';
  function tfBase(w) { return w.replace(/[\u064B-\u0652\u0670\u0653-\u0655\u06D6-\u06ED\u0640]/g, ''); }
  function tfVowel(w, i) {
    for (var j = i + 1; j < w.length; j++) {
      var c = w[j];
      if (c === V_FATHA || c === V_DAMMA || c === V_KASRA) return c;
      if (c === V_SUKUN || c === '\u06E1' || c === '\u06DF' || c === '\u06E2') return V_SUKUN; /* السكون في النص ده مكتوب ۡ (U+06E1) */
      if (c === '\u064B' || c === '\u064C' || c === '\u064D') return c;
      if (!isMarkCh(c)) return '';
    }
    return '';
  }
  function tfPrev(w, i) { for (var j = i - 1; j >= 0; j--) { if (!isMarkCh(w[j])) return j; } return -1; }
  function tfNext(w, i) { for (var j = i + 1; j < w.length; j++) { if (!isMarkCh(w[j])) return j; } return -1; }
  /* هل الحرف في الموضع i مفخم؟ (نرجع true فقط لو متأكدين؛ غير كده بلون النص) */
  function tfIsTafkhim(w, i, prevWord, nextWord) {
    var c = w[i];
    /* الغنة في الإخفاء تتبع الحرف الذي بعدها: تفخم قبل ص ض ط ظ ق */
    if (c === '\u0646') {
      /* نون ساكنة فقط: الإخفاء الحقيقي قبل ص ض ط ظ ق. والميم الساكنة إخفاؤها شفوي قبل الباء بس */
      var gv = tfVowel(w, i);
      if (gv === V_SUKUN || gv === '') { /* السكون قد يكون بلا علامة (مِن) */
        var gn = tfNext(w, i), gl = '';
        if (gn >= 0) gl = w[gn];
        else if (nextWord) { var nw = nextWord.replace(/^[\u06D6-\u06ED]+/, ''); for (var q = 0; q < nw.length; q++) { if (!isMarkCh(nw[q])) { gl = nw[q]; break; } } }
        if (gl && '\u0635\u0636\u0637\u0638\u0642'.indexOf(gl) >= 0) return true;
      }
    }
    if (TF_ISTILA.indexOf(c) >= 0) return true;
    if (c === '\u0631') { /* راء */
      var v = tfVowel(w, i);
      if (v === V_FATHA || v === V_DAMMA) return true;
      if (v === V_KASRA) return false;
      var p = tfPrev(w, i), pv = p < 0 ? '' : tfVowel(w, p);
      if (pv === V_FATHA || pv === V_DAMMA) return true;
      if (pv === V_KASRA) {
        var n = tfNext(w, i);
        if (n >= 0 && TF_ISTILA.indexOf(w[n]) >= 0 && tfVowel(w, n) !== V_KASRA) return true;
        return false;
      }
      if (p >= 0 && (pv === '' || pv === V_SUKUN)) { /* راء ساكنة بعد حرف ساكن: ننظر حركة ما قبل الساكن */
        var p2 = tfPrev(w, p), pv2 = p2 < 0 ? '' : tfVowel(w, p2);
        if (pv2 === V_FATHA || pv2 === V_DAMMA) return true;
      }
      return false;
    }
    if (c === '\u0627' || c === '\u0670') { /* ألف المد تتبع ما قبلها */
      var pa = tfPrev(w, i);
      return pa >= 0 && TF_ISTILA.indexOf(w[pa]) >= 0;
    }
    if (c === '\u0644') { /* لام لفظ الجلالة */
      var bare = tfBase(w);
      if (bare === '\u0671\u0644\u0644\u0647' || bare === '\u0627\u0644\u0644\u0647' || bare === '\u0671\u0644\u0644\u0647\u0645' || bare === '\u0627\u0644\u0644\u0647\u0645') {
        var nx = tfNext(w, i);
        if (nx >= 0 && w.slice(i, nx).indexOf(V_SHADDA) >= 0) { /* اللام المشددة */
          var pw = prevWord || '';
          var pi = tfPrev(pw, pw.length);
          var pvw = pi < 0 ? '' : tfVowel(pw, pi);
          return pvw === V_FATHA || pvw === V_DAMMA;
        }
      }
      return false;
    }
    return false;
  }
  /* v551: المدّ الطبيعي بيتلوّن ذهبي زي tajweed4u — كان بيتساب أسود في أغلب المواضع
     لأن بيانات التلوين بترمّز مواضع قليلة. بنحسبه من النص: حرف مدّ ساكن بحركة مناسبة،
     وليس بعده همزة في نفس الكلمة (متصل) ولا سكون/شدّة (لازم)، وما هوش متلوّن أصلًا. */
  function tjNaturalMadd(wEl, w, nextWord, isLastWord) {
    var idxs = [];
    for (var i = 0; i < w.length; i++) {
      var c = w[i];
      if (c !== '\u0627' && c !== '\u0622' && c !== '\u0649' && c !== '\u0648' && c !== '\u064A') continue;
      var p = i - 1;
      if (p < 0 || !isMarkCh(w[p])) continue;
      var pm = '', q = p;
      while (q >= 0 && isMarkCh(w[q])) { pm = w[q] + pm; q--; }
      var ok = false;
      if (c === '\u0627' || c === '\u0622' || c === '\u0649') ok = /[\u064E\u064B]/.test(pm);
      else if (c === '\u0648') ok = /[\u064F\u064C]/.test(pm);
      else ok = /[\u0650\u064D]/.test(pm);
      if (!ok) continue;
      var m = '', k2 = i + 1;
      while (k2 < w.length && isMarkCh(w[k2])) { m += w[k2]; k2++; }
      if (/[\u064E\u064F\u0650\u064B-\u064D]/.test(m)) continue;
      if (/[\u0651\u0652]/.test(m)) continue;
      var nx = k2 < w.length ? w[k2] : '';
      var HZ2 = '\u0621\u0623\u0625\u0624\u0626\u0622';
      if (nx && HZ2.indexOf(nx) >= 0) { idxs.push([i, 'tj-madda_obligatory']); continue; }   /* متصل: أحمر */
      if (!nx) {
        /* آخر الكلمة: وقف على آخر الآية = عارض، وبعده همزة = منفصل — الاتنين أحمر */
        var nf = '';
        if (nextWord) { for (var nq = 0; nq < nextWord.length; nq++) { if (!isMarkCh(nextWord[nq])) { nf = nextWord[nq]; break; } } }
        if (isLastWord || (nf && HZ2.indexOf(nf) >= 0)) { idxs.push([i, 'tj-madda_permissible']); continue; }
      }
      idxs.push([i, 'tj-madda_normal']);
    }
    if (!idxs.length) return;
    var nodes = [], tw = document.createTreeWalker(wEl, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) nodes.push(n);
    var pos = 0;
    nodes.forEach(function (node) {
      var t = node.nodeValue, start = pos;
      pos += t.length;
      if (node.parentNode && node.parentNode.closest && node.parentNode.closest('.tj')) return;
      var hits = [];
      for (var ti = 0; ti < idxs.length; ti++) {
        var gi = idxs[ti][0];
        if (gi >= start && gi < start + t.length) hits.push([gi - start, idxs[ti][1]]);
      }
      if (!hits.length) return;
      var frag = document.createDocumentFragment(), cur = 0;
      hits.forEach(function (hit) {
        var li = hit[0];
        var end = li + 1;
        while (end < t.length && isMarkCh(t[end])) end++;
        if (li > cur) frag.appendChild(document.createTextNode(t.slice(cur, li)));
        var sp = document.createElement('span');
        sp.className = 'tj ' + hit[1];
        sp.textContent = t.slice(li, end);
        frag.appendChild(sp);
        cur = end;
      });
      if (cur < t.length) frag.appendChild(document.createTextNode(t.slice(cur)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  /* v545: تلوين حرف أو علامة جوه كلمة مرسومة، من غير أي تغيير في النص */
  function tjWrapRangeNode(node, idx, len, cls) {
    var r = document.createRange();
    try { r.setStart(node, idx); r.setEnd(node, idx + len); } catch (e) { return false; }
    var sp = document.createElement('span');
    sp.className = 'tj ' + cls;
    try { r.surroundContents(sp); } catch (e) { return false; }
    return true;
  }
  function tjWrapFirstLetter(wEl, letter) {
    var tw = document.createTreeWalker(wEl, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      var idx = n.nodeValue.indexOf(letter);
      if (idx < 0) continue;
      /* الحرف لو متلوّن بحكم تاني (إدغام بغنة/إخفاء/إقلاب) ما نضيفش عليه لون تاني */
      var pa = n.parentNode, busy = false;
      while (pa && pa !== wEl) {
        if (pa.className && /(^|\s)tj(-|\s|$)/.test(pa.className)) { busy = true; break; }
        pa = pa.parentNode;
      }
      if (busy) continue;
      return tjWrapRangeNode(n, idx, 1, 'tj-idgham_mutamathilayn');
    }
    return false;
  }
  /* يلفّ آخر حرف في الكلمة (مع علاماته) بلون حكم معيّن */
  function tjWrapLastLetterIn(wEl, cls) {
    var tw = document.createTreeWalker(wEl, NodeFilter.SHOW_TEXT, null), n, best = null, bestIdx = -1;
    while ((n = tw.nextNode())) {
      for (var i = n.nodeValue.length - 1; i >= 0; i--) {
        if (!isMarkCh(n.nodeValue[i])) { best = n; bestIdx = i; break; }
      }
    }
    if (!best) return false;
    var len = best.nodeValue.length - bestIdx;
    return tjWrapRangeNode(best, bestIdx, len, cls);
  }
  function tjWrapLastTanween(wEl) {
    var tw = document.createTreeWalker(wEl, NodeFilter.SHOW_TEXT, null), n, best = null, bestIdx = -1;
    while ((n = tw.nextNode())) {
      for (var q = n.nodeValue.length - 1; q >= 0; q--) {
        var c = n.nodeValue[q];
        if (c === '\u064B' || c === '\u08F0') { best = n; bestIdx = q; break; }
        if (!isMarkCh(c)) break;
      }
      if (best) break;
    }
    if (!best) return false;
    return tjWrapRangeNode(best, bestIdx, 1, 'tj-madda_ewad');
  }
  function tfWrap(wEl, word, prevWord, nextWord) {
    if (!state.settings || !state.settings.tafkhim) return;
    if (wEl.querySelector('.sajda-mark')) return;
    var nodes = [], walk = function (n) {
      for (var i = 0; i < n.childNodes.length; i++) {
        var ch = n.childNodes[i];
        if (ch.nodeType === 3) nodes.push(ch); else if (ch.nodeType === 1 && ch.tagName !== 'SPAN') walk(ch);
        else if (ch.nodeType === 1) nodes.push(ch);
      }
    };
    /* نلفّ داخل النصوص فقط، وأي span موجود (تلوين تجويد) نعديه زي ما هو */
    var texts = [];
    (function collect(n) {
      for (var i = 0; i < n.childNodes.length; i++) {
        var ch = n.childNodes[i];
        if (ch.nodeType === 3) texts.push(ch);
        else if (ch.nodeType === 1 && !/sajda-mark/.test(ch.className || '')) collect(ch);
      }
    })(wEl);
    texts.forEach(function (t) {
      var s = t.nodeValue, out = '', open = false;
      for (var i = 0; i < s.length; i++) {
        var c = s[i];
        if (isMarkCh(c)) { out += c; continue; }
        var on = tfIsTafkhim(s, i, prevWord, nextWord);
        if (on && !open) { out += '<span class="tf">'; open = true; }
        else if (!on && open) { out += '</span>'; open = false; }
        out += c;
      }
      if (open) out += '</span>';
      if (out !== s) {
        var sp = document.createElement('span');
        sp.innerHTML = out;
        t.parentNode.replaceChild(sp, t);
      }
    });
  }

  /* لام لفظ الجلالة المشددة (تفخّم أو ترقّق حسب حركة ما قبلها) */
  function tfAllahLam(word, i) {
    var bare = tfBase(word);
    if (bare === '\u0671\u0644\u0644\u0647' || bare === '\u0627\u0644\u0644\u0647' || bare === '\u0671\u0644\u0644\u0647\u0645' || bare === '\u0627\u0644\u0644\u0647\u0645') {
      var nx = tfNext(word, i);
      return nx >= 0 && word.slice(i, nx).indexOf(V_SHADDA) >= 0;
    }
    return false;
  }
  /* v358: سبب التفخيم/الترقيق لكل حرف، مع مصدره من المتون المحققة */
  var TF_SRC_ISTILA = 'الجزرية، باب اللامات، بيت ٤٤؛ سرحان، ص٩٣؛ الفريد، ص٥٥';
  var TF_SRC_RA = 'الجزرية، باب الراءات، بيت ٤٠–٤١؛ سرحان، ص٩٧–٩٨؛ المختصر في التجويد، ص٦١؛ الفريد، ص٥٥';
  var TF_SRC_LAM = 'الجزرية، باب اللامات، بيت ٤٣؛ سرحان، ص٩٦؛ الفريد، ص٥٥';
  var TF_SRC_ALEF = 'الجزرية، باب الترقيق، بيت ٣٣؛ سرحان، ص٩٥؛ المختصر في التجويد، ص٦١؛ الفريد، ص٥٥';
  var TF_SRC_GHUN = 'سرحان، ص٩٣';
  function tfFatLike(v) { return v === V_FATHA || v === '\u064B'; }
  function tfDamLike(v) { return v === V_DAMMA || v === '\u064C'; }
  function tfLetterRule(w, i, prevWord, nextWord) {
    var c = w[i], v, p, pv, n, p2, pv2;
    /* نون ساكنة مخفاة قبل حرف استعلاء → غنة مفخمة */
    if (c === '\u0646') {
      var gv = tfVowel(w, i);
      if (gv === V_SUKUN || gv === '') {
        var gn = tfNext(w, i), gl = '';
        if (gn >= 0) gl = w[gn];
        else if (nextWord) { var nw = nextWord.replace(/^[\u06D6-\u06ED]+/, ''); for (var q = 0; q < nw.length; q++) { if (!isMarkCh(nw[q])) { gl = nw[q]; break; } } }
        if (gl && '\u0635\u0636\u0637\u0638\u0642'.indexOf(gl) >= 0) {
          return { k: 'g', why: 'نون ساكنة مخفاة قبل حرف استعلاء، فالغنة تُفخَّم تبعًا له', src: TF_SRC_GHUN };
        }
      }
    }
    if (TF_ISTILA.indexOf(c) >= 0) {
      return { k: 't', why: 'حرف استعلاء (خ ص ض غ ط ق ظ)، والاستعلاء يمنع الترقيق', src: TF_SRC_ISTILA };
    }
    if (c === '\u0631') {
      v = tfVowel(w, i);
      if (tfFatLike(v)) return { k: 't', why: 'راء مفتوحة أو بعدها تنوين فتح', src: TF_SRC_RA };
      if (tfDamLike(v)) return { k: 't', why: 'راء مضمومة أو بعدها تنوين ضم', src: TF_SRC_RA };
      if (v === V_KASRA) return { k: 'q', why: 'راء مكسورة، والراء تُرقَّق إذا كُسرت', src: TF_SRC_RA };
      p = tfPrev(w, i); pv = p < 0 ? '' : tfVowel(w, p);
      if (tfFatLike(pv)) return { k: 't', why: 'راء ساكنة قبلها فتح', src: TF_SRC_RA };
      if (tfDamLike(pv)) return { k: 't', why: 'راء ساكنة قبلها ضم', src: TF_SRC_RA };
      if (pv === V_KASRA) {
        n = tfNext(w, i);
        if (n >= 0 && TF_ISTILA.indexOf(w[n]) >= 0 && tfVowel(w, n) !== V_KASRA) {
          return { k: 't', why: 'راء ساكنة بعد كسر، بعدها حرف استعلاء غير مكسور — حالة مستثناة', src: TF_SRC_RA };
        }
        return { k: 'q', why: 'راء ساكنة بعد كسر أصلي', src: TF_SRC_RA };
      }
      if (p >= 0 && (pv === '' || pv === V_SUKUN)) {
        p2 = tfPrev(w, p); pv2 = p2 < 0 ? '' : tfVowel(w, p2);
        if (tfFatLike(pv2)) return { k: 't', why: 'راء ساكنة بعد حرف ساكن قبله فتح', src: TF_SRC_RA };
        if (tfDamLike(pv2)) return { k: 't', why: 'راء ساكنة بعد حرف ساكن قبله ضم', src: TF_SRC_RA };
      }
      return null;
    }
    if (c === '\u0627' || c === '\u0670') {
      p = tfPrev(w, i);
      if (p >= 0 && TF_ISTILA.indexOf(w[p]) >= 0) {
        return { k: 't', why: 'ألف المد تتبع ما قبلها، وسبقها حرف استعلاء', src: TF_SRC_ALEF };
      }
      return { k: 'q', why: 'ألف المد تتبع ما قبلها، وسبقها حرف مستفل', src: TF_SRC_ALEF };
    }
    if (c === '\u0644' && tfAllahLam(w, i)) {
      var pw = prevWord || '';
      var pi = tfPrev(pw, pw.length);
      var pvw = pi < 0 ? '' : tfVowel(pw, pi);
      if (tfFatLike(pvw) || tfDamLike(pvw)) return { k: 't', why: 'لام لفظ الجلالة بعد فتح أو ضم', src: TF_SRC_LAM };
      return { k: 'q', why: 'لام لفظ الجلالة بعد كسر', src: TF_SRC_LAM };
    }
    return null;
  }

  /* حكم التفخيم والترقيق للكلمة كلها — بيتعرض في بطاقة الكلمة */
  function tfWordVerdict(word, prevWord, nextWord) {
    var out = { taf: [], raq: [], ghun: false, items: [] };
    if (!word) return out;
    var seen = {};
    for (var i = 0; i < word.length; i++) {
      var c = word[i];
      if (isMarkCh(c)) continue;
      var r = tfLetterRule(word, i, prevWord, nextWord);
      if (!r) continue;
      if (r.k === 'g') { out.ghun = true; }
      var key = c + r.k;
      if (seen[key]) continue;
      seen[key] = 1;
      if (r.k === 't') out.taf.push(c); else if (r.k === 'q') out.raq.push(c);
      out.items.push({ l: c, k: r.k, why: r.why, src: r.src });
    }
    return out;
  }

  function applySilah() {
    var on = state.settings.silah === true;
    if (document.body) document.body.classList.toggle('silah-on', on);
  }

  function applyTajweed(on) {
    state.settings.tajweed = !!on;
    write('settings', state.settings);
    var b = $('#btn-tj');
    if (b) { b.classList.toggle('active', state.settings.tajweed); b.setAttribute('aria-pressed', state.settings.tajweed ? 'true' : 'false'); }
    var tb = $('#tab-tj');
    if (tb) { tb.classList.toggle('on', !!state.settings.tajweed); tb.setAttribute('aria-pressed', state.settings.tajweed ? 'true' : 'false'); }
    var chk = $('#chk-tajweed');
    if (chk) chk.checked = state.settings.tajweed;
    if (state.settings.mode === 'scroll') { if (state.surah) renderMushaf(state.surah); }
    else if (state.page) { openPage(state.page); }
    renderTjLegend();
  }

  function renderTjLegend() {
    var el = $('#tj-legend');
    if (!el) return;
    var s = state.settings;
    if (!s.tajweed || s.tjLegend === false) {
      el.hidden = true; el.innerHTML = '';
      document.body.classList.remove('tj-legend-on');
      return;
    }
    document.body.classList.add('tj-legend-on');
    /* v545: المفتاح = كتالوج tajweed4u بالظبط، بنفس الترتيب والتسميات والألوان */
    var html = '<span class="tj-legend-t">مفاتيح الألوان</span>';
    TJ_CATALOG.forEach(function (it) {
      if (it[0].indexOf('tf_') === 0 && !s.tafkhim) return;
      html += '<span class="tj-legend-i"><i class="' + it[2] + '">■</i>' + it[1] + '</span>';
    });
    html += '<button class="tj-legend-x" id="tj-legend-hide">إخفاء</button>';
    el.innerHTML = html;
    el.hidden = false;
    var b = $('#tj-legend-hide');
    if (b) b.addEventListener('click', function () {
      state.settings.tjLegend = false;
      write('settings', state.settings);
      renderTjLegend();
    });
  }

  var THEME_VARS = {
    cream: { '--bg': '#f3ecdc', '--paper': '#fbf6ea', '--ink': '#241f18', '--card': '#fffaf0', '--line': '#e4d8bf' },
    sepia: { '--bg': '#e2cba4', '--paper': '#f2e3c7', '--ink': '#2b2014', '--card': '#f7ecd8', '--line': '#d3ba90' },
    greenl: { '--bg': '#8fc9d8', '--paper': '#b6dfe8', '--ink': '#09232a', '--card': '#c4e7ee', '--line': '#74b6c8' },
    green: { '--bg': '#b3d99e', '--paper': '#d0ecbe', '--ink': '#18261a', '--card': '#dff2d2', '--line': '#9fcc89' },
    greend: { '--bg': '#63b0c8', '--paper': '#8fc9d8', '--ink': '#081e24', '--card': '#a3d5e2', '--line': '#4f9db5' },
    night: { '--bg': '#0e1315', '--paper': '#141a1d', '--ink': '#e7e1cf', '--card': '#182023', '--line': '#263033' },
    mushaf: { '--bg': '#fafcfc', '--paper': '#ffffff', '--ink': '#1f2422', '--card': '#ffffff', '--line': '#e3e9e9' },
    turquoise: { '--bg': '#a8ddd6', '--paper': '#c9ece7', '--ink': '#0c2a28', '--card': '#d8f2ee', '--line': '#8fcdc6' },
    honey: { '--bg': '#e9c97f', '--paper': '#f3dfae', '--ink': '#2a1f08', '--card': '#f7e8c4', '--line': '#d9b76b' },
    wine: { '--bg': '#6b1638', '--paper': '#7d2044', '--ink': '#f7e9e2', '--card': '#7a1e42', '--line': '#8b2f52' },
    blue: { '--bg': '#1e3f70', '--paper': '#264a7d', '--ink': '#e9eef8', '--card': '#24456f', '--line': '#35598c' }
  };
  function applySettings() {
    var s = state.settings;
    /* وضع واحد فقط الآن: التمرير الرأسي — أي وضع تقليب محفوظ قديم يتحول تلقائيًا */
    if (s.mode !== 'scroll') { s.mode = 'scroll'; write('settings', s); }
    var f = FONTS[s.font] || FONTS.hafs;
    var l = LAYOUTS[s.layout] || LAYOUTS.calm;
    document.documentElement.style.setProperty('--qfont', f.css);
    document.documentElement.style.setProperty('--lh', l.lh);
    document.documentElement.style.setProperty('--ws', l.ws);
    document.documentElement.style.setProperty('--fs', s.fs + 'px');
    document.body.dataset.theme = s.theme;
    var TV = THEME_VARS[s.theme] || THEME_VARS.cream;
    for (var tv in TV) { if (TV.hasOwnProperty(tv)) document.documentElement.style.setProperty(tv, TV[tv]); }
    document.body.dataset.layout = s.layout || 'calm';
    applyThemeColor();
    renderTjLegend();
    applyDhikrBg();
    applyCardsBg();
    applyWaqf();
  }

  /* ---------- v264: طريقة العرض (نص مع التجويد / صور صفحات المصحف) — من الإعدادات ومن هيدر الفهرس ---------- */
  function syncViewerUI() {
    var v = (state.settings.viewer === 'image') ? 'image' : 'text';
    $$('[data-viewer]').forEach(function (b) {
      var on = (b.dataset.viewer === v);
      b.classList.toggle('active', on);   /* أزرار الإعدادات */
      b.classList.toggle('sel', on);      /* كروت الفهرس */
      if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function setViewerMode(mode, go) {
    state.settings.viewer = (mode === 'image') ? 'image' : 'text';
    write('settings', state.settings);
    syncViewerUI();
    if (go === false) return;
    if (state.settings.viewer === 'image') {
      openPageViewer(read('lastImgPage', read('lastPage', 1)) || 1);
    } else if (state.surah) {
      renderMushaf(state.surah, null);
      setView('read');
    } else if (state.last && state.last.s) {
      openSurah(state.last.s, state.last.a || 1);
    } else {
      openSurah(1, 1);
    }
  }
  function wireViewCards() {
    $$('#view-cards [data-viewer]').forEach(function (b) {
      b.addEventListener('click', function () { setViewerMode(b.dataset.viewer); });
    });
    syncViewerUI();
  }

  /* ---------- views ---------- */
  function on(sel, fn) {
    var el = document.querySelector(sel);
    if (el) el.addEventListener('click', fn);
    return el;
  }

  var histGuard = false;
  function setView(v) {
    if (v === 'read') { try { _failShown = false; } catch (e) { } try { watchRender(); } catch (e) { } }
    if (!histGuard && v !== state.view) {
      /* v255: كل شاشة ليها مدخل تاريخ — الرجوع بيرجع خطوة جوّه التطبيق */
      try { history.pushState({ v: v }, ''); } catch (e) { }
    }
    state.view = v;
    document.body.dataset.view = v;
    ['home', 'tajweed', 'index', 'search', 'read', 'prayer', 'khatma', 'azkar', 'dhikr', 'daily', 'plate', 'mutun', 'makharij', 'anbiya', 'ghazawat', 'futuhat', 'sahaba', 'qurra', 'quiz', 'waqf', 'sources', 'umrah', 'ramadan', 'ayahart', 'calendar'].forEach(function (name) {
      var el = $('#view-' + name);
      if (el) el.hidden = (name !== v);
    });
    $$('#tabbar .tab').forEach(function (t) {
      if (t.id === 'tab-tj') return;
      t.classList.toggle('active',
        v === 'index' ? t.dataset.go === 'fihris'
          : v === 'read' ? t.dataset.go === 'index'
            : v === 'dhikr' ? t.dataset.go === 'azkar'
              : t.dataset.go === v);
    });
    $('#btn-back').hidden = (v !== 'read');
    /* صور الصفحات: نبدّل بين نص المصحف وصفحاته */
    var pgv = $('#pageview'), msh = $('#mushaf');
    if (pgv && msh) {
      var imgMode = (v === 'read' && state.settings.viewer === 'image');
      pgv.hidden = !imgMode;
      msh.hidden = imgMode;
      document.body.classList.toggle('pgmode', imgMode);
      if (imgMode && state.page) syncPageHead(state.page);
    }
    /* صفحة فهرس المصحف نظيفة: بدون أيقونة التجويد وبدون زر الفهرس */
    var cleanIndex = (v === 'index');
    /* أيقونة الفهرس اتشالت من الشريط العلوي خلاص — الفهرس بقى في الشريط السفلي */
    var bi = $('#btn-index'), bt = $('#btn-tj');
    if (bi) bi.hidden = true;
    if (bt) bt.hidden = cleanIndex;
    var TITLES = { tajweed: 'علم التجويد', dhikr: 'الأذكار', index: 'فهرس المصحف', search: 'بحث', prayer: 'مواقيت الصلاة', khatma: 'الورد والختمة', azkar: 'الأذكار', daily: 'رسائل الأدعية', plate: 'لوحة المخارج', calendar: 'التقويم', waqf: 'الوقف والابتداء', mutun: 'متون التجويد', makharij: 'مخارج الحروف وصفاتها', ghazawat: 'غزوات الرسول ﷺ', futuhat: 'الفتوحات الإسلامية', qurra: 'القرّاء والرواة', anbiya: 'الأنبياء عليهم السلام', sahaba: 'الصحابة والتابعون رضوان الله عليهم', quiz: 'اختبار الحفظ', sources: 'المصادر والتراخيص', umrah: 'العمرة' };
    var tbT = $('#topbar-title');
    if (v === 'read') {
      /* v217: الشريط العلوي في وضع قراءة النص يحمل الجزء/السورة/الصفحة زي وضع صور الصفحات */
      tbT.dataset.k = '';
      /* v370: في نفس الفريم بدل مؤقت ٤٠مث — كان الشريط بيتغيّر بعد الرسم فيتحرك */
      syncReadHead();
    } else {
      tbT.classList.remove('tb-mushaf');
      tbT.dataset.k = '';
      tbT.textContent = TITLES[v] || 'الذكر الحكيم';
    }
    /* v370: لما بعده تمرير لآية معيّنة ما نصفّرش لصفر الأول (كانت رجّة ظاهرة) */
    if (!state.skipScrollReset) window.scrollTo(0, 0);
    state.skipScrollReset = false;
  }

  /* ---------- index ---------- */
  /* v401: كان أي فشل في تحميل الفهرس بيسيب الشاشة فاضية من غير أي رسالة (كان بيطلع
     «الذكر الحكيم» وجدول فاضي وخلاص). بقى بيجرّب مرتين، ولو فشل بيعرض رسالة وزر إعادة محاولة. */
  function indexFailed() {
    var box = $('#list-surah');
    if (!box) return;
    box.innerHTML = '<div class="idx-fail">' +
      '<p>تعذّر تحميل فهرس السور. يمكن النت قطع لحظة التحميل.</p>' +
      '<button class="btn-line" id="idx-retry">إعادة المحاولة</button></div>';
    var b = $('#idx-retry');
    if (b) b.addEventListener('click', function () {
      box.innerHTML = '<p class="idx-fail">بنجرّب تاني…</p>';
      loadIndex().then(function (idx) { if (idx && state.last) renderResume(); }).catch(function () { });
    });
  }
  function loadIndex() {
    function get(tries) {
      return dfetch('data/index.json').then(function (r) {
        if (!r.ok) throw new Error('index ' + r.status);
        return r.json();
      }).catch(function (e) {
        if (tries > 0) return new Promise(function (res) { setTimeout(res, 700); }).then(function () { return get(tries - 1); });
        throw e;
      });
    }
    return get(2).then(function (idx) {
      state.index = idx;
      renderSurahs('');
      renderJuz();
      renderResume();
      return loadQuarters().then(function () { return idx; });
    }).catch(function () { indexFailed(); });
  }

  /* أرباع القرآن: 240 رأس ربع من بيانات النص نفسه */
  function loadQuarters() {
    if (state.quarters) return Promise.resolve(state.quarters);
    return dfetch('data/quarters.json').then(function (r) { return r.json(); }).then(function (d) {
      state.quarters = d.quarters || [];
      state.qmap = {};
      state.quarters.forEach(function (q) { state.qmap[q.s + ':' + q.a] = q; });
      renderQuarters();
      return state.quarters;
    }).catch(function () { state.quarters = []; state.qmap = {}; });
  }

  function renderQuarters() {
    var box = $('#list-rub');
    if (!box || !state.quarters || !state.index) return;
    box.innerHTML = '';
    state.quarters.forEach(function (q) {
      var s = state.index.surahs[q.s - 1];
      var b = document.createElement('button');
      b.className = 'row';
      b.innerHTML = '<span class="num rub-n">' + ar(q.n) + '</span>' +
        '<span class="name">الربع ' + ar(q.n) + ' <em class="rub-hizb">· الحزب ' + ar(Math.ceil(q.n / 4)) + '</em></span>' +
        '<span class="meta">' + esc(s ? s.name : '') + ' · آية ' + ar(q.a) + ' · صفحة ' + ar(q.p) + '</span>';
      b.addEventListener('click', function () { openSurah(q.s, q.a); });
      box.appendChild(b);
    });
  }

  function openRubInfo(q) {
    var s = state.index.surahs[q.s - 1];
    openSheet('<h3>بداية الربع ' + ar(q.n) + '</h3>' +
      '<div class="section-sub">الحزب ' + ar(Math.ceil(q.n / 4)) + ' · الجزء ' + ar(q.juz) + ' · صفحة ' + ar(q.p) + '</div>' +
      '<div class="rub-card"><div class="rub-card-n">' + ar(q.n) + '</div><div>سورة ' + esc(s ? s.name : '') +
      ' — آية ' + ar(q.a) + '</div></div>' +
      '<div class="dua-src">أرباع القرآن 240 ربعًا، كل جزء ثمانية أرباع، مأخوذة من بيانات النص نفسه (quranpedia.net، حفص).</div>');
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
    var nq = q.trim(), nqN = normAr(nq);
    state.index.surahs.forEach(function (s) {
      if (nq && normAr(s.name).indexOf(nqN) < 0 && String(s.n).indexOf(nq) < 0) return;
      var b = document.createElement('button');
      b.className = 'row';
      b.innerHTML = '<span class="num">' + ar(s.n) + '</span><span class="name">' + esc(s.name) +
        '</span><span class="meta">' + esc(s.type) + ' · ' + ar(s.ayahs) + ' آية</span>';
      b.addEventListener('click', function () { openSurah(s.n); });
      box.appendChild(b);
    });
  }

  /* v265: مربع بحث واحد — اسم/رقم سورة أو كلمة من آية، والنتايج في نفس المكان */
  function idxSearch(raw) {
    var q = (raw || '').trim();
    renderSurahs(q);
    var surahHits = document.querySelectorAll('#list-surah .row').length;
    ayahSearch(q, surahHits);
  }

  function jumpToPage() {
    var n = parseInt($('#page-num').value, 10);
    if (!state.index || !(n >= 1 && n <= 604)) {
      $('#page-hint').textContent = 'اكتب رقم صفحة من 1 إلى 604';
      return;
    }
    var pg = state.index.pages[n - 1];
    if (!pg) return;
    var nm = state.index.surahs[pg.s - 1];
    $('#page-hint').textContent = 'صفحة ' + ar(n) + ' تبدأ عند سورة ' + nm.name + ' — آية ' + ar(pg.a);
    openSurah(pg.s, pg.a);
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
  /* التمرير لآية معيّنة مع إعادة محاولة بعد ما الخطوط والتخطيط يستقروا */
  /* v372: ارتفاع الشريط العلوي الحقيقي (كان مثبتًا على ٦٤px فكانت الآية تطلع فوق الشريط
     ويظهر اللي قبلها كأول آية ⇒ الجزء/الصفحة في الهيدر يبقوا غلط) */
  function headBottom() {
    var tb = document.querySelector('header#topbar') || document.querySelector('header');
    return tb ? Math.round(tb.getBoundingClientRect().bottom) + 6 : 64;
  }

  /* v379: مساحة تمرير تحت آخر آية في السورة، بالقدر الناقص فقط —
     عشان آخر آية في سورة قصيرة تقدر توصل لأول الشاشة، من غير فراغ دايم */
  function ensureScrollRoom(y, off) {
    var se = document.scrollingElement || document.documentElement;
    var need = Math.round(y + window.innerHeight + 8);
    var sp = document.getElementById('scroll-room');
    var have = se.scrollHeight - (sp ? sp.offsetHeight : 0);
    var deficit = need - have;
    if (deficit > 0) {
      if (!sp) {
        sp = document.createElement('div');
        sp.id = 'scroll-room';
        sp.style.cssText = 'height:0;padding:0;margin:0;pointer-events:none';
        var box = document.getElementById('mushaf');
        (box || document.body).appendChild(sp);
      }
      sp.style.height = Math.ceil(deficit) + 'px';
    }
  }

  function scrollToAyah(n, highlight) {
    /* v369: تمريرة واحدة + تصحيح واحد قبل الرسم. قبل كده كان ٤ مؤقتات (٦٠/٣٠٠/٨٠٠/١٥٠٠مث)
       كل واحد بيعمل scrollTo — فالصفحة كانت بتتنطّط بعد الفتح */
    var el = document.getElementById('a' + n);
    if (!el) return;
    var off = headBottom();
    /* v376: لو الهدف أول آية في سورة، نقف على رأس السورة (الكارت + البسملة) مش على الآية،
       عشان اسم السورة والبسملة يبانوا */
    if (n === 1) {
      var box = document.getElementById('mushaf');
      var yTop = box ? Math.max(0, Math.round(box.getBoundingClientRect().top + window.scrollY - off + 4)) : 0;
      window.scrollTo(0, yTop);
      requestAnimationFrame(function () {
        var r0 = el.getBoundingClientRect();
        if (r0.top > window.innerHeight * 0.8) {
          window.scrollTo(0, Math.max(0, Math.round(r0.top + window.scrollY - off)));
        }
      });
      if (highlight) { el.classList.add('hl'); setTimeout(function () { el.classList.remove('hl'); }, 2400); }
      return;
    }
    var y = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - off));
    ensureScrollRoom(y, off);
    window.scrollTo(0, y);
    requestAnimationFrame(function () {
      var r = el.getBoundingClientRect();
      if (r.top < off - 4 || r.top > window.innerHeight * 0.7) {
        var y2 = Math.max(0, Math.round(r.top + window.scrollY - off));
        if (Math.abs(y2 - y) > 2) window.scrollTo(0, y2);
      }
    });
    if (highlight) {
      el.classList.add('hl');
      setTimeout(function () { el.classList.remove('hl'); }, 2400);
    }
  }

  /* v417: مفيش صفحة فاضية تاني — أي خطأ أو محتوى مش ظاهر بيطلع رسالة عربية وزر إعادة محاولة */
  var _failShown = false;
  function showFail(msg) {
    try {
      if (_failShown) return;
      _failShown = true;
      var old = document.getElementById('fail-box');
      if (old) old.parentNode.removeChild(old);
      var d = document.createElement('div');
      d.id = 'fail-box';
      d.setAttribute('role', 'alert');
      d.innerHTML = '<div class="fail-in"><b>حصلت مشكلة في العرض</b>' +
        '<p>' + esc(msg || 'المحتوى مش ظاهر. جرّب تحدّث الصفحة.') + '</p>' +
        '<button type="button" id="fail-retry" class="btn-primary">إعادة المحاولة</button>' +
        '<button type="button" id="fail-clear" class="btn-line">تحديث كامل (مسح الكاش)</button></div>';
      document.body.appendChild(d);
      var rb = document.getElementById('fail-retry');
      if (rb) rb.onclick = function () { location.reload(); };
      var cb = document.getElementById('fail-clear');
      if (cb) cb.onclick = function () {
        try {
          if (window.caches && caches.keys) caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); });
          if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
            navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); });
          }
        } catch (e) { }
        setTimeout(function () { location.reload(); }, 300);
      };
    } catch (e) { }
  }
  window.__showFail = showFail;

  /* حارس: بعد فتح سورة، لو مفيش ولا كلمة مرسومة، نعرض الرسالة بدل صفحة فاضية */
  var _watchTimer = null;
  function watchRender() {
    try { if (_watchTimer) clearInterval(_watchTimer); } catch (e) { }
    var tries = 0;
    _watchTimer = setInterval(function () {
      tries++;
      try {
        if (document.body.getAttribute('data-view') !== 'read') { clearInterval(_watchTimer); return; }
        if (_failShown) { clearInterval(_watchTimer); return; }
        var pb = document.getElementById('page-body');
        var box = (pb && !pb.hidden) ? pb : document.getElementById('mushaf');
        if (!box) { if (tries > 8) clearInterval(_watchTimer); return; }
        var words = box.querySelectorAll('.word').length;
        var imgs = box.querySelectorAll('img').length;
        /* v429: وضع «صفحات المصحف» صوره في #pageview مش في #mushaf — كان الحارس بيعتبر الشاشة فاضية */
        var pv = document.getElementById('pageview');
        if (pv && !pv.hidden && pv.querySelectorAll('img').length) { clearInterval(_watchTimer); return; }
        if (words > 0 || imgs > 0) { clearInterval(_watchTimer); return; }
        if (tries >= 2) { clearInterval(_watchTimer); showFail('صفحة المصحف طلعت فاضية — يمكن النت قطع وهي بتفتح. اضغط إعادة المحاولة.'); }
      } catch (e) { clearInterval(_watchTimer); }
    }, 1400);
  }
  window.addEventListener('error', function (e) {
    try { console.error('[mushaf]', e.message, e.filename + ':' + e.lineno); } catch (x) { }
    try { if (document.body.getAttribute('data-view') === 'read') showFail('حصل خطأ غير متوقع: ' + (e.message || '')); } catch (x) { }
  });
  window.addEventListener('unhandledrejection', function (e) {
    try { console.error('[mushaf promise]', e.reason); } catch (x) { }
    /* v419: مفيش مودال لطلبات الخلفية — الرسالة للقارئ بس */
    try { if (document.body.getAttribute('data-view') === 'read') showFail('حصل خطأ في تحميل البيانات. جرّب تاني.'); } catch (x) { }
  });

  function openSurah(n, ayah) {
    /* v246: لو فتحت نفس السورة من غير تحديد آية، نرجّع للموضع المحفوظ بدل أول السورة */
    if (!ayah && state.last && state.last.s === n && state.last.a) ayah = state.last.a;
    /* وضع صور الصفحات: نفتح صفحة السورة (أو صفحة الآية لو معروفة) */
    if (state.settings.viewer === 'image' && state.index) {
      var pg = null;
      if (ayah && state.surah && state.surah.n === n) {
        var a0 = state.surah.ayahs.filter(function (x) { return x.n === ayah; })[0];
        if (a0 && a0.p) pg = a0.p;
      }
      if (!pg) {
        var sx = state.index.surahs.filter(function (x) { return x.n === n; })[0];
        pg = sx ? sx.page : 1;
      }
      openPageViewer(pg);
      return;
    }
    if (state.settings.mode && state.settings.mode !== 'scroll' && state.index) {
      openPageAt(n, ayah || 1);
      return;
    }
    /* v526: نستخدم السورة المحمّلة مسبقًا (prefetch) عشان الانتقال يبقى فوري */
    var cached = (state.surah && state.surah.n === n) ? state.surah
      : ((state.surahCache && state.surahCache[n]) || null);
    var p = cached ? Promise.resolve(cached) : dfetch('data/s/' + n + '.json').then(function (r) {
      if (!r.ok) throw new Error('fail');
      return r.json();
    });
    /* v369: نستنى خط المصحف قبل أول رسم — كان النص بيرسم بخط بديل ثم يتبدّل فيتحرك */
    var fontsReady = (document.fonts && document.fonts.load)
      ? Promise.race([
          document.fonts.load('1em QuranHafs').catch(function () { }),
          new Promise(function (r) { setTimeout(r, 1500); })
        ])
      : Promise.resolve();
    Promise.all([p, fontsReady]).then(function (res) {
      var data = res[0];
      state.surah = data;
      /* v526: بنخفي النص قبل الرسم لو رايحين لآخر السورة، عشان مفيش لمحة لأول السورة */
      if (state.landAtEnd) {
        var _bx = $('#mushaf');
        if (_bx) { _bx.style.transition = 'none'; _bx.style.opacity = '0'; }
      }
      renderMushaf(data, ayah);
      state.skipScrollReset = true;
      /* v399: بنثبّت بيانات رأس المصحف (الجزء/الصفحة) قبل ما الشاشة تتبدّل، عشان أول
         مزامنة للهيدر تستخدمها على طول بدل ما تفرض حساب تخطيط لكل آيات السورة
         (كان بيقف ~٦٨٠ms على البقرة في 4× تباطؤ). والتمرير والتحقق بيتأجّلوا لفريم واحد
         بعد الرسم عشان التخطيط يحصل مرة واحدة مع الرسم نفسه. */
      var _t = data.ayahs[0];
      if (ayah) { for (var _k = 0; _k < data.ayahs.length; _k++) { if (data.ayahs[_k].n === ayah) { _t = data.ayahs[_k]; break; } } }
      state.headPin = { j: _t.j, p: _t.p, n: data.name, until: Date.now() + 1200 };
      state.userScrolled = false;
      setView('read');
      var _after = function () {
        syncReadHead();
        if (state.landAtEnd) { state.landAtEnd = false; landAtSurahEnd(); return; }
        if (ayah) scrollToAyah(ayah, true);
        else window.scrollTo(0, 0);
      };
      (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(_after);
    }).catch(function () {
      state.landAtEnd = false;
      try { if (document.body.getAttribute('data-view') === 'read') showFail('مش قادر أحمّل بيانات السورة. اتأكد من النت أو نزّل المصحف كامل من الإعدادات، وجرّب تاني.'); } catch (e) { }
      openSheet('<h3>مش قادر أحمّل السورة</h3><p class="about">اتأكد إن فيه إنترنت، أو نزّل المصحف كامل من الإعدادات للاستخدام بدون نت.</p>');
    });
  }

  function surahData(n) {
    state.surahCache = state.surahCache || {};
    if (state.surahCache[n]) return Promise.resolve(state.surahCache[n]);
    return dfetch('data/s/' + n + '.json').then(function (r) { return r.json(); }).then(function (d) {
      state.surahCache[n] = d;
      return d;
    });
  }

  function preloadPage(p) {
    if (p < 1 || p > 604 || !state.index) return;
    var st = state.index.pages[p - 1];
    var nx = p < 604 ? state.index.pages[p] : null;
    var to = nx ? nx.s : 114;
    for (var n = st.s; n <= to; n++) surahData(n);
  }

  function openPageAt(s, a) {
    /* فتح صفحة من الفهرس لازم يبدّل لوضع التقليب، وإلا الصفحة تتجهز وهي مخفية */
    if (state.settings.mode === 'scroll') {
      state.settings.mode = 'h';
      write('settings', state.settings);
      applyModeUI('h');
      var seg = document.querySelectorAll('#mode-seg button');
      for (var i = 0; i < seg.length; i++) seg[i].classList.toggle('active', seg[i].dataset.mode === 'h');
    }
    surahData(s).then(function (d) {
      var ay = d.ayahs.filter(function (x) { return x.n === a; })[0];
      openPage(ay ? ay.p : d.ayahs[0].p);
    }).catch(function () { openSheet('<h3>مش قادر أحمّل الصفحة</h3><p class="about">اتأكد من الإنترنت.</p>'); });
  }

  function openPage(p) {
    state.khatmPage = false;
    p = Math.max(1, Math.min(604, p));
    var st = state.index.pages[p - 1];
    var nx = p < 604 ? state.index.pages[p] : null;
    var to = nx ? nx.s : 114;
    var list = [];
    for (var n = st.s; n <= to; n++) list.push(n);
    Promise.all(list.map(surahData)).then(function (datas) {
      var ayahs = [];
      datas.forEach(function (d) {
        d.ayahs.forEach(function (a) {
          if (a.p === p) { a._sn = d.n; a._sname = d.name; ayahs.push(a); }
        });
      });
      if (!ayahs.length) return;
      state.page = p;
      write('lastPage', p);
      renderPageBox(p, ayahs);
      setView('read');
      preloadPage(p + 1);
      preloadPage(p - 1);
    });
  }

  function renderPageBox(p, ayahs) {
    var box = $('#page-body');
    var first = ayahs[0], last = ayahs[ayahs.length - 1];
    state.surah = { n: first._sn, name: first._sname, ayahs: ayahs };
    var names = [];
    ayahs.forEach(function (a) { if (names.indexOf(a._sname) < 0) names.push(a._sname); });
    var jTxt = (first.j === last.j) ? ('الجزء ' + ar(first.j)) : ('الجزء ' + ar(first.j) + ' · ' + ar(last.j));
    box.innerHTML = '<div class="pg-head"><span>' + ar(p) + '</span><span>' + jTxt + '</span><span>' + esc(names.join(' · ')) + '</span></div>';
    var curS = null;
    ayahs.forEach(function (a) {
      if (a._sn !== curS) {
        curS = a._sn;
        var h = document.createElement('div');
        h.className = 'pg-surah';
        h.innerHTML = surahBandHTML(a._sn, a._sname, a.j, a.p);
        box.appendChild(h);
        if (a._sn !== 1 && a._sn !== 9 && a.n === 1 && state.index.bismillah) {
          var b = document.createElement('div');
          b.className = 'bismillah';
          b.textContent = state.index.bismillah;
          box.appendChild(b);
        }
      }
      box.appendChild(buildAyah(a, a._sn));
    });
    savePos(first._sn, first.n, p);
    renderResume();
    if (state.settings.mode !== 'scroll') {
      var pb = $('#btn-prev-surah'), nb = $('#btn-next-surah');
      if (pb && nb) { pb.disabled = p <= 1; nb.disabled = false; }
    }
    window.scrollTo(0, 0);
    fixRubLines();
  }

  function turnPage(dir) {
    if (state.khatmPage) { if (dir < 0) { state.khatmPage = false; openPage(604); } return; }
    if (state.page == null) return;
    var p = state.page + dir;
    if (p > 604) { openKhatmPage(); return; }
    if (p < 1) return;
    openPage(p);
  }

  /* صفحة دعاء ختم القرآن بعد آخر المصحف — ليست من الـ604 */
  function openKhatmPage() {
    state.khatmPage = true;
    state.page = 604;
    $('#mushaf').hidden = true;
    var box = $('#page-body');
    box.hidden = false;
    var html = '<div class="pg-head"><span>بعد آخر المصحف</span><span>دعاء ختم القرآن</span></div>' +
      '<div class="dua-khatm">';
    KHATM_DUA.forEach(function (t) { html += '<p>' + esc(t) + '</p>'; });
    html += '</div><div class="dua-src">الدعاء المتداول عند ختم القرآن، بنصّه كما نُشر في المواقع المصرية (دار الهلال ومصراوي). ' +
      'ولم يثبت عن النبي ﷺ دعاء مخصوص للختم، لكن السلف استحبّوا الدعاء عنده؛ كان أنس بن مالك رضي الله عنه إذا أراد الختم جمع أهله ودعا.</div>' +
      '<div class="dua-src">هذه صفحة بعد المصحف، وليست صفحة منه: العدد يبقى 604.</div>';
    box.innerHTML = html;
    var pbK = $('#btn-prev-surah'), nbK = $('#btn-next-surah');
    if (pbK) pbK.disabled = false;
    if (nbK) nbK.disabled = true;
    window.scrollTo(0, 0);
  }

  function applyModeUI(m) {
    $$('#mode-seg button').forEach(function (b) { b.classList.toggle('active', b.dataset.mode === m); });
    var paged = (m !== 'scroll');
    $('#page-body').hidden = !paged;
    $('#mushaf').hidden = paged;
    /* شريط التنقّل: يقلّب صفحة في وضعي التقليب، وينتقل سورة في وضع التمرير */
    var pb = $('#btn-prev-surah'), nb = $('#btn-next-surah');
    if (pb && nb) {
      pb.textContent = paged ? 'الصفحة السابقة' : 'السورة السابقة';
      nb.textContent = paged ? 'الصفحة التالية' : 'السورة التالية';
      pb.setAttribute('aria-label', pb.textContent);
      nb.setAttribute('aria-label', nb.textContent);
      pb.setAttribute('title', pb.textContent);
      nb.setAttribute('title', nb.textContent);
      if (paged) {
        var cur = state.page == null ? 1 : state.page;
        pb.disabled = cur <= 1;
        nb.disabled = cur >= 604;
      }
    }
  }

  function navStep(dir) {
    if (state.settings.mode !== 'scroll') { turnPage(dir); return; }
    if (state.surah && dir < 0 && state.surah.n > 1) openSurah(state.surah.n - 1);
    if (state.surah && dir > 0 && state.surah.n < 114) openSurah(state.surah.n + 1);
  }

  function setMode(m) {
    state.settings.mode = m;
    write('settings', state.settings);
    applyModeUI(m);
    if (!state.index) return;
    var pos = state.last || { s: 1, a: 1 };
    if (m === 'scroll') openSurah(pos.s, pos.a);
    else openPageAt(pos.s, pos.a);
  }

  /* لو وقعت علامة الربع آخر السطر، ننزّلها لبداية السطر اللي بعده */
  function fixRubLines() {
    Array.prototype.forEach.call(document.querySelectorAll('.rub-mark'), function (m) {
      if (m.dataset.fixed) return;
      var lead = m.parentElement;
      var next = lead.nextElementSibling;
      if (!next || !next.classList || !next.classList.contains('word')) return;
      var lr = lead.getBoundingClientRect(), nr = next.getBoundingClientRect();
      if (!lr.width || !nr.width) return;
      if (Math.abs((lr.top + lr.bottom) / 2 - (nr.top + nr.bottom) / 2) > 24) {
        m.dataset.fixed = '1';
        lead.parentNode.insertBefore(document.createElement('br'), lead);
      }
    });
  }



  /* قائمة الصفحات 604 */
  function renderPages() {
    var box = $('#list-page');
    if (!box || !state.index || box.dataset.done) return;
    var html = '';
    state.index.pages.forEach(function (pg) {
      var su = state.index.surahs[pg.s - 1];
      html += '<button class="row" data-p="' + pg.p + '" data-s="' + pg.s + '" data-a="' + pg.a + '">' +
        '<span class="num">' + ar(pg.p) + '</span>' +
        '<span class="name">صفحة ' + ar(pg.p) + '</span>' +
        '<span class="meta">' + esc(su ? su.name : '') + '</span></button>';
    });
    box.innerHTML = html;
    box.dataset.done = '1';
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.row'); if (!b) return;
      openPageAt(+b.dataset.s, +b.dataset.a);
    });
  }

  /* رأس الصفحة في وضع التمرير: الجزء والصفحة يتبعان أعلى آية ظاهرة */
  function updateScrollMeta() {
    if (state.view !== 'read') return;
    var head = $('#read-head');
    var meta = $('#read-surah-meta');
    if (!meta) return;
    var cut = (head ? head.getBoundingClientRect().bottom : 60) + 14;
    var el = document.elementFromPoint(Math.round(window.innerWidth / 2), Math.round(cut));
    var hit = el && el.closest ? el.closest('.ayah') : null;
    if (!hit) {
      var nodes = document.querySelectorAll('#mushaf .ayah');
      for (var i = 0; i < nodes.length; i++) {
        var r = nodes[i].getBoundingClientRect();
        if (r.top >= 0 && r.top < window.innerHeight) { hit = nodes[i]; break; }
      }
    }
    if (!hit) return;
    var j = hit.dataset.j, p = hit.dataset.p;
    if (!j || !p) return;
    var txt = 'الجزء ' + ar(j) + ' · صفحة ' + ar(p);
    if (meta.textContent !== txt) meta.textContent = txt;
    /* v426: رقم الصفحة في هيدر القراءة كان بيفضل على رقم أول فتح ومش بيتابع التمرير */
    var pn = $('#read-page-num');
    if (pn) { var pt = 'صفحة ' + ar(p); if (pn.textContent !== pt) pn.textContent = pt; }
  }


  /* ---------- هامش المصحف: الجزء ورقم الصفحة يتابعان أعلى آية ظاهرة أثناء التمرير ---------- */
  var headSyncBound = false;
  function syncReadHead() {
    if (document.body.classList.contains('pgmode')) return;
    /* v377: بعد أي انتقال، الهيدر يفضل على بيانات الهدف نفسه لحد ما المستخدم يلمس الشاشة —
       لأن مستطيلات الآيات inline وبتتراكب فالآية السابقة ممكن تتحسب الأقرب */
    if (state.headPin && Date.now() < state.headPin.until && !state.userScrolled) {
      setTopbarMushaf(state.headPin.j, state.headPin.p, state.headPin.n);
      return;
    }
    /* v233: أثناء استرجاع الموضع بعد الرجوع ما نكتبش موضع جديد (كان بيسجّل أول السورة) */
    if (state.restoreUntil && Date.now() < state.restoreUntil) return;
    var vr = document.getElementById('view-read');
    if (!vr || vr.hidden) return;
    var ayahs = $$('#mushaf .ayah');
    if (!ayahs.length) return;
    /* المرجع هو حد الشريط العلوي نفسه (الهامش الداخلي #read-head مخفي في هذا الإصدار) */
    var tb = document.querySelector('header#topbar') || document.querySelector('header') || $('#read-head');
    var top = (tb ? tb.getBoundingClientRect().bottom : 0) + 4, cur = null;
    /* v373: الآية الحالية = اللي بتبدأ عند حد الشريط أو قبله بسطر واحد.
       قبل كده كنا بناخد أول آية نهايتها تحت الشريط — والآيات inline فمستطيلاتها بتتراكب،
       فكانت آية قبل الهدف تتحسب الحالية ويبقى الجزء/الصفحة في الهيدر غلط */
    /* v381: الآية الحالية = أول آية بتبدأ عند حد الشريط أو تحته */
    cur = null;
    for (var i = 0; i < ayahs.length; i++) {
      var rs = ayahs[i].getClientRects();
      var ft = rs.length ? rs[0].top : ayahs[i].getBoundingClientRect().top;
      if (ft >= top - 2) { cur = ayahs[i]; break; }
    }
    if (!cur) cur = ayahs[ayahs.length - 1];
    if (!cur) cur = ayahs[ayahs.length - 1];
    var jz = cur.dataset.j, pg = cur.dataset.p, sn = cur.dataset.s;
    var nm2 = (sn && state.index && state.index.surahs && state.index.surahs[+sn - 1]) ? state.index.surahs[+sn - 1].name : '';
    if (pg) state.headPage = +pg;
    setTopbarMushaf(jz, pg, nm2);
    /* v225: نحفظ الآية الظاهرة نفسها — مش أول السورة — عشان الرجوع من تاب أو بعد قفل التطبيق يرجّع لنفس الموضع */
    var curA = +cur.dataset.a, curS = +sn;
    /* v248: فترة سماح بعد الاسترجاع — ما نكتبش موضع جديد قبل ما التمرير يستقر،
       وما نكتبش «أول السورة» لو الموضع المحفوظ أعمق من كده في نفس السورة */
    if (state.restoreGraceUntil && Date.now() < state.restoreGraceUntil && !state.userScrolled) {
      state.saveBlocked = (state.saveBlocked || 0) + 1;
      return;
    }
    if (window.scrollY < 5 && state.last && state.last.s === curS && state.last.a > 3 && !state.userScrolled) {
      state.saveBlocked = (state.saveBlocked || 0) + 1;
      return;
    }
    if (curA && curS && !state.restoring) {
      /* v243: نحفظ الآية + إزاحة البكسل جوه الصفحة، عشان الرجوع يبقى لنفس المكان بالظبط */
      /* v430: نفس مرجع الاسترجاع (حد الشريط) بدل 64 ثابتة — كان فيه فرق ثابت بين الحفظ والرجوع */
      var off = Math.round(cur.getBoundingClientRect().top - headBottom());
      if (!state.last || state.last.s !== curS || state.last.a !== curA || Math.abs((state.last.off || 0) - off) > 24) {
        savePos(curS, curA, pg ? +pg : null);
        if (state.last) { state.last.off = off; write('last', state.last); }
        state.lastSaveSrc = state.userScrolled ? 'تمرير المستخدم' : 'تلقائي (بدون لمس)';;
        renderResume();
      }
    }
  }
  function bindHeadSync() {
    if (headSyncBound) return;
    headSyncBound = true;
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; syncReadHead(); });
    }, { passive: true });
    /* شبكة أمان: مزامنة دورية خفيفة أثناء وجود شاشة القراءة (بعد القفز للآية أو تغيير السورة) */
    setInterval(function () {
      var v = document.getElementById('view-read');
      if (v && !v.hidden) syncReadHead();
    }, 500);
  }
  /* v252: الانتقال للسورة التالية — سحب واحد ناعم عند آخر السورة، مع تحميل مسبق */
  var surahContinueBound = false;
  var nextSurahPrefetched = 0;
  function prefetchNextSurah() {
    var n = state.surah ? state.surah.n : 0;
    if (!n || n >= 114 || nextSurahPrefetched === n + 1) return;
    nextSurahPrefetched = n + 1;
    surahData(n + 1).catch(function () { nextSurahPrefetched = 0; });
  }
  /* v526: تحميل السورة السابقة مسبقًا لما القارئ يبقى في أول السورة — الرجوع يبقى فوري */
  var prevSurahPrefetched = 0;
  function prefetchPrevSurah() {
    var n = state.surah ? state.surah.n : 0;
    if (!n || n <= 1 || prevSurahPrefetched === n - 1) return;
    prevSurahPrefetched = n - 1;
    surahData(n - 1).catch(function () { prevSurahPrefetched = 0; });
  }
  function nearSurahEnd(px) {
    return (window.scrollY + window.innerHeight) >= (document.documentElement.scrollHeight - (px || 160));
  }
  function goNextSurah() {
    var n = state.surah ? state.surah.n : 0;
    if (!n || n >= 114) return false;
    /* لو السورة الجديدة متحمّلة، الانتقال فوري؛ ولو لأ بنحمّلها وننتقل */
    var box = $('#mushaf');
    if (box) { box.style.transition = 'opacity .12s ease'; box.style.opacity = '.35'; }
    openSurah(n + 1, 1);
    window.scrollTo(0, 0);
    setTimeout(function () { if (box) { box.style.opacity = '1'; } }, 220);
    return true;
  }
  /* v526: النزول على آخر السورة السابقة — مرة واحدة، والشاشة مخفية.
     قبل كده كنا بنعمل scrollTo للآخر ٧ مرات بمؤقت ١٤٠مث ولسه السورة القديمة معروضة،
     فالقارئ كان بيشوف: نطة لآخر السورة الحالية → لمحة من أول السورة اللي قبلها → نطة تانية للآخر. */
  function landAtSurahEnd() {
    var box = $('#mushaf');
    var done = false, ro = null, settleTimer = null, maxTimer = null;
    function snap() { window.scrollTo(0, document.documentElement.scrollHeight); }
    function finish() {
      if (done) return; done = true;
      snap();
      clearTimeout(settleTimer); clearTimeout(maxTimer);
      if (ro) { try { ro.disconnect(); } catch (e) { } }
      if (box) { box.style.transition = 'opacity .16s ease'; box.style.opacity = '1'; }
      syncReadHead();
    }
    /* طول الصفحة بيكبر بعد الرسم (خطوط/علامات/شريط السورة)، فبنفضل ملزوقين في الآخر
       والشاشة لسه مخفية، ولما الطول يهدى بنكشف النص مرة واحدة على آخر السورة بالظبط */
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () {
        if (done) return;
        snap();
        clearTimeout(settleTimer);
        settleTimer = setTimeout(finish, 170);
      });
      try { ro.observe(document.body); } catch (e) { ro = null; }
    }
    snap();
    maxTimer = setTimeout(finish, 900);
  }
  /* v425: الرجوع للسورة اللي قبلها — كان مستحيل في وضع التمرير (السحب لتحت مكانش بيعمل حاجة) */
  function goPrevSurah() {
    var n = state.surah ? state.surah.n : 0;
    if (!n || n <= 1) return false;
    state.landAtEnd = true;          /* v526: النزول على الآخر يحصل بعد الرسم، مش قبله */
    openSurah(n - 1, null);
    return true;
  }
  function bindSurahContinue() {
    if (surahContinueBound) return;
    surahContinueBound = true;
    var host = document.getElementById('view-read');
    if (!host) return;
    var sy = null, sMoved = false;
    /* v253: نسمع على مستوى الصفحة كلها — في السور القصيرة المساحة تحت النص فاضية،
       فالسحب فيها كان بيضيع تمامًا (elementFromPoint = none) */
    var surface = document;
    var ignore = function (t) {
      return !!(t && t.closest && t.closest('#tabbar, #sheet, #overlay, header, .topbar-actions'));
    };
    var inRead = function () {
      return document.body.dataset.view === 'read' && !document.body.classList.contains('pgmode');
    };
    var atEnd0 = false, atTop0 = false;
    surface.addEventListener('touchstart', function (e) {
      if (ignore(e.target)) { sy = null; return; }
      sy = (e.touches && e.touches.length === 1) ? e.touches[0].clientY : null;
      sMoved = false;
      /* v425: نقرر من وضع الصفحة قبل ما السحب يبدأ */
      atEnd0 = nearSurahEnd(4);
      atTop0 = window.scrollY <= 24;   /* v427: كان 4px فكان لازم يكون ملزوق في أول السورة بالظبط */
      if (atTop0) prefetchPrevSurah();   /* v526 */
    }, { passive: true });
    surface.addEventListener('touchmove', function (e) {
      if (sy !== null && e.touches && e.touches.length === 1 && Math.abs(e.touches[0].clientY - sy) > 12) sMoved = true;
    }, { passive: true });
    surface.addEventListener('touchend', function (e) {
      if (sy === null || !e.changedTouches || !e.changedTouches.length) return;
      var dy = e.changedTouches[0].clientY - sy; sy = null;
      if (!sMoved || Math.abs(dy) < 40) return;            /* لازم سحب حقيقي */
      if (!inRead()) return;
      /* v425: السحب لتحت عند أول السورة يرجّع للسورة اللي قبلها */
      if (dy > 40) {
        if (atTop0) goPrevSurah();
        return;
      }
      /* v425: ممنوع ننقل للسورة اللي بعدها غير لما يكون القارئ في آخر السورة فعلاً —
         قبل كده كان بيكفي إنه يكون قريب ٢٢٠px، فكان بيقطع آخر آيات النساء */
      if (!atEnd0) return;
      goNextSurah();
    }, { passive: true });
    /* عجلة الماوس/اللمس الدقيق: نفس السلوك عند آخر السورة */
    host.addEventListener('wheel', function (e) {
      if (document.body.classList.contains('pgmode')) return;
      if (e.deltaY > 4 && nearSurahEnd(4)) goNextSurah();
      else if (e.deltaY < -4 && window.scrollY <= 24) goPrevSurah();
    }, { passive: true });
    /* تحميل مسبق للسورة الجاية قبل ما نوصل للآخر */
    window.addEventListener('scroll', function () {
      if (document.body.classList.contains('pgmode')) return;
      if (nearSurahEnd(1600)) prefetchNextSurah();
    }, { passive: true });
  }
  /* v266: بانر اسم السورة بشكل صفحة المصحف المطبوعة (ميداليتين + اسم السورة) */
  /* v288: زخرفة البانر — نجمتان ثمانيتان رقيقتان وخط شعري (اختيار المستخدم) */
  function surahSide(side, pill) {
    var svg = '<svg class="sb-side-svg' + (side === 'r' ? ' sb-mirror' : '') + '" viewBox="0 0 90 32" preserveAspectRatio="none" aria-hidden="true">' +
      '<g fill="none" stroke="currentColor">' +
      '<path d="M0 16h90" stroke-width=".9" opacity=".55"/>' +
      '<path d="M14.00 7.00L15.61 12.12L20.36 9.64L17.88 14.39L23.00 16.00L17.88 17.61L20.36 22.36L15.61 19.88L14.00 25.00L12.39 19.88L7.64 22.36L10.12 17.61L5.00 16.00L10.12 14.39L7.64 9.64L12.39 12.12Z" stroke-width="1"/>' +
      '<path d="M76.00 7.00L77.61 12.12L82.36 9.64L79.88 14.39L85.00 16.00L79.88 17.61L82.36 22.36L77.61 19.88L76.00 25.00L74.39 19.88L69.64 22.36L72.12 17.61L67.00 16.00L72.12 14.39L69.64 9.64L74.39 12.12Z" stroke-width="1"/>' +
      '</g>' +
      '<g fill="currentColor"><circle cx="14" cy="16" r="1.5"/><circle cx="76" cy="16" r="1.5"/></g>' +
      '</svg>';
    return '<span class="sb-side">' + svg + pill + '</span>';
  }
  function surahBandHTML(n, name, juz, page) {
    var s = (state.index && state.index.surahs && state.index.surahs[n - 1]) || null;
    var typePill = (s && s.type) ? '<span class="sb-pill">' + esc(s.type) + '</span>' : '';
    var ayahPill = (s && s.ayahs) ? '<span class="sb-pill">' + ar(s.ayahs) + ' آية</span>' : '';
    return '<div class="surah-band">' +
      (typePill ? surahSide('r', typePill) : '') +
      '<span class="sb-cart"><span class="sb-name">سورة ' + esc(name) + '</span></span>' +
      (ayahPill ? surahSide('l', ayahPill) : '') +
      '</div>';
  }

  function renderMushaf(data, targetAyah) {
    var box = $('#mushaf');
    box.innerHTML = '';
    bindHeadSync();
    bindSurahContinue();
    syncReadHead();
    $('#read-surah-name').textContent = 'سورة ' + data.name;
    var first = data.ayahs[0];
    var lastA = data.ayahs[data.ayahs.length - 1];
    /* v371: الهيدر من الآية الهدف نفسها (مش أول آية في السورة) —
       كان فتح الجزء اللي يبدأ وسط سورة بيعرض جزء/صفحة أول السورة */
    var tgt = first;
    if (targetAyah) {
      for (var _ti = 0; _ti < data.ayahs.length; _ti++) {
        if (data.ayahs[_ti].n === targetAyah) { tgt = data.ayahs[_ti]; break; }
      }
    }
    $('#read-surah-meta').textContent = 'الجزء ' + ar(tgt.j);
    var pn0 = $('#read-page-num'); if (pn0) pn0.textContent = 'صفحة ' + ar(tgt.p);
    setTopbarMushaf(tgt.j, tgt.p, data.name);
    box.insertAdjacentHTML('beforeend', surahBandHTML(data.n, data.name, data.ayahs[0].j, data.ayahs[0].p));
    if (data.n !== 1 && data.n !== 9 && state.index.bismillah) {
      var b = document.createElement('div');
      b.className = 'bismillah';
      b.textContent = state.index.bismillah;
      box.appendChild(b);
    }
    var prevLast = '';
    data.ayahs.forEach(function (a) {
      box.appendChild(buildAyah(a, data.n, prevLast));
      var pw = (a.t || '').split(' ');
      prevLast = pw[pw.length - 1] || '';
    });
    /* v224: كارت نهاية السورة اتشال — القراءة تكمّل للسورة اللي بعدها بالسحب */
    var pbS = $('#btn-prev-surah'), nbS = $('#btn-next-surah');
    if (pbS) pbS.disabled = data.n <= 1;
    if (nbS) nbS.disabled = data.n >= 114;
    setTimeout(fixRubLines, 30);
  }


  /* ===== مواضع السجدة ===== */
  var SAJDA = null;
  function sajdaData() {
    if (!SAJDA) SAJDA = { places: [] };
    return SAJDA;
  }
  function openSajda(s, ay) {
    var nm = state.index && state.index.surahs.filter(function (x) { return x.n === s; })[0];
    var ay2 = null;
    if (state.surah && state.surah.n === s) ay2 = ayahByNum(ay);
    var pg = ay2 ? ay2.p : null;
    openSheet('<h3>موضع سجدة</h3>' +
      '<div class="section-sub">سورة ' + esc(nm ? nm.name : '') + ' — آية ' + ar(ay) + (pg ? ' · صفحة ' + ar(pg) : '') + '</div>' +
      '<div class="sajda-card"><span class="sajda-glyph">\u06E9</span>' +
      '<div><div class="sajda-t">علامة السجدة في المصحف</div>' +
      '<div class="sajda-s">هذا الرمز من نص المصحف المطبوع نفسه (حفص عن عاصم، الموافق لطبعة مجمع الملك فهد)، وهو في خمسة عشر موضعًا في القرآن.</div></div></div>' +
      '<div class="dua-src">لا يحكم التطبيق في وصف السجدة بأنها واجبة أو مستحبة، لأن ذلك يختلف بين المذاهب؛ يعرض الموضع وعلامته فقط.</div>' +
      '<button class="ghost-btn" id="sajda-go" style="width:100%;margin-top:10px">افتح الآية في المصحف</button>');
    var b = $('#sajda-go');
    if (b) b.addEventListener('click', function () { closeSheet(); setTimeout(function () { openSurah(s, ay); }, 180); });
  }
  function renderSajda() {
    var box = $('#list-sajda'); if (!box) return;
    var places = sajdaData().places;
    box.innerHTML = '';
    places.forEach(function (p, i) {
      var nm = state.index.surahs.filter(function (x) { return x.n === p.s; })[0];
      var b = document.createElement('button');
      b.className = 'row';
      b.innerHTML = '<span class="num">' + ar(i + 1) + '</span><span class="name">السجدة ' + ar(i + 1) +
        '</span><span class="meta">' + esc(nm ? nm.name : '') + ' · آية ' + ar(p.a) + ' · صفحة ' + ar(p.p) + '</span>';
      b.addEventListener('click', function () { openSurah(p.s, p.a); });
      box.appendChild(b);
    });
  }
  function loadSajda(cb) {
    if (SAJDA) { cb(); return; }
    dfetch('data/sajda.json').then(function (r) { return r.json(); }).then(function (d) {
      SAJDA = d; cb();
    }).catch(function () { SAJDA = { places: [] }; cb(); });
  }

  function rangesWithLazm(t, base) {
    var add = [];
    for (var i = 0; i < t.length; i++) {
      if (t[i] !== '\u0653') continue;
      var p = i - 1;
      while (p >= 0 && isMarkCh(t[p]) && t[p] !== '\u0653') p--;
      if (p < 0 || isMarkCh(t[p])) continue;
      var j = i + 1;
      while (j < t.length && isMarkCh(t[j])) j++;
      if (j >= t.length || t[j] === ' ') continue;
      var k = j + 1, mk = '';
      while (k < t.length && isMarkCh(t[k])) { mk += t[k]; k++; }
      if (mk.indexOf('\u0651') < 0) continue;
      var hit = false;
      for (var q = 0; q < base.length; q++) {
        var r = base[q];
        if (r[2] >= 11 && r[2] <= 14 && r[0] <= p && p <= r[1]) { hit = true; break; }
      }
      if (hit) continue;
      /* لو المد بألف خنجرية (ٰ) الرسم بيشكّل العلامة مع الحرف اللي تحتها، فلون العلامة لوحدها
         مش بيظهر — فبنضم الحرف اللي شايل العلامة للمدى عشان المد يبان. */
      add.push([p, i, 14]);
    }
    if (!add.length) return base;
    return base.concat(add).sort(function (x, y) { return x[0] - y[0]; });
  }

  /* v481: مدود فاتت بيانات التلوين — بنحسب المد من النص نفسه (بنفس دالة الحكم) ونضيف مدى تلوين
     للمواضع اللي حكمها واجب/جائز/لازم ومفيش عليها أي مدى في البيانات، عشان تاخد لون المد الأحمر.
     شرط الأمان: الموضع ما يكونش داخل في أي مدى موجود (أي حكم) — فمافيش حكم تاني بيتقصّ أو بيتغطى. */
  function rangesWithMissedMadd(t, base) {
    var add = [], covered = {}, i, q;
    for (i = 0; i < base.length; i++) {
      for (q = base[i][0]; q <= base[i][1]; q++) covered[q] = 1;
    }
    var words = t.split(' '), offs = [], pos = 0;
    words.forEach(function (w) { offs.push(pos); pos += w.length + 1; });
    words.forEach(function (w, wi) {
      var ws = offs[wi], we = ws + w.length;
      for (q = ws; q < we; q++) {
        var ch = t[q];
        if (isMarkCh(ch)) continue;
        if (ch !== '\u0627' && ch !== '\u0648' && ch !== '\u064A' && ch !== '\u0670') continue;
        if (covered[q]) continue;
        if (ch !== '\u0670') {
          var p = q - 1, mk = '';
          while (p >= ws && isMarkCh(t[p])) { mk += t[p]; p--; }
          if (p < ws) continue;
          if (ch === '\u0627' && mk.indexOf('\u064E') < 0 && HAMZAS.indexOf(t[p]) < 0) continue;
          if (ch === '\u0648' && mk.indexOf('\u064F') < 0) continue;
          if (ch === '\u064A' && mk.indexOf('\u0650') < 0) continue;
        }
        /* لو بعده حرف مد تاني فالمد على اللي بعده، مش على ده — إلا لو اللي بعده ألف صامتة
           (زي «وَنَبۡلُوَاْ»)، فهي مش حرف مد والمد على الحرف اللي قبلها. */
        var nx = q + 1;
        while (nx < t.length && isMarkCh(t[nx])) nx++;
        if (nx < we && t[nx] === '\u0627') {
          var k2 = nx + 1, mk2 = '';
          while (k2 < t.length && isMarkCh(t[k2])) { mk2 += t[k2]; k2++; }
          /* ألف صامتة بس لو عليها سكون صريح (قَالُواْ) — أما ألف التنوين (كُفُوًا) فمش صامتة */
          if (mk2.indexOf('\u0652') >= 0) { nx = k2; while (nx < t.length && isMarkCh(t[nx])) nx++; }
        }
        if (nx < t.length && (t[nx] === '\u0627' || t[nx] === '\u0648' || t[nx] === '\u064A')) continue;
        var why = maddWhy(t, q, q, ws, we, wi, words);
        var cls = (why === 'muttasil') ? 13 : (why === 'munfasil' ? 12 : (why === 'lazim' ? 14 : 0));
        if (!cls) continue;
        var e = q;
        while (e + 1 < we && isMarkCh(t[e + 1])) e++;
        add.push([q, e, cls]);
        covered[q] = 1;
      }
    });
    if (!add.length) return base;
    return base.concat(add).sort(function (x, y) { return x[0] - y[0]; });
  }

  /* v469: فواتح السور — بطلب أحمد «فواتح السور لونها». علامة المدّة (ٓ) اللي في نص المصحف
     هي اللي بتحدد الحروف الممدودة، فبنلوّن الحرف الشايل العلامة بلون المد اللازم (أحمر)،
     والحكم في البطاقة مدّ لازم حرفي ٦ حركات. النص نفسه ما بيتغيّرش، ده مدى تلوين بس.
     لو الحرف أصلاً عليه حكم في البيانات (زي «نٓ» في القلم: إظهار فواتح) بنسيبه بحكمه. */
  var FAWATIH_AYAHS = { '2:1': 1, '3:1': 1, '7:1': 1, '10:1': 1, '11:1': 1, '12:1': 1, '13:1': 1, '14:1': 1, '15:1': 1, '19:1': 1, '20:1': 1, '26:1': 1, '27:1': 1, '28:1': 1, '29:1': 1, '30:1': 1, '31:1': 1, '32:1': 1, '36:1': 1, '38:1': 1, '40:1': 1, '41:1': 1, '42:1': 1, '43:1': 1, '44:1': 1, '45:1': 1, '46:1': 1, '50:1': 1, '68:1': 1 };
  function isFawatih(sn, ayahNum) { return !!FAWATIH_AYAHS[sn + ':' + ayahNum]; }
  /* v518: مدّ الفرق — بيانات التلوين بتحطّ المد اللازم على «ءَآلۡآنَ» بس، وبتسيب
     «ءَآلذَّكَرَيۡنِ» و«ءَآللَّهُ» بدون حكم. بنضيف المدى من النص نفسه (تلوين بس، النص ما بيتغيّرش). */
  function rangesWithFarq(t, base) {
    var words = t.split(' '), pos = 0, add = [], any = false;
    for (var i = 0; i < words.length; i++) {
      var w = words[i], ws = pos;
      pos += w.length + 1;
      if (!isFarqWord(w)) continue;
      var a0 = ws + w.indexOf(FARQ_PFX) + FARQ_PFX.length - 1;   /* موضع الألف الممدودة */
      var hit = false;
      for (var q = 0; q < base.length; q++) { if (base[q][0] <= a0 && a0 <= base[q][1]) { hit = true; break; } }
      if (hit) continue;
      var e0 = a0;
      while (e0 + 1 < ws + w.length && isMarkCh(t[e0 + 1])) e0++;
      add.push([a0, e0, 14]);
      any = true;
    }
    if (!any) return base;
    return base.concat(add).sort(function (x, y) { return x[0] - y[0]; });
  }

  function rangesWithFawatih(t, base, sn, ayahNum) {
    if (!isFawatih(sn, ayahNum)) return base;
    var wEnd = t.indexOf(' ');
    if (wEnd < 0) wEnd = t.length;
    var add = [];
    for (var i = 0; i < wEnd; i++) {
      if (t[i] !== '\u0653') continue;
      var p = i - 1;
      while (p >= 0 && isMarkCh(t[p]) && t[p] !== '\u0653') p--;
      if (p < 0 || isMarkCh(t[p])) continue;
      var hit = false;
      for (var q = 0; q < base.length; q++) {
        var r = base[q];
        if (r[0] <= p && p <= r[1]) { hit = true; break; }
      }
      if (hit) continue;
      add.push([p, i, 14]);
    }
    if (!add.length) return base;
    return base.concat(add).sort(function (x, y) { return x[0] - y[0]; });
  }

  function buildAyah(a, sn, prevLastWord) {
    var wrap = document.createElement('span');
    wrap.className = 'ayah';
    wrap.id = 'a' + a.n;
    wrap.dataset.a = a.n;
    wrap.dataset.s = sn;
    wrap.dataset.j = a.j;
    wrap.dataset.p = a.p;
    /* علامة الربع: النص نفسه فيه ۞ — نستخدمه هو كهدف للضغط، من غير ما نضيف رمز تاني */
    var nextQ = state.qmap && sn ? state.qmap[sn + ':' + a.n] : null;
    var rubAssigned = false;
    var words = a.t.split(' ');
    var offsets = [], pos = 0;
    words.forEach(function (w) { offsets.push(pos); pos += w.length + 1; });
    /* v463: مواضع المد اللازم الكلمي المثقل اللي بيانات التلوين سايباها من غير لون
       (حرف مدّ بعده حرف مشدّد في نفس الكلمة، زي «أَتُحَٰٓجُّوٓنِّي»: الألف بعد الحاء والواو قبل النون).
       بنحسبها من النص وقت الرسم — النص نفسه ما بيتغيّرش، ده مدى تلوين بس. */
    var ranges = state.settings.tajweed ? rangesWithFawatih(a.t, rangesWithFarq(a.t, rangesWithMissedMadd(a.t, rangesWithLazm(a.t, a.tj || []))), sn, a.n) : [];
    var ri = 0;
    words.forEach(function (w, i) {
      var wEl = document.createElement('span');
      wEl.className = 'word';
      wEl.dataset.w = i;
      wEl.dataset.a = a.n;
      wEl.dataset.s = sn;
      if (nextQ && !rubAssigned && w.indexOf('\u06DE') >= 0) {
        rubAssigned = true;
        wEl.classList.add('rub-mark');
        wEl.dataset.rub = nextQ.n;
        wEl.setAttribute('role', 'button');
        wEl.setAttribute('tabindex', '0');
      }
      var wStart = offsets[i], wEnd = wStart + w.length;
      while (ri < ranges.length && ranges[ri][1] <= wStart) ri++;
      var html = '', cursor = 0, k = ri, noColor = [];
      while (k < ranges.length && ranges[k][0] < wEnd) {
        /* الحكم بيتسند للكلمة اللي فيها الحرف صاحب الحكم (بداية المدى)، مش للكلمة اللي بعدها */
        if (ranges[k][0] < wStart) { k++; continue; }
        var s = Math.max(ranges[k][0], wStart) - wStart;
        var e = Math.min(ranges[k][1], wEnd) - wStart;   /* نهاية المدى شاملة آخر حرف */
        /* v548: ترحيل معروف في البيانات — مدى حكم النون/الميم بيبدأ بألف أو ى بعد تنوين
           («مَثَلࣰا مَّا»)، فيبان اللون على الألف بدل التنوين. نرجّعه لحرف التنوين نفسه. */
        if ((w[s] === '\u0627' || w[s] === '\u0649') && kcls0(ranges[k][2])) {
          var qb = s - 1;
          while (qb >= 0 && isMarkCh(w[qb])) qb--;
          if (qb >= 0 && qb + 1 < s && /[\u064B-\u064D\u08F0-\u08F2]/.test(w.slice(qb + 1, s))) {
            var origS = s;
            s = qb;
            if (e >= origS) e = origS - 1;
            while (e > s && isMarkCh(w[e]) === false) e--;
          }
        }
        /* v464: المديات في البيانات ممكن تتراكب (زي «ٱل» همزة وصل + «لر» لام شمسية)، فكان الحرف
           المشترك بيتكرر في الرسم والنص المعروض يختلف عن نص المصحف. بنقصّ المدى عند بداية المدى
           اللي بعده، والحرف المشترك يبقى للحكم الأخص (المدى اللي بعده). */
        if (e > w.length - 1) e = w.length - 1;
        var nxt = (k + 1 < ranges.length) ? (Math.max(ranges[k + 1][0], wStart) - wStart) : w.length;
        if (nxt < 0) nxt = 0;
        if (e >= nxt) e = nxt - 1;
        /* v459: المدى كان بيتقصّ آخر حرف (slice(s,e) مش e+1)، والعلامات اللاصقة بالحرف (شدة/مدة/تنوين/سكون)
           كانت بتفضل بره السبان — فالحرف بيتلوّن من غير علامته والعلامة تترسم لوحدها. بنمدّ المدى
           على آخر حرف + كل العلامات اللاصقة بيه، من غير ما نتعدّى بداية المدى اللي بعده. */
        while (e + 1 < w.length && e + 1 < nxt && isMarkCh(w[e + 1])) e++;
        /* v525: فى المدود نقصّ المدى عند الهمزة — الهمزة سبب للمد مش حرف مد، وكانت بتتلوّن
           مع حرف المد فتبان كأنها علامة سكت حمرا تحت الألف (خَلَٰٓئِفَ، الأنعام ١٦٥). */
        var _mcls = CLS[ranges[k][2]];
        if (_mcls && _mcls.indexOf('madda') === 0) {
          var HZ = '\u0621\u0623\u0625\u0624\u0626';
          for (var z = s; z <= e; z++) {
            if (HZ.indexOf(w[z]) >= 0) { if (z > s) e = z - 1; break; }
          }
        }
        /* v466: لو المدى علامات لاصقة بس (زي «ٰٓ» ألف خنجرية أو تنوين)، الخط بيشكّل العلامة مع
           الحرف اللي تحتها فلونها مش بيظهر. بنمدّ البداية على الحرف اللي شايل العلامة عشان الحكم يبان. */
        var onlyMarks = true, mi;
        for (mi = s; mi <= e; mi++) { if (!isMarkCh(w[mi])) { onlyMarks = false; break; } }
        if (onlyMarks) {
          var ms = s - 1;
          while (ms > 0 && isMarkCh(w[ms])) ms--;
          if (ms >= 0 && !isMarkCh(w[ms])) s = ms;
        }
        if (s < cursor) s = cursor;
        if (e >= s) {
          if (s > cursor) html += esc(w.slice(cursor, s));
          var kcls = CLS[ranges[k][2]];
          var whyAttr = '', rk = kcls;
          if (kcls && kcls.indexOf('madda') === 0) {
            /* حكم المد يُحسب من موضعه في النص (متصل/منفصل/لازم/بدل/عارض)، مش من تسمية بيانات التلوين */
            var whyKey;
            if (isFarqWord(w)) {
              /* v518: مدّ الفرق ست حركات بلون المد اللازم، واسمه في البطاقة «مدّ الفرق» */
              whyKey = 'farq'; kcls = 'madda_necessary';
            } else if (kcls === 'madda_necessary') {
              whyKey = 'lazim';
            } else {
              whyKey = maddWhy(a.t, ranges[k][0], ranges[k][1], wStart, wEnd, i, words);
              kcls = MADD_CLASS[whyKey] || kcls;
            }
            rk = whyKey;
            whyAttr = ' data-why="' + whyKey + '"';
          }
          /* هل المدى فيه الحرف صاحب الحكم (نون/ميم/تنوين) ولا هو الحرف المتأثر بس؟ */
          var seg = a.t.slice(ranges[k][0], ranges[k][1] + 1);
          var gch = '';
          for (var gi = 0; gi < seg.length; gi++) { if (!isMarkCh(seg[gi])) { gch = seg[gi]; break; } }
          var TANW_RE = /[\u064B-\u064D\u08F0-\u08F2]/;
          /* التنوين في نص المصحف ده مكتوب كمان بـ ࣰ ࣱ ࣲ (U+08F0..08F2)، فبنشوف باقي الكلمة مش المقطع بس */
          var hasTanw = TANW_RE.test(seg) || TANW_RE.test(w.slice(s));
          var gov;
          if (kcls === 'ikhafa_shafawi' || kcls === 'idgham_shafawi') gov = (gch === '\u0645');
          else if (kcls === 'ghunnah') gov = (gch === '\u0646' || gch === '\u0645');
          else gov = (gch === '\u0646') || hasTanw;
          if (TJ_NOCOLOR[kcls]) {
            /* v545: حكم مش في كتالوج tajweed4u — بلا لون على الصفحة، وشرحه يفضل في البطاقة */
            html += esc(w.slice(s, e + 1));
            noColor.push(kcls);
          } else {
            html += '<span class="tj tj-' + kcls + '" data-rk="' + rk + '" data-gov="' + (gov ? 1 : 0) + '"' + whyAttr + '>' + esc(w.slice(s, e + 1)) + '</span>';
          }
          cursor = e + 1;
        }
        k++;
      }
      if (cursor < w.length) html += esc(w.slice(cursor));
      /* هاء الضمير الموصولة (صلة صغرى/كبرى) */
      var silahKind = '';
      if (/[\u06E5\u06E6]/.test(w)) {
        var nx0 = words[i + 1] || '', f0 = '';
        for (var q0 = 0; q0 < nx0.length; q0++) { if (!isMarkCh(nx0[q0])) { f0 = nx0[q0]; break; } }
        silahKind = (HAMZAS.indexOf(f0) >= 0) ? 'kubra' : 'sughra';
        html = html.replace(/(\u0647[\u064B-\u0650\u0652]?[\u06E5\u06E6])/g, '<span class="silah silah-' + silahKind + '">$1</span>');
      }
      wEl.innerHTML = (html || esc(w)).replace(/\u06E9/g, '<span class="sajda-mark" role="button" tabindex="0">\u06E9</span>')
        /* v539: علامات الوقف (م · لا · ج · قلى · صلى · ∴) بقت في سبان لوحدها عشان تتلوّن وتتكبّر
           من غير ما يتغيّر حرف واحد من النص */
        .replace(/[\u06D6-\u06DB]/g, function (wm) { return '<span class="wq-mark">' + wm + '</span>'; })
        /* v434: علامة السكت ۜ نفسها بتبقى قابلة للمس وتفتح شرحها — بس في مواضع السكت المعروفة،
           مش في «وَيَبْصُۜطُ» و«بَصْۜطَةً» اللي السين الصغيرة فيهما لبيان قراءة الصاد سينًا */
        .replace(/\u06DC/g, function (m) { return saktTextMark(sn, a.n) ? '<span class="sakt-mark" role="button" tabindex="0">\u06DC</span>' : m; });
      /* v434: «يسٓ» و«نٓ» — العلامة مش موجودة في النص، فبنحط شارة عرض صغيرة بعد الكلمة (مفيش أي تعديل نص) */
      if (saktBadge(sn, a.n, i)) {
        var sb = document.createElement('span');
        sb.className = 'sakt-badge';
        sb.setAttribute('role', 'button');
        sb.setAttribute('tabindex', '0');
        sb.textContent = 'س';
        sb.title = 'سكتة';
        wEl.appendChild(sb);
      }
      tfWrap(wEl, w, i > 0 ? words[i - 1] : (prevLastWord || ''), words[i + 1]);
      var ruleSet = [];
      /* v545: المتماثلين ومدّ العوض بيتلوّنوا على الصفحة زي tajweed4u */
      if (state.settings.tajweed) {
        if (i > 0) {
          /* المتماثلان الصغير: الحرف الأول ساكن والثاني متحرك — ده موضع الإدغام اللي بيلوّنه الموقع.
             الحروف المتلوّنة بحكم تاني (إدغام بغنة/إخفاء) ما بنضيفش عليها لون. */
          var pv2 = words[i - 1], lastL = '', lastMk = '', firstL = '';
          for (var b1 = pv2.length - 1; b1 >= 0; b1--) {
            if (!isMarkCh(pv2[b1])) {
              lastL = pv2[b1];
              for (var b3 = b1 + 1; b3 < pv2.length && isMarkCh(pv2[b3]); b3++) lastMk += pv2[b3];
              break;
            }
          }
          for (var b2 = 0; b2 < w.length; b2++) { if (!isMarkCh(w[b2])) { firstL = w[b2]; break; } }
          /* الألف لا تبدأ كلمة إلا همزة وصل، فمالهاش متماثلان مع آخر الكلمة اللي قبلها */
          var ALF = '\u0627\u0671\u0649\u0670';
          /* النون والميم عندها أحكامها الخاصة (إدغام بغنة/إدغام شفوي) — ما نضيفش عليها متماثلين */
          var NM = '\u0646\u0645';
          if (lastL && firstL && ALF.indexOf(lastL) < 0 && ALF.indexOf(firstL) < 0 && NM.indexOf(firstL) < 0 &&
              iqNorm(lastL) === iqNorm(firstL) && !iqMoving(lastMk)) tjWrapFirstLetter(wEl, firstL);
        }
        if (/[\u064B\u08F0]$/.test(w)) tjWrapLastTanween(wEl);
      }
      Array.prototype.forEach.call(wEl.querySelectorAll('.tj'), function (sp) {
        var cls = (sp.className || '').split(/\s+/).filter(function (x) { return x.indexOf('tj-') === 0; })[0];
        if (!cls) return;
        var key = sp.dataset.rk || cls.slice(3);
        /* أحكام النون والميم: تتسند للكلمة اللي فيها الحرف صاحب الحكم بس */
        var family = /^(ikhafa|idgham|iqlab|ghunnah)/.test(key);
        if (family && sp.dataset.gov === '0') return;
        if (ruleSet.indexOf(key) < 0) ruleSet.push(key);
      });
      /* «فيها وجهان»: تعليم الكلمة وتلوينها */
      var fk = state.settings.faceyn === false ? '' : faceynOf(sn, a.n, i);
      if (fk) { wEl.classList.add('tj-faceyn'); ruleSet.push('faceyn'); wEl.dataset.fk = fk; }
      if (silahKind) ruleSet.push(silahKind === 'kubra' ? 'silah_kubra' : 'silah_sughra');
      noColor.forEach(function (nk) { if (ruleSet.indexOf(nk) < 0) ruleSet.push(nk); });
      if (ruleSet.length) wEl.dataset.tj = ruleSet.join(' ');
      /* الحكم واقع على حدود كلمتين؟ نذكر الكلمة التالية في وصف الشريحة */
      if (words[i + 1]) {
        var lastCh = '';
        for (var lc = w.length - 1; lc >= 0; lc--) { if (!isMarkCh(w[lc])) { lastCh = w[lc]; break; } }
        var endsNun = (lastCh === '\u0646' || lastCh === '\u0645') || /[\u064B-\u064D\u08F0-\u08F2]/.test(w);
        var nx = words[i + 1], firstNext = '';
        for (var fn = 0; fn < nx.length; fn++) { if (!isMarkCh(nx[fn])) { firstNext = nx[fn]; break; } }
        var CROSS = '\u064A\u0646\u0645\u0648\u0644\u0631\u0628\u0635\u0630\u062B\u0643\u062C\u0634\u0642\u0633\u062F\u0637\u0632\u0641\u062A\u0636\u0638';
        /* حرف مد في آخر الكلمة + همزة قطع في أول الكلمة اللي بعدها = مد منفصل بين كلمتين */
        var endsMadd = (lastCh === '\u0627' || lastCh === '\u0648' || lastCh === '\u064A' || lastCh === '\u0649' || lastCh === '\u0670');
        var HAMZA = '\u0621\u0623\u0625\u0624\u0626\u0622';
        var HALQ2 = '\u0621\u0623\u0625\u0624\u0626\u0622\u0647\u0639\u062D\u063A\u062E';
        if (firstNext && ((endsNun && (CROSS.indexOf(firstNext) >= 0 || HALQ2.indexOf(firstNext) >= 0)) || (endsMadd && HAMZA.indexOf(firstNext) >= 0))) {
          /* نعرض الكلمة التالية بتشكيلها كما هي في النص، ونشيل علامات الوقف فقط */
          wEl.dataset.tjn = nx.replace(/[\u06D6-\u06ED]/g, '');
        }
      }
      /* v542: المتماثلين مش محتاج بند جديد — بطاقة الكلمة عندها تحليل التقاء الحرفين
         (متماثلان/متقاربان/متجانسان + حكمه لكل القراء)، فمافيش داعي لبند مكرر يخالفه */
      /* v542: مدّ العوض — كلمة آخرها تنوين منصوب (للبطاقة بس) */
      if (/[\u064B\u08F0]\s*$/.test(w)) ruleSet.push('madda_ewad');
      if (ruleSet.length) wEl.dataset.tj = ruleSet.join(' ');
      /* حساب التقاء الحرفين بيتأجّل لوقت لمس الكلمة (openWord) بدل ما يتحسب لكل كلمة في السورة */
      wrap.appendChild(wEl);
      wrap.appendChild(document.createTextNode(' '));
    });
    /* v548: منع الترحيل — لو الحرف المتأثر (اللي في أول الكلمة) متلوّن بنفس حكم الحرف
       الصاحب اللي في آخر الكلمة اللي قبله، نشيل لون المتأثر عشان اللون يبقى على حرف الحكم بس.
       ولو مفيش لون على الحرف الصاحب (زي ما البيانات بتعمل في بعض المواضع) بيفضل اللون مكانه. */
    if (state.settings.tajweed) {
      var dWords = wrap.querySelectorAll('.word');
      for (var dw = 1; dw < dWords.length; dw++) {
        (function (cur, prev) {
          Array.prototype.slice.call(cur.querySelectorAll('.tj[data-gov="0"]')).forEach(function (sp) {
            var dcls = (sp.className || '').split(/\s+/).filter(function (x) { return x.indexOf('tj-') === 0; })[0];
            if (!dcls) return;
            if (prev.querySelector('.' + dcls)) {
              /* الحرف الصاحب متلوّن بالفعل — نشيل لون المتأثر */
              sp.parentNode.replaceChild(document.createTextNode(sp.textContent), sp);
              return;
            }

          });
        })(dWords[dw], dWords[dw - 1]);
      }
      /* v551: المدّ الطبيعي بعد شيل الألوان المزدوجة، عشان الحرف اللي كان متلوّن
         بحكم متأثر واتشال لونه ياخد لون المد الطبيعي بدل ما يفضل أسود */
      var mWords = wrap.querySelectorAll('.word');
      Array.prototype.forEach.call(mWords, function (mEl, mi) {
        var nw = mWords[mi + 1] ? mWords[mi + 1].textContent : '';
        tjNaturalMadd(mEl, mEl.textContent, nw, mi === mWords.length - 1);
      });
      /* v552: حرف مدّ في آخر الكلمة والكلمة اللي بعدها بادئة بهمزة = مدّ منفصل (أحمر)
         حتى لو البيانات أو الحساب سمّوه طبيعي — ده حكم المنفصل عند حفص */
      var HZW = '\u0621\u0623\u0625\u0624\u0626\u0622';
      Array.prototype.forEach.call(mWords, function (mEl, mi) {
        var nx2 = mWords[mi + 1] ? (mWords[mi + 1].textContent || '') : '';
        var nf2 = '';
        for (var q2 = 0; q2 < nx2.length; q2++) { if (!isMarkCh(nx2[q2])) { nf2 = nx2[q2]; break; } }
        if (!nf2 || HZW.indexOf(nf2) < 0) return;
        var lastSpan = null;
        Array.prototype.forEach.call(mEl.querySelectorAll('.tj-madda_normal'), function (sp) {
          var rest = (sp.textContent || '').replace(/[\u064B-\u0655\u0670\u06D6-\u06ED]/g, '');
          if (!/[\u0627\u0622\u0649\u0648\u064A]$/.test(rest)) return;
          /* لازم يكون آخر شيء في الكلمة — نقيس من نهاية السبان لآخر الكلمة */
          var after = '';
          try {
            var rr = document.createRange();
            rr.setStartAfter(sp);
            rr.setEnd(mEl, mEl.childNodes.length);
            after = rr.toString();
          } catch (e) { after = ''; }
          if (after.replace(/[\u06D6-\u06ED\s]/g, '').length) return;
          lastSpan = sp;
        });
        if (lastSpan) { lastSpan.className = 'tj tj-madda_permissible'; lastSpan.dataset.why = 'munfasil'; }
      });
    }
    var num = document.createElement('span');
    num.className = 'ayah-num';
    num.dataset.a = a.n;
    num.dataset.d = String(a.n).length;
    num.textContent = ar(a.n);
    wrap.appendChild(num);
    if (state.surah && state.surah.n === 1 && a.n === 1) wrap.classList.add('basmala-line');
    return wrap;
  }



  /* ===== التقاء الحرفين: المتماثلان والمتجانسان والمتقاربان والمتباعدان =====
     التعريفات على وزارة الأوقاف المصرية: صغير = الأول ساكن والثاني متحرك،
     كبير = الحرفان متحركان، مطلق = الأول متحرك والثاني ساكن. */
  var IQ_MAKH = {};
  (function () {
    var G = ['أه', 'عح', 'غخ', 'ق', 'ك', 'جشي', 'ض', 'ل', 'ن', 'ر', 'تدط', 'صسز', 'ثذظ', 'ف', 'بمو', 'ا'];
    for (var g = 0; g < G.length; g++) for (var i = 0; i < G[g].length; i++) IQ_MAKH[G[g][i]] = g + 1;
    IQ_MAKH['ء'] = 1; IQ_MAKH['أ'] = 1; IQ_MAKH['إ'] = 1; IQ_MAKH['آ'] = 1; IQ_MAKH['ٱ'] = 1;
    IQ_MAKH['ؤ'] = 15; IQ_MAKH['ئ'] = 6; IQ_MAKH['ى'] = 6; IQ_MAKH['ة'] = 10;
  })();
  var IQ_HEMS = 'تثحخفضشسكه', IQ_SHID = 'أجدطقبكت', IQ_HARAKA = '\u064B\u064C\u064D\u064E\u064F\u0650';
  function iqNorm(c) {
    return { 'أ': 'ء', 'إ': 'ء', 'آ': 'ء', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه' }[c] || c;
  }
  function iqLetters(word) {
    var out = [], i = 0;
    while (i < word.length) {
      var c = word[i];
      if (isMarkCh(c)) { i++; continue; }
      var j = i + 1, mk = '';
      while (j < word.length && isMarkCh(word[j])) { mk += word[j]; j++; }
      out.push([c, mk]); i = j;
    }
    return out;
  }
  function iqMoving(mk) {
    for (var i = 0; i < mk.length; i++) if (IQ_HARAKA.indexOf(mk[i]) >= 0 || mk[i] === '\u0651') return true;
    return false;
  }
  function iqKind(a, b) {
    var A = iqNorm(a), B = iqNorm(b);
    if (A === B) return 'متماثلان';
    var ma = IQ_MAKH[A] || 0, mb = IQ_MAKH[B] || 0;
    if (!ma || !mb) return 'متباعدان';
    if (ma === mb) return 'متجانسان';
    if (Math.abs(ma - mb) === 1) return 'متقاربان';
    if ((IQ_HEMS.indexOf(A) >= 0) === (IQ_HEMS.indexOf(B) >= 0) &&
        (IQ_SHID.indexOf(A) >= 0) === (IQ_SHID.indexOf(B) >= 0)) return 'متقاربان';
    return 'متباعدان';
  }
  function iqBoundary(w1, w2) {
    var A = iqLetters(w1), B = iqLetters(w2);
    if (!A.length || !B.length) return null;
    while (A.length > 1 && iqNorm(A[A.length - 1][0]) === 'ا' &&
           (!A[A.length - 1][1] || !iqMoving(A[A.length - 1][1]))) A.pop();
    if (iqNorm(B[0][0]) === 'ا' && B.length > 1) B = B.slice(1);
    if (!A.length || !B.length) return null;
    var l1 = A[A.length - 1][0], m1 = A[A.length - 1][1], l2 = B[0][0], m2 = B[0][1];
    var mv1 = iqMoving(m1), mv2 = iqMoving(m2);
    var st = (!mv1 && mv2) ? 'صغير' : ((mv1 && mv2) ? 'كبير' : ((mv1 && !mv2) ? 'مطلق' : ''));
    if (!st) return null;
    var A1 = iqNorm(l1);
    if (A1 === 'ا' || A1 === 'و' || A1 === 'ي') return null;
    if (/[\u064B-\u064D\u08F0-\u08F2]/.test(m1)) return null;
    if (A1 === 'ن' && !iqMoving(m1)) return null;
    var kd = iqKind(l1, l2);
    return { kind: kd, state: st, l1: l1, l2: l2, madd: false, hukm: iqHukm(kd, st, l1, l2) };
  }
  function iqHukm(kind, state, l1, l2) {
    var A = iqNorm(l1), B = iqNorm(l2), pair = A + B;
    if (state === 'مطلق') return 'إظهار وجوبًا';
    if (state === 'كبير') return 'إظهار لجميع القراء (ما عدا السوسي)';
    if (kind === 'متماثلان') return 'إدغام واجب';
    if (kind === 'متجانسان') {
      if (['دت', 'تد', 'تط', 'ذظ', 'ثذ', 'بم'].indexOf(pair) >= 0) return 'إدغام واجب';
      return 'إظهار';
    }
    if (kind === 'متقاربان') {
      if (pair === 'لر') return 'إظهار عند حفص، ولغيره إدغام (وحفص له سكتة في «بَلۡ رَانَ»)';
      return 'إظهار';
    }
    return 'إظهار';
  }

  /* ---------- تصنيف المد من موضعه في الآية، لا من تسمية بيانات التلوين ---------- */
  var HAMZAS = 'أإآؤئء';
  function isMarkCh(ch) {
    var c = ch.charCodeAt(0);
    return (c >= 0x064B && c <= 0x065F) || c === 0x0670 || (c >= 0x06D6 && c <= 0x06ED) || (c >= 0x08E3 && c <= 0x08FF) || c === 0x0653 || c === 0x0654 || c === 0x0655;
  }
  function maddWhy(t, s, e, wStart, wEnd, wordIdx, words) {
    var ch = '', q;
    /* v461: المدى شاملاً آخر حرف (كان q < e فبيقصّ آخر حرف)، ولو المدى علامات بس (مثل «ٰٓ»)
       بنرجّع لحرف المد اللي قبل العلامة بدل ما نبدأ العدّ من أول الآية. */
    for (q = s; q <= e; q++) {
      if (t[q] === '\u0670') { ch = '\u0627'; break; }
      if (!isMarkCh(t[q])) { ch = t[q]; break; }
    }
    /* همزة بعد حرف المدّ داخل الشريحة نفسها = متصل، والهمزة السابقة لا تُحسب (بدل) */
    var mpos = -1;
    for (q = s; q <= e; q++) { if (t[q] === '\u0670' || !isMarkCh(t[q])) { mpos = q; break; } }
    if (mpos < 0) {
      var pb = s - 1;
      while (pb >= wStart && isMarkCh(t[pb])) pb--;
      if (pb >= wStart) { mpos = pb; ch = (t[pb] === '\u0670') ? '\u0627' : t[pb]; }
    }
    if (mpos < 0) mpos = s;
    for (q = mpos + 1; q <= e; q++) {
      if (HAMZAS.indexOf(t[q]) >= 0) {
        /* «يَٰٓأَيُّهَا» و«يَٰٓأَيُّكُم»: هي «يا» + «أيّها» في الرسم موصولة ← منفصل لا متصل */
        if (t[mpos] === '\u0670' && /^\u064A[\u064B-\u0650]?\u0670/.test(t.slice(wStart, wStart + 4))) return 'munfasil';
        return 'muttasil';
      }
    }
    /* بدل: همزة قبل حرف المد داخل الكلمة */
    var p = s - 1, prev = '', prevMarks = '';
    while (p >= wStart && isMarkCh(t[p])) p--;
    if (p >= wStart) {
      prev = t[p];
      var m = p + 1;
      while (m < s && isMarkCh(t[m])) { prevMarks += t[m]; m++; }
    }
    /* v478: بدل حقيقي بس — الهمزة لازم تكون قبل حرف مدّ (ا/و/ي) مباشرة، والمدى لازم يبدأ بحرف المد نفسه.
       قبل كده كان شرط «prev همزة» بيمشي على '' كمان (indexOf('')=0)، فكلمات زي «كَانَ» و«مَا» و«فِي»
       كانت بتتاخد بدل كاملها، ومديات مقتطعة من نص الكلمة زي «لَّا» في «إِلَّا» كانت بتتاخد بدل. */
    if (prev && HAMZAS.indexOf(prev) >= 0 && (ch === '\u0627' || ch === '\u0648' || ch === '\u064A')) return 'badal';
    var isLin = (ch === 'و' || ch === 'ي') && prevMarks.indexOf('\u064E') >= 0;
    var lastWord = (wordIdx === words.length - 1);
    var i = e + 1;
    while (i < t.length && isMarkCh(t[i])) i++;
    /* «قَالُوٓاْ»: ألف صامتة بعد حرف المد — نتخطاها ونحكم بما بعدها */
    if (t[i] === '\u0627' || t[i] === '\u0670') {
      i++;
      while (i < t.length && isMarkCh(t[i])) i++;
    }
    var atWordEnd = (i >= t.length) || (t[i] === ' ');
    if (!atWordEnd) {
      if (HAMZAS.indexOf(t[i]) >= 0) return 'muttasil';
      var j = i + 1, mk = '';
      while (j < t.length && isMarkCh(t[j])) { mk += t[j]; j++; }
      if (mk.indexOf('\u0651') >= 0 || mk.indexOf('\u0652') >= 0) return 'lazim';
      /* العارض للسكون: مدة متبوعة بآخر حرف في الكلمة الموقوف عليها */
      if (lastWord) {
        var after = 0, q2;
        for (q2 = i; q2 < wEnd; q2++) { if (!isMarkCh(t[q2])) after++; }
        if (after <= 1) return isLin ? 'lin' : 'arid';
      }
      return 'tabiei';
    }
    /* حرف المد في آخر الكلمة: همز في أول الكلمة التالية = منفصل */
    var j2 = i + 1;
    while (j2 < t.length && isMarkCh(t[j2])) j2++;
    if (j2 < t.length && HAMZAS.indexOf(t[j2]) >= 0) return 'munfasil';
    if (lastWord) return isLin ? 'lin' : 'arid';
    return 'tabiei';
  }

  /* شرح كل نوع مد بحسب موضعه */
  var WHY_INFO = {
    tabiei: { name: 'مدّ طبيعي', cause: 'حرف مدّ ليس بعده همز ولا سكون', plain: 'يُمدّ حركتين فقط.',
      examples: 'قال، يقول، قيل', ref: 'أوقاف — المد والقصر · تحفة الأطفال' },
    badal: { name: 'مدّ بدل', cause: 'همزة قبل حرف المد في الكلمة نفسها', plain: 'يُمدّ حركتين عند حفص كالمد الطبيعي.',
      examples: 'آمنوا، إيمانًا، أوتوا', ref: 'الوجيز في علم التجويد ص30 · هداية القاري' },
    muttasil: { name: 'مدّ واجب (متصل)', cause: 'حرف مدّ بعده همز في الكلمة نفسها', plain: 'أربع أو خمس حركات وصلاً ووقفًا، ولا يجوز قصره، وست وقفًا على الهمزة المتطرفة.',
      examples: 'السماء، جاء، سوء، استحياء', ref: 'إسلام ويب — فتوى 49979 · أوقاف · هداية القاري' },
    munfasil: { name: 'مدّ جائز (منفصل)', cause: 'حرف مدّ في آخر الكلمة، والهمز في أول الكلمة التالية', plain: 'أربع حركات (المقدَّم) أو خمس عند حفص، ثم القصر حركتان من طريق طيبة النشر لا من الشاطبية.',
      examples: 'بما أنزل، يا أيها', ref: 'إسلام ويب — فتوى 49979 · هداية القاري' },
    arid: { name: 'مدّ عارض للسكون', cause: 'حرف مدّ في آخر الكلمة الموقوف عليها، سكن لأجل الوقف', plain: '٢ أو ٤ أو ٦ عند الوقف وكلها جائزة، والتوسط والإشباع أصلان والقصر مع الحدر.',
      examples: 'الرحيم، نستعين', ref: 'الوجيز في علم التجويد ص30 · أوقاف' },
    lazim: { name: 'مدّ لازم', cause: 'حرف مدّ بعده سكون أصلي ثابت وصلاً ووقفًا', plain: 'ست حركات.',
      examples: 'الضالين، الم', ref: 'أوقاف — المد والقصر · الجزرية' },
    lin: { name: 'مدّ لين', cause: 'واو أو ياء ساكنة مفتوح ما قبلها في آخر الكلمة الموقوف عليها', plain: 'لا مدّ فيها وصلاً، وعند الوقف ٢ أو ٤ أو ٦ وكلها جائزة، والتوسط والإشباع أصلان والقصر مع الحدر.',
      examples: 'خوف، بيت، شيء', ref: 'إسلام ويب — فتوى 71008 · هداية القاري' }
  };

  function ayahByNum(n) {
    if (!state.surah) return null;
    return state.surah.ayahs.filter(function (a) { return a.n === n; })[0];
  }

  /* ---------- مصادر التفسير (تحميل عند الطلب + كاش) ---------- */
  var TAFSIR_SRC = [
    { key: 'moyassar', name: 'التفسير الميسر', short: 'مجمع الملك فهد', author: 'مجمع الملك فهد لطباعة المصحف الشريف', local: true },
    { key: 'tabari', name: 'جامع البيان', short: 'الطبري', author: 'الإمام محمد بن جرير الطبري', slug: 'ar-tafsir-al-tabari' },
    { key: 'ibnkathir', name: 'تفسير القرآن العظيم', short: 'ابن كثير', author: 'الحافظ ابن كثير', slug: 'ar-tafsir-ibn-kathir' },
    { key: 'saadi', name: 'تيسير الكريم الرحمن', short: 'السعدي', author: 'الشيخ عبد الرحمن بن ناصر السعدي', slug: 'ar-tafsir-as-saadi' }
  ];
  var TF_CACHE = 'mushaf-tafsir-v1', TF_MEM = {};
  function tfByKey(k) {
    for (var i = 0; i < TAFSIR_SRC.length; i++) { if (TAFSIR_SRC[i].key === k) return TAFSIR_SRC[i]; }
    return TAFSIR_SRC[0];
  }
  function loadAyahTafsir(key, sn, an, localText) {
    var src = tfByKey(key);
    if (src.local) return Promise.resolve(localText || '');
    var memKey = src.key + ':' + sn + ':' + an;
    if (TF_MEM[memKey]) return Promise.resolve(TF_MEM[memKey]);
    var url = 'https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/' + src.slug + '/' + sn + '/' + an + '.json';
    var fromCache = (window.caches && caches.open(TF_CACHE))
      ? caches.open(TF_CACHE).then(function (c) { return c.match(url); }).catch(function () { return null; })
      : Promise.resolve(null);
    return fromCache.then(function (hit) {
      if (hit) return hit.json();
      return dfetch(url).then(function (r) {
        if (!r.ok) throw new Error('tf ' + r.status);
        var copy = r.clone();
        if (window.caches) caches.open(TF_CACHE).then(function (c) { c.put(url, copy); }).catch(function () { });
        return r.json();
      });
    }).then(function (j) {
      var t = String(j.text || '').replace(/<[^>]+>/g, '').trim();
      TF_MEM[memKey] = t;
      return t;
    }).catch(function () { return null; });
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

  /* شرح أحكام التجويد عند الضغط على الكلمة — الأبيات من المقدمة الجزرية */
  var JZ = 'المقدمة الجزرية لابن الجزري';
  function openTajweedRule(w) {
    var wid = (w.dataset.a || '') + ':' + (w.dataset.w || '');
    if (state.tjWord === wid && !$('#sheet').hidden) { state.tjWord = null; closeSheet(); return; }
    state.tjWord = wid;
    var letters = [];
    w.querySelectorAll('.tj').forEach(function (sp) { letters.push(sp.textContent); });
    var html = '<h3>الحكم التجويدى</h3><div class="section-sub">في كلمة «' + esc(w.textContent) + '»' +
      (letters.length ? ' — على: «' + esc(letters.join('، ')) + '»' : '') + '</div>';
    var seen = [], items = [];
    w.querySelectorAll('.tj').forEach(function (sp) {
      var cls = (sp.className || '').split(/\s+/).filter(function (x) { return x.indexOf('tj-') === 0; })[0];
      if (!cls) return;
      var key = cls.slice(3), why = sp.getAttribute('data-why');
      var id = why ? 'why:' + why : 'key:' + key;
      if (seen.indexOf(id) >= 0) return;
      seen.push(id);
      items.push({ key: key, why: why, letter: sp.textContent });
    });
    items.forEach(function (it) {
      var info = (it.why && WHY_INFO[it.why]) || TJ_INFO[it.key] || {
        n: (RULES[it.key] && RULES[it.key][0]) || it.key, d: '', h: '', m: '', why: '',
        ex: '', ref: '', tj: it.key
      };
      html += ruleCard(info, it.letter);
    });
    html += '<div class="dua-src">تصنيف المد محسوب من موضع الكلمة في الآية. والأبيات من تحفة الأطفال والمقدمة الجزرية، والتلوين من بيانات التجويد في quran.com (حفص).</div>';
    openSheet(html);
  }

  /* علامة الوقف اللي على الكلمة، من بيانات قسم الوقف */
  function waqfOf(word) {
    if (!word || !state.waqf || !state.waqf.marks) return null;
    for (var i = 0; i < state.waqf.marks.length; i++) {
      var m = state.waqf.marks[i];
      if (m.sym && word.indexOf(m.sym) >= 0) return m;
    }
    return null;
  }

  var IQ_NAMES = ['', 'أقصى الحلق', 'وسط الحلق', 'أدنى الحلق', 'أقصى اللسان', 'أقصى اللسان تحت مخرج القاف',
    'وسط اللسان', 'حافة اللسان', 'أدنى حافة اللسان', 'طرف اللسان', 'طرف اللسان', 'طرف اللسان وأصول الثنايا',
    'طرف اللسان مع الثنايا السفلى', 'طرف اللسان مع أطراف الثنايا العليا', 'باطن الشفة السفلى مع الثنايا العليا',
    'الشفتان', 'الجوف'];
  /* v543: شرح مبسّط + سبب + حكم كل قراءة لأنواع التقاء الحرفين — للبطاقة بس */
  var IQ_DOC = {
    'متماثلان': {
      d: 'حرفان اتحدا مخرجًا وصفة، يعني الحرف نفسه مكرر في آخر كلمة وأول الكلمة اللي بعدها.',
      h: 'الصغير (الأول ساكن): إدغام واجب بلا غنّة، إلا النون والميم فبغنة. الكبير (الأول متحرك): إظهار لجميع القراء ما عدا السوسي. المطلق: إظهار وجوبًا.'
    },
    'متجانسان': {
      d: 'حرفان اتحدا مخرجًا واختلفا صفة، زي الدال والتاء والطاء.',
      h: 'الصغير يُدغم وجوبًا في خمسة مواضع: تاء التأنيث في الطاء، والطاء في التاء، وتاء التأنيث في الدال، والدال في التاء، والذال في الظاء. ويجوز الإدغام في الثاء في الذال «يَلۡهَث ذَّٰلِكَ» والباء في الميم «ٱرۡكَب مَّعَنَا» وهو المروي عن حفص من الشاطبية. والكبير والمطلق إظهار.'
    },
    'متقاربان': {
      d: 'حرفان تقاربا في المخرج أو في الصفة من غير اتحاد.',
      h: 'الصغير يُظهره حفص، إلا اللام في الراء «قُل رَّبِّ» فحفص يُظهر وله سكتة في «بَلۡ رَانَ»، وغير حفص يُدغم. والكبير والمطلق إظهار.'
    }
  };
  var IQ_SRC = 'المصدر: تحفة الأطفال (الأبيات ٣٠–٣٢) · المقدمة الجزرية — باب المتماثلين والمتقاربين والمتجانسين · وزارة الأوقاف المصرية — المثلان والمتقاربان والمتجانسان والمتباعدان.';

  function iqWhy(iq) {
    var A = iqNorm(iq.l1), B = iqNorm(iq.l2);
    var wa = IQ_NAMES[IQ_MAKH[A] || 0] || '', wb = IQ_NAMES[IQ_MAKH[B] || 0] || '';
    if (iq.kind === 'متماثلان') return 'اتحدا مخرجًا وصفة (' + wa + ').';
    if (iq.kind === 'متجانسان') return 'اتحدا مخرجًا (' + wa + ') واختلفا صفة.';
    if (iq.kind === 'متقاربان') return 'تقاربا مخرجًا أو صفة (' + wa + (wb && wb !== wa ? ' / ' + wb : '') + ').';
    return 'تباعدا مخرجًا وصفة (' + wa + ' / ' + wb + ').';
  }

  /* v410: حكم حدّ الكلمتين (نون ساكنة أو تنوين + أول حرف منطوق في الكلمة التالية) */
  function boundaryNun(w, nextWord) {
    if (!w || !nextWord) return null;
    var last = -1, i;
    for (i = 0; i < w.length; i++) { if (!isMarkCh(w[i])) last = i; }
    if (last < 0) return null;
    var trail = w.slice(last + 1);
    var iqlabSign = trail.indexOf('\u06E2') >= 0;
    var tanween = /[\u064B-\u064D\u08F0-\u08F2]/.test(trail);
    var noonSakin = (w[last] === '\u0646') && (/[\u0652\u06E1]/.test(trail) || !/[\u064E\u064F\u0650\u0651]/.test(trail));
    if (!iqlabSign && !tanween && !noonSakin) return null;
    var bases = [];
    for (i = 0; i < nextWord.length; i++) { if (!isMarkCh(nextWord[i])) bases.push(nextWord[i]); }
    if (!bases.length) return null;
    var f = bases[0];
    /* v416: الكلمة التالية بهمزة وصل → نون التنوين/النون الساكنة تتحرك بالكسر (التقاء الساكنين)،
       فتخرج من أحكام النون الساكنة والتنوين. قرار أحمد: ما يظهرش عليها أي حكم ولا لون —
       تفضل زي بيانات المصدر بالظبط. */
    if (f === '\u0671' || f === '\u0627') return null;
    var HALQ = '\u0621\u0623\u0625\u0624\u0626\u0622\u0647\u0639\u062D\u063A\u062E';
    var key;
    if (iqlabSign || f === '\u0628') key = 'iqlab';
    else if ('\u064A\u0646\u0645\u0648'.indexOf(f) >= 0) key = 'idgham_ghunnah';
    else if ('\u0644\u0631'.indexOf(f) >= 0) key = 'idgham_wo_ghunnah';
    else if (HALQ.indexOf(f) >= 0) key = 'izhar_halqi';
    else key = 'ikhafa';
    return { key: key, next: f };
  }

  /* v454: الإظهار الشفوي — ميم ساكنة بعدها حرف غير الباء والميم (بطلب أحمد: الحكم في البطاقة بس،
     من غير أي لون أو علامة في الصفحة). */
  function shafawiRule(w, nextWord) {
    if (!w) return null;
    var bases = [], i;
    for (i = 0; i < w.length; i++) if (!isMarkCh(w[i])) bases.push({ ch: w[i], i: i });
    for (var b = 0; b < bases.length; b++) {
      if (bases[b].ch !== '\u0645') continue;
      var start = bases[b].i + 1;
      var end = (b + 1 < bases.length) ? bases[b + 1].i : w.length;
      var trail = w.slice(start, end);
      var sakin = /[\u0652\u06E1]/.test(trail) || !/[\u064E\u064F\u0650\u0651]/.test(trail);
      if (!sakin) continue;
      var nxt = (b + 1 < bases.length) ? bases[b + 1].ch : null;
      var where = 'word';
      if (!nxt && nextWord) {
        for (var k = 0; k < nextWord.length; k++) {
          if (!isMarkCh(nextWord[k])) { nxt = nextWord[k]; where = 'boundary'; break; }
        }
      }
      if (!nxt) continue;
      if (nxt === '\u0628' || nxt === '\u0645') continue;      /* إخفاء أو إدغام شفوي — لهم أحكامهم */
      if (nxt === '\u0671' || nxt === '\u0627') continue;      /* همزة وصل: مفيش حكم */
      return { next: nxt, where: where };
    }
    return null;
  }

  function endsWithShadda(w) {
    var last = -1, i;
    for (i = 0; i < w.length; i++) { if (!isMarkCh(w[i])) last = i; }
    if (last < 0) return false;
    var c = w[last];
    if (c !== '\u0646' && c !== '\u0645') return false;
    return w.slice(last + 1).indexOf('\u0651') >= 0;
  }

  /* v422: فواتح السور — الحكم في اسم الحرف مش في رسمه، فبيتقال في بطاقة الكلمة بالكلام من غير تلوين */
  var MUQ_SEQ = ['الم', 'المص', 'المر', 'الر', 'كهيعص', 'طه', 'طسم', 'طس', 'يس', 'ص', 'حم', 'عسق', 'ق', 'ن'];
  var MUQ_NAMES = {
    'الم': 'أَلِفْ لَامْ مِيمْ', 'المص': 'أَلِفْ لَامْ مِيمْ صَادْ', 'المر': 'أَلِفْ لَامْ مِيمْ رَاءْ',
    'الر': 'أَلِفْ لَامْ رَاءْ', 'كهيعص': 'كَافْ هَاءْ يَاءْ عَيْنْ صَادْ', 'طه': 'طَاءْ هَاءْ',
    'طسم': 'طَاءْ سِينْ مِيمْ', 'طس': 'طَاءْ سِينْ', 'يس': 'يَاءْ سِينْ', 'ص': 'صَادْ',
    'حم': 'حَاءْ مِيمْ', 'عسق': 'عَيْنْ سِينْ قَافْ', 'ق': 'قَافْ', 'ن': 'نُونْ'
  };
  function muqattaaOpening(sn, a, wordIdx, w) {
    if (wordIdx !== 0 || !a) return '';
    if (!(a.n === 1 || (sn === 42 && a.n === 2))) return '';
    var bare = String(w || '').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F2\u08F3-\u08F9]/g, '')
      .replace(/[\u0671\u0623\u0625\u0622]/g, '\u0627');
    if (MUQ_SEQ.indexOf(bare) < 0) return '';
    return MUQ_NAMES[bare] || '';
  }

  /* v434: مواضع السكت — علامة العرض بعد الكلمة (يسٓ ١ و نٓ ١)؛ النص نفسه ما اتغيّرش */
  var SAKT_BADGE = { '36:1:0': 1, '68:1:0': 1 };
  /* مواضع السكت المكتوبة في النص بعلامة ۜ */
  var SAKT_TEXT = { '18:1': 1, '36:52': 1, '69:28': 1, '75:27': 1, '83:14': 1 };
  function saktTextMark(sn, an) { return !!SAKT_TEXT[sn + ':' + an]; }
  function saktBadge(sn, an, wi) { return !!SAKT_BADGE[sn + ':' + an + ':' + wi]; }
  function openSaktCard(sn, an) {
    var extra = (sn === 36 || sn === 68)
      ? '<div class="wq-inline"><span class="iq-mark">۞</span><span><b>مع الإظهار</b><br><span class="wq-sm-desc">في «' + (sn === 36 ? 'يسٓ' : 'نٓ') + '» النون حرف هجاء لا حرف مبنى، فحقه الفصل عمّا بعده (انفصال حكمي)، فتُظهر النون عند الواو وصلاً — رواية حفص من طريق الشاطبية. ويجوز الإدغام بغنة من طريق طيبة النشر (وجه ثانٍ لا الأصل).</span></span></div>'
      : '';
    openSheet('<h3>سكتة</h3>' +
      '<div class="section-sub">سورة ' + ar(sn) + ' · آية ' + ar(an) + '</div>' +
      '<div class="rule-box"><div><b>سكتة</b> — وقف يسير بدون تنفّس بمقدار حركتين تقريبًا، ثم تُكمل القراءة من غير قطع المعنى. العلامة في المصحف: «س» صغيرة (ۜ).</div>' +
      '<div class="wq-sm-desc" style="margin-top:6px">مواضع السكت الأربعة المشهورة في رواية حفص: الكهف ١ «عِوَجًا ۜ قَيِّمًا»، يس ٥٢ «مَرْقَدِنَا ۜ»، القيامة ٢٧ «مَنْ ۜ رَاقٍ»، المطففين ١٤ «بَلْ ۜ رَانَ»، ويُعدّ منها كذلك «مَالِيَهْ ۜ» (الحاقة ٢٨). وفي «يسٓ» و«نٓ» تُذكر مع إظهار النون عند الواو.</div></div>' +
      extra +
      '<div class="dua-src">المصادر: مصحف التجويد الملوّن (surahquran.com)، القول السديد في علم التجويد (alsunniah.com/book/4801/44).</div>');
  }

  /* v433: تنبيه إظهار نون «يسٓ» و«نٓ» عند واو ما بعدهما — رواية حفص من الشاطبية */
  function fawatihNote(sn, a) {
    if (!a || a.n !== 1) return '';
    if (sn === 36) {
      return '<div style="margin-top:8px"><b>إظهار فواتح السور</b> — نون «سِينْ» في «يسٓ» حرف هجاء لا حرف مبنى، فحقه الفصل عمّا بعده (انفصال حكمي)، فتُظهر النون عند واو «وَٱلْقُرْءَانِ» وصلاً كما تُظهر وقفًا — رواية حفص من طريق الشاطبية. ويجوز الإدغام بغنة من طريق طيبة النشر (وجه ثانٍ لا الأصل). المصدر: مصحف التجويد الملوّن (surahquran.com/mushaf-tajweed-36-page-1.html)، القول السديد في علم التجويد (alsunniah.com/book/4801/44).</div>';
    }
    if (sn === 68) {
      return '<div style="margin-top:8px"><b>إظهار فواتح السور</b> — نون «نٓ» حرف هجاء لا حرف مبنى، فحقه الفصل عمّا بعده (انفصال حكمي)، فتُظهر النون عند واو «وَٱلْقَلَمِ» وصلاً — رواية حفص من طريق الشاطبية. ويجوز الإدغام بغنة من طريق طيبة النشر (وجه ثانٍ لا الأصل).</div>';
    }
    return '';
  }

  /* v467: هل في الكلمة مدى تلوينه علامات لاصقة بس؟ (اللون بيتمدد على الحرف الشايل العلامة) */
  function wordHasMarkOnly(tj, t, wordIdx) {
    var ws = t.split(' '), offs = [], p = 0;
    ws.forEach(function (w) { offs.push(p); p += w.length + 1; });
    if (wordIdx < 0 || wordIdx >= ws.length) return false;
    var wStart = offs[wordIdx], wEnd = wStart + ws[wordIdx].length, hit = false;
    /* v468: بنحسب على نفس المديات المرسومة (بعد ضمّ المد اللازم المحسوب من النص)،
       عشان الكلمة اللي الحكم فيها على ألف خنجرية داخل مدى محسوب تعرض التوضيح كمان. */
    rangesWithLazm(t, tj || []).forEach(function (r) {
      if (r[0] < wStart || r[0] >= wEnd) return;
      var seg = t.slice(r[0], Math.min(r[1], wEnd - 1) + 1);
      if (!seg) return;
      if (!/[^\u064B-\u065F\u0670\u06D6-\u06ED\u08E3-\u08FF\u0653-\u0655]/.test(seg)) { hit = true; return; }
      /* المدى ممكن يبدأ بحرف حامل لألف خنجرية (زي «حَٰٓ» في أَتُحَٰٓجُّونِّي) — الحكم للعلامة */
      if (/\u0670/.test(seg)) hit = true;
    });
    return hit;
  }

  function openWord(sn, ayahNum, wordIdx, tjKeys, nextWord) {
    if (!sn) return;
    surahData(sn).then(function (d) {
      var a = (d.ayahs || []).filter(function (x) { return x.n === ayahNum; })[0];
      if (!a) return;
      var words = a.t.split(' ');
      var w = words[wordIdx] || '';
      if (!nextWord && words[wordIdx + 1]) nextWord = words[wordIdx + 1].replace(/[\u06D6-\u06ED]/g, '');
      /* v431: لو للكلمة معنى لوحدها نعرضه؛ ولو المصدر ربط المعنى بمجموعة كلمات نعرضه
         بس بنوضّح إنه معنى التركيب (زي «قِنْوَانٌ دَانِيَةٌ» في الأنعام ٩٩) */
      var meaning = null, meaningSpan = null;
      (a.m || []).forEach(function (m) {
        if (wordIdx < m[0] || wordIdx > m[1]) return;
        var single = (m[0] === m[1]);
        if (!meaning || (single && meaningSpan && meaningSpan[0] !== meaningSpan[1])) {
          meaning = m[2];
          meaningSpan = [m[0], m[1]];
        }
      });
      /* الأحكام من الكلمة اللي اتلمست نفسها، مش من الآية كلها */
      var rules = [];
      (tjKeys || []).forEach(function (k) { if (k && rules.indexOf(k) < 0) rules.push(k); });
      /* v410: حكم النون الساكنة والتنوين على حدّ الكلمتين — نحسبه من الحروف نفسها
         (مش من التلوين بس)، عشان البطاقة ما تقولش «مفيش حكم» والحكم متعلّم على الكلمة اللي بعدها */
      var bnd = nextWord ? boundaryNun(w, nextWord) : null;
      if (bnd && rules.indexOf(bnd.key) < 0) rules.push(bnd.key);
      /* v426: الكلمة اللي بعدها تظهر في بطاقة الكلمة بس لو فيه حكم فعلي على الحدّ بينهم
         (نون ساكنة/تنوين أو التقاء ساكنين) — قبل كده كل بطاقة كانت بتعرض كلمتين */
      var iqPre = nextWord ? iqBoundary(w, nextWord) : null;
      /* بنضمّ الكلمة التانية للعنوان بس لما الحكم بيوصل الحرفين فعلاً (إدغام/إقلاب/إخفاء)
         أو التقاء ساكنين — الإظهار الحلقي الحرف بعده واضح ومش متصل، فالبطاقة تعرض الكلمة لوحدها
         وتفضل فيه سطر «بين الكلمتين» جوه البطاقة. */
      var JOIN_RULES = { idgham_ghunnah: 1, idgham_wo_ghunnah: 1, iqlab: 1, ikhafa: 1 };
      var showNext = !!(nextWord && ((bnd && JOIN_RULES[bnd.key]) || (iqPre && iqPre.kind !== 'متباعدان')));
      var html = '<div class="word-card">';
      /* v431: عنوان البطاقة = الكلمة اللي اتلمست بس، دايمًا. الحكم على الحدّ بين الكلمتين
         بيتشرح في بوكس الحكم تحت («بين الكلمتين: آخر … + أول …») */
      html += '<div class="word-big">' + esc(w) + '</div>';
      if (isFawatih(sn, ayahNum) && wordIdx === 0) {
        html += '<div class="rule-mq">حروف فواتح السور تُمدّ مدًّا لازمًا حرفيًّا ستّ حركات، واللون الأحمر على الحرف الشايل علامة المدّة في نص المصحف.</div>';
      }
      if (wordHasMarkOnly(a.tj, a.t, wordIdx)) {
        html += '<div class="rule-mq">اللون هنا على الحرف اللي شايل العلامة، لأن الخط بيرسم العلامة جزء منه — والحكم للعلامة نفسها (الألف الخنجرية أو التنوين) مش للحرف.</div>';
      }
      if (meaning) {
        if (meaningSpan && meaningSpan[1] > meaningSpan[0]) {
          var spanWords = words.slice(meaningSpan[0], meaningSpan[1] + 1).join(' ');
          html += '<div class="meaning"><span class="m-span">معنى «' + esc(spanWords) + '» مع بعض:</span> ' + esc(meaning) + '</div>';
        } else {
          html += '<div class="meaning">' + esc(meaning) + '</div>';
        }
      }
      html += '<div class="ref">سورة ' + esc(d.name) + ' · آية ' + ar(a.n) + '</div>';
      /* علامة وقف على الكلمة دي؟ نعرض معناها من قسم الوقف والابتداء */
      var wq = waqfOf(w);
      if (wq) {
        var wqIdx = (state.waqf && state.waqf.marks) ? state.waqf.marks.findIndex(function (x) { return x.sym === wq.sym; }) : -1;
        html += '<div class="wq-inline' + (wq.name === 'الوقف اللازم' ? ' wq-lazim-on' : '') + '"><span class="wq-sym wq-sym-sm" title="' + esc(wq.sym) + '"><span class="wq-ico wq-ico-sm" data-i="' + (wqIdx < 0 ? 0 : wqIdx) + '"></span></span>' +
          '<span><b>' + esc(wq.name) + '</b><br><span class="wq-sm-desc">' + esc(wq.desc) + '</span></span></div>';
      }
      var fk2 = faceynOf(sn, ayahNum, wordIdx);
      if (fk2 && FACEYN_DOC[fk2]) {
        var fd = FACEYN_DOC[fk2];
        html += '<div class="wq-inline faceyn-box"><span class="faceyn-mark">۞</span><span><b>فيها وجهان — ' +
          esc(fd.t) + '</b><br><span class="wq-sm-desc">' + esc(fd.d) + '</span><br>' +
          '<span class="wq-sm-desc">' + esc(fd.p) + '</span></span></div>';
      }
      /* v454: الإظهار الشفوي — بنحسبه قبل بوكس تقارب الحرفين عشان نمنع التكرار */
      var shaf = shafawiRule(w, nextWord);
      /* التقاء آخر حرف في الكلمة بأول حرف في الكلمة التالية */
      if (nextWord && !(shaf && shaf.where === 'boundary')) {
        var iq = endsWithShadda(w) ? null : iqBoundary(w, nextWord);
        if (iq && iq.kind !== 'متباعدان') {
          var iqDoc = IQ_DOC[iq.kind] || null;
          html += '<div class="wq-inline iq-box"><span class="iq-mark">⇄</span><span><b>' + esc(iq.kind + ' ' + iq.state) + '</b>' +
            ' — الحرفان: «' + esc(iq.l1) + '» و«' + esc(iq.l2) + '»<br>' +
            (iqDoc ? '<span class="wq-sm-desc">' + esc(iqDoc.d) + '</span><br>' : '') +
            '<span class="wq-sm-desc">السبب: ' + esc(iqWhy(iq)) + '</span><br>' +
            '<span class="wq-sm-desc">الحكم هنا: ' + esc(iq.hukm) + '</span>' +
            (iqDoc ? '<br><span class="wq-sm-desc">حكم النوع: ' + esc(iqDoc.h) + '</span>' : '') +
            (iqDoc ? '<br><span class="wq-sm-desc iq-src">' + esc(IQ_SRC) + '</span>' : '') +
            '</span></div>';
        }
      }
      var muqOpen = muqattaaOpening(sn, a, wordIdx, w);
      if (muqOpen) {
        html += '<div class="rule-box"><div><b>مدّ لازم في اسم الحرف</b> — الحروف المقطّعة بتتقرا بأسمائها: «' + esc(muqOpen) +
          '»، والمدّ اللازم في اسم الحرف بمقدار ٦ حركات. الحرف المكتوب نفسه مش متلوّن، لأن الحكم في اسمه مش في رسمه.</div>' +
          fawatihNote(sn, a) + '</div>';
      }
      if (!muqOpen && !rules.length && !shaf && !(nextWord && iqBoundary(w, nextWord) && iqBoundary(w, nextWord).kind !== 'متباعدان')) {
        html += '<div class="rule-box"><div>مفيش حكم تجويدي في الكلمة دي</div></div>';
      }
      if (rules.length) {
        html += '<div class="rule-box">';
        rules.forEach(function (r) {
          if (!RULES[r]) return;
          var rname = RULES[r][0], rdesc = RULES[r][1];
          /* v546: المدّ اللازم يتفصّل كلمي/حرفي زي كتالوج tajweed4u */
          if (r === 'madda_necessary' || r === 'lazim') {
            var isHarfi = isFawatih(sn, ayahNum) && wordIdx === 0;
            rname = isHarfi ? RULES.madda_lazim_harfi[0] : RULES.madda_lazim_kalimi[0];
            rdesc = isHarfi ? RULES.madda_lazim_harfi[1] : RULES.madda_lazim_kalimi[1];
          }
          html += '<div class="rule-hafs"><b>حكم حفص:</b> ' + esc(HAFS[r] || HAFS[r === 'lazim' ? 'lazim' : r] || '') + '</div>';
          html += '<div class="rule-more"><b>' + rname + '</b> — ' + rdesc + '</div>';
          if (RULES[r][2]) html += '<div class="rule-mq"><b>المقدار:</b> ' + RULES[r][2] + '</div>';
          /* v440: بيت تحفة الأطفال الخاص بالحكم — شطران في سطر واحد + مرجعه، والضغط يفتح شرحه */
          if (r === 'izhar_mutlaq') {
            html += '<button class="card-bayt" id="card-bayt-mutlaq" type="button" aria-label="شرح بيت تحفة الأطفال">' +
              '<span class="cb-half cb-sadr">إِلَّا إِذَا كَانَا بِكِلْمَةٍ فَلَا</span>' +
              '<span class="cb-sep">…</span>' +
              '<span class="cb-half cb-ajuz">تُدْغِمْ كَدُنْيَا ثُمَّ صِنْوَانٍ تَلَا</span>' +
              '<span class="cb-ref">تحفة الأطفال · باب النون الساكنة والتنوين · البيت ١١ · اضغط للشرح</span></button>';
          }
          if (r === 'ghunnah' && endsWithShadda(w)) {
            html += '<div class="wq-sm-desc" style="margin:4px 0 2px">الحرف المشدّد هنا أصله حرفان مدغمان: الأول ساكن والثاني متحرك — وده اللي بيدّي الغنة حركتين، ومفيش حكم تاني على الحرف نفسه.</div>';
          }
          if (bnd && r === bnd.key) {
            html += '<div class="wq-sm-desc" style="margin:4px 0 8px">بين الكلمتين: آخر «' + esc(w) + '» + أول «' + esc(nextWord) + '» — الحرف بعد التنوين أو النون: «' + esc(bnd.next) + '»</div>';
          }
        });
        html += '</div>';
      }
      /* v289: حكم التفخيم والترقيق في البطاقة نفسها، مع حكم التجويد (وضع النص ووضع الصفحات) */
      if (shaf) {
        html += '<div class="wq-inline iq-box"><span class="iq-mark">\u25CC</span><span><b>إظهار شفوي</b> — ' + RULES.izhar_shafawi[1] + '<br>' +
          '<span class="wq-sm-desc">الميم الساكنة قبل «' + esc(shaf.next) + '»' +
          (shaf.where === 'boundary' ? ' في أول الكلمة اللي بعدها' : ' في نفس الكلمة') + ' — تُظهر بلا غنّة.</span><br>' +
          '<span class="wq-sm-desc">تحفة الأطفال · باب الميم الساكنة: «والثالث الإظهار فى البقية … من أحرف وسمها شفويه»</span></span></div>';
      }
      var prevW = wordIdx > 0 ? (words[wordIdx - 1] || '') : '';
      /* v359: أول كلمة في الآية — ناخد آخر كلمة من الآية اللي قبلها عشان حكم الراء ولام الجلالة */
      if (!prevW) {
        var ai = -1;
        for (var z = 0; z < d.ayahs.length; z++) if (d.ayahs[z].n === a.n) { ai = z; break; }
        if (ai > 0) { var pw = (d.ayahs[ai - 1].t || '').split(' '); prevW = pw[pw.length - 1] || ''; }
      }
      var tfv = tfWordVerdict(w, prevW, nextWord);
      var tfBits = [];
      if (tfv.taf.length) tfBits.push('تفخيم: ' + tfv.taf.join('، '));
      if (tfv.raq.length) tfBits.push('ترقيق: ' + tfv.raq.join('، '));
      if (tfv.ghun) tfBits.push('غنة مفخمة');
      var tfTxt = fk2 ? 'فيها وجهان — التفصيل تحت' : (tfBits.length ? tfBits.join(' · ') : 'مفيش حرف مفخم ولا مرقق في الكلمة دي');
      html += '<div class="tf-line' + (tfBits.length || fk2 ? '' : ' tf-none') + '">' +
        '<span class="tf-k">التفخيم والترقيق</span>' +
        '<span class="tf-v">' + esc(tfTxt) + '</span></div>';
      if (tfv.items && tfv.items.length) {
        /* v414: نجمّع الحروف اللي ليها نفس الشرح في صندوق واحد بدل صناديق مكرّرة */
        var tfGroups = [], tfMap = {};
        tfv.items.forEach(function (it) {
          var gk = it.k + '|' + it.why + '|' + it.src;
          if (!tfMap[gk]) { tfMap[gk] = { k: it.k, why: it.why, src: it.src, letters: [] }; tfGroups.push(tfMap[gk]); }
          if (tfMap[gk].letters.indexOf(it.l) < 0) tfMap[gk].letters.push(it.l);
        });
        html += '<div class="tf-why-box">' + tfGroups.map(function (g) {
          var lbl = g.k === 't' ? 'تفخيم' : (g.k === 'q' ? 'ترقيق' : 'غنة مفخمة');
          return '<div class="tf-why"><b>' + lbl + ' «' + esc(g.letters.join('»، «')) + '»</b> — ' + esc(g.why) +
            ' <span class="tf-why-src">(' + esc(g.src) + ')</span></div>';
        }).join('') + '</div>';
      }
      html += '<button class="btn-primary" data-tafsir="' + a.n + '" data-s="' + sn + '">التفسير الميسر للآية</button>';
      html += '</div>';
      openSheet(html);
      var cbm = document.getElementById('card-bayt-mutlaq');
      if (cbm) cbm.addEventListener('click', function () { openTuhfaBayt(11); });
    }).catch(function () {
      try { showFail('مش قادر أحمّل بيانات السورة. اتأكد من النت وجرّب تاني.'); } catch (e) { }
      openSheet('<h3>مش قادر أحمّل السورة</h3><p class="about">اتأكد إن فيه إنترنت.</p>');
    });
  }

  function openAyahActions(sn, n) {
    var go = function (a) { openAyahActionsBody(a); };
    if (sn) {
      surahData(sn).then(function (d) {
        state.surah = d;
        var a = (d.ayahs || []).filter(function (x) { return x.n === n; })[0];
        if (a) go(a);
      }).catch(function () { });
      return;
    }
    var a0 = ayahByNum(n);
    if (a0) go(a0);
  }

  function openAyahActionsBody(a) {
    var r = reciterObj();
    var words = a.t.split(' ');
    var mean = [];
    words.forEach(function (w, i) {
      var m = null;
      (a.m || []).forEach(function (x) { if (i >= x[0] && i <= x[1] && !m) m = x[2]; });
      mean.push(m);
    });
    var html = '<h3>سورة ' + esc(state.surah.name) + ' · آية ' + ar(a.n) + '</h3>' +
      '<div class="ayah-text">' + esc(a.t) + '</div>' +
      '<div class="ayart-row"><button class="ghost-btn" id="btn-ayart" type="button">تصميم الآية ✦</button></div>' +
      '<div class="ayah-tabs" id="ayah-tabs">' +
      '<button class="active" data-tab="words">معاني الكلمات</button>' +
      '<button data-tab="tafsir">التفسير الميسر</button></div>' +
      '<div id="tab-words"><div class="wt-chips">';
    words.forEach(function (w, i) {
      /* الكلمة اللي ليها معنى مسجّل بتاخد لون + نقطة، واللي ملهاش معنى تفضل بلون النص */
      html += '<button class="wt-word' + (mean[i] ? ' has-m' : '') + '" data-w="' + i + '">' + esc(w) + '</button>';
    });
    html += '</div><div class="wt-mean" id="wt-mean"></div>' +
      '<div class="dua-src">معاني الكلمات من «السراج في بيان غريب القرآن» — وتُعرض للكلمة اللي تدوس عليها.</div></div>' +
      '<div id="tab-tafsir" hidden><div class="ayah-tabs tf-chips" id="tf-chips">' +
      TAFSIR_SRC.map(function (t) {
        return '<button type="button" data-tf="' + t.key + '"' + (t.key === (state.settings.tafsir || 'moyassar') ? ' class="active"' : '') + '>' +
          '<span class="tf-n">' + esc(t.name) + '</span><span class="tf-a">' + esc(t.short) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="tafsir-text" id="tf-text">…</div>' +
      '<div class="src" id="tf-src"></div></div>' +
      '<button class="btn-line" id="act-play" style="margin-top:12px">استمع للآية — ' + esc(r.name) + '</button>';
    openSheet(html);
    (function () {
      var ab = $('#sheet-body #btn-ayart');
      if (!ab) return;
      ab.addEventListener('click', function () {
        var sn = state.surah.n, nm = state.surah.name, tx = a.t, an = a.n;
        closeSheet();
        setTimeout(function () { openAyahArt(sn, an, tx, nm); }, 180);
      });
    })();

    /* تفسير الآية من المصدر المختار، مع إمكانية التبديل بين المصادر */
    (function () {
      var show = function (key) {
        var src = tfByKey(key);
        $$('#tf-chips button').forEach(function (b) { b.classList.toggle('active', b.dataset.tf === key); });
        var box = $('#tf-text'), lbl = $('#tf-src');
        if (box) box.textContent = '…';
        if (lbl) lbl.textContent = 'المصدر: ' + src.name + ' — ' + src.author;
        loadAyahTafsir(key, state.surah.n, a.n, a.tf).then(function (t) {
          var b2 = $('#tf-text');
          if (!b2) return;
          b2.textContent = t ? t : 'النص مش متاح دلوقتي — اتأكد من الإنترنت وحاول تاني.';
        });
      };
      $$('#tf-chips button').forEach(function (b) {
        b.addEventListener('click', function () { show(b.dataset.tf); });
      });
      show(state.settings.tafsir || 'moyassar');
    })();

    var showMean = function (i) {
      var box = $('#wt-mean');
      if (!box) return;
      box.innerHTML = mean[i] ? '<b>' + esc(words[i]) + '</b><span>' + esc(mean[i]) + '</span>'
        : '<b>' + esc(words[i]) + '</b><span class="wt-none">مفيش معنى مسجّل للكلمة دي في السراج.</span>';
      $$('#tab-words .wt-word').forEach(function (b) { b.classList.toggle('on', +b.dataset.w === i); });
      /* الكلمة المختارة تفضل ظاهرة فوق صندوق المعنى */
      var on = $('#tab-words .wt-word.on');
      if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: 'nearest' }); } catch (e) { } }
    };
    var mb = $('#wt-mean');
    if (mb) mb.innerHTML = '<span class="wt-none">دوس على أي كلمة من كلمات الآية يطلعلك معناها من «السراج في بيان غريب القرآن».</span>';
    $$('#tab-words .wt-word').forEach(function (b) {
      b.addEventListener('click', function () { showMean(+b.dataset.w); });
    });
    $$('#ayah-tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#ayah-tabs button').forEach(function (x) { x.classList.toggle('active', x === b); });
        $('#tab-words').hidden = b.dataset.tab !== 'words';
        $('#tab-tafsir').hidden = b.dataset.tab !== 'tafsir';
      });
    });
    /* v457: كان فيه ReferenceError — المتغير n مش موجود في النطاق ده (الآية اسمها a)،
       فزرار «استمع للآية» كان بيوقع من غير ما يشغّل حاجة. */
    $('#act-play').addEventListener('click', function () {
      var snPlay = (state.surah && state.surah.n) ? state.surah.n : 0;
      var anPlay = a.n;
      closeSheet();
      setTimeout(function () { if (snPlay && anPlay) playAyah(snPlay, anPlay); }, 150);
    });
  }

  function openTafsir(n, sn) {
    var render = function (a, sname) {
    var html = '<div class="tafsir-sheet">';
    html += '<h3>سورة ' + esc(sname) + ' · آية ' + ar(a.n) + '</h3>';
    html += '<div class="ayah-text">' + esc(a.t) + '</div>';
    html += '<div class="tafsir-text">' + esc(a.tf || 'لا يوجد تفسير مسجّل لهذه الآية.') + '</div>';
    html += '<div class="src">المصدر: التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف.</div>';
    html += '</div>';
    openSheet(html);
    };
    if (sn) {
      surahData(sn).then(function (d) {
        var a = (d.ayahs || []).filter(function (x) { return x.n === n; })[0];
        if (a) render(a, d.name);
      }).catch(function () { });
      return;
    }
    var a0 = ayahByNum(n);
    if (a0 && state.surah) render(a0, state.surah.name);
  }

  /* ---------- sheet ---------- */
  function openSheet(html, opts) {
    var sh = $('#sheet');
    sh.classList.toggle('drawer', !!(opts && opts.drawer));
    $('#sheet-body').innerHTML = html;
    sh.hidden = false;
    $('#overlay').hidden = false;
    document.body.style.overflow = 'hidden';
    /* v255: مدخل تاريخ للشيت — الرجوع بيقفله ويفضل في نفس الشاشة */
    state.sheetPushed = true;
    try { history.pushState({ sheet: 1, v: state.view }, ''); } catch (e) { }
    var t = $('#sheet-body [data-tafsir]');
    if (t) t.addEventListener('click', function () { closeSheet(); setTimeout(function () { openTafsir(+t.dataset.tafsir, t.dataset.s ? +t.dataset.s : null); }, 180); });
  }
  function closeSheet(silent) {
    state.navBack = null;
    var wasPushed = state.sheetPushed;
    state.sheetPushed = false;
    $('#sheet').classList.remove('drawer');
    $('#sheet').hidden = true;
    $('#overlay').hidden = true;
    document.body.style.overflow = '';
    if (!silent && wasPushed) {
      /* قفل الشيت بزرار أو بالخلفية: نشيل مدخل التاريخ عشان الرجوع الجاي يروح للشاشة اللي قبلها */
      state.ignorePop = true;
      try { history.back(); } catch (e) { }
    }
  }


  /* شرح أحكام التجويد كاملة — نص مراجَع على: وزارة الأوقاف المصرية (المد والقصر)،
     إسلام ويب (فتوى 49979 للمد المنفصل والمتصل، وفتوى 71008 لمد اللين)،
     الوجيز في علم التجويد ص29-30، هداية القاري، المقدمة الجزرية وتُحفة الأطفال. */
  var RULES_DOC = [
    { n:"المد الطبيعي", tj:"madda_normal", k:"tabiei", d:"مدّ لا يقوم الحرف إلا به، ولا يتوقف على همز ولا سكون.", h:"أصلي، لا حكم وجوب ولا جواز فيه.", m:"حركتان وصلاً ووقفًا، لا يزيد ولا ينقص.", why:"حرف مدّ (ا و ي) ليس بعده همز ولا سكون.", ex:"قال، يقول، قيل", vs:[{"s": "تحفة الأطفال", "b": "أقسام المد", "t": "وسم أولا طبيعيا وهو ... مالا توقف له على سبب"}, {"s": "تحفة الأطفال", "b": "أقسام المد", "t": "بل أى حرف غير همز أو سكون ... جا بعد مد فالطبيعى يكون"}], ref:"أوقاف — المد والقصر · تحفة الأطفال · الجزرية" },
    { n:"مد البدل", tj:"madda_normal", k:"badal", d:"همزة تتقدّم حرف المد في كلمة واحدة، وأصلها همزتان: أولاهما متحركة والثانية ساكنة أُبدلت حرف مدّ.", h:"جائز عند القراء، وحفص لا يمدّه إلا حركتين كالمد الطبيعي.", m:"حركتان عند حفص.", why:"همزة قبل حرف المد في الكلمة نفسها، وليس بعد حرف المد همز ولا سكون.", ex:"آمنوا، إيمانًا، أوتوا", vs:[{"s": "تحفة الأطفال", "b": "أحكام المد", "t": "أو قدم الهمز علي المد وذا ... بدل كآمنوا وإيمانا خذا"}], ref:"الوجيز في علم التجويد ص30 · هداية القاري · تحفة الأطفال" },
    { n:"المد المتصل", tj:"madda_obligatory", k:"muttasil", d:"حرف المد والهمز في كلمة واحدة (مثل: السماء).", h:"واجب: لا يجوز قصره، وأجمع القراء على مده.", m:"أربع حركات (المقدَّم) أو خمس، وصلاً ووقفًا، ولا يجوز قصره؛ وست وقفًا إذا كانت الهمزة متطرفة (استحياء).", why:"حرف مدّ بعده همز في الكلمة نفسها.", ex:"السماء، جاء، سوء، استحياء", vs:[{"s": "تحفة الأطفال", "b": "أحكام المد", "t": "فواجب إن جاء همز بعد مد ... في كلمة وذا بمتصل يعد"}, {"s": "المقدمة الجزرية", "b": "باب المد والقصر", "t": "وواجب إن جاء قبل همزة ... متصلا إن جمعا بكلمة"}], ref:"إسلام ويب — فتوى 49979 · أوقاف — المد والقصر · هداية القاري" },
    { n:"المد المنفصل", tj:"madda_permissible", k:"munfasil", d:"حرف المد في آخر كلمة، والهمز في أول الكلمة التالية (مثل: بما أنزل، يا أيها).", h:"جائز: يجوز قصره ومده، وليس واجبًا ولا لازمًا.", m:"أربع حركات (توسط، وهو المقدَّم والمضبوط عليه مصحف المدينة) أو خمس (فويق التوسط)، ثم حركتان (قصر) وهي رواية لحفص من طريق طيبة النشر لا من الشاطبية.", why:"حرف مدّ في آخر الكلمة، والهمز في أول الكلمة التالية.", ex:"بما أنزل، يا أيها، قالوا آمنا", notes:["من طريق الشاطبية لحفص: أربع أو خمس فقط (المقدَّم أربع)، ولا قصر فيه.", "والقصر حركتين رواية لحفص من طريق طيبة النشر (النشر).", "وفي حرز الأماني: «فإن ينفصل فالقصر بادره ... طالبًا بخلفهما يرويك درًّا ومخضلا» — والخلف في القصر لقالون والدوري عن أبي عمرو لا لحفص، ومن السبعة من الشاطبية قرأه بالمد فقط: عاصم وحمزة والكسائي وابن عامر وورش.", "ويلتزم القارئ مقدارًا واحدًا في المجلس كله.", "إسلام ويب — فتوى 175201: «فإن أكثر الطرق عن حفص جاءت بمد المنفصل، وهو الذي اقتصر عليه الداني في التيسير، والشاطبي في نظمه حرز الأماني… وقد ضبطت أكثر المصاحف برواية حفص على مد المنفصل… مثل مصحف مجمع الملك فهد بالمدينة المنورة»."], vs:[{"s": "تحفة الأطفال", "b": "أحكام المد", "t": "وجائز مد وقصر إن فصل ... كل بكلمة وهذا المنفصل"}, {"s": "المقدمة الجزرية", "b": "باب المد والقصر", "t": "وجائز إذا أتى منفصلا ... أو عرض السكون وقفا مسجلا"}], ref:"إسلام ويب — فتوى 175201 (المد المنفصل في رواية حفص) · إسلام ويب — فتوى 49979 · حرز الأماني — باب المد والقصر · مباحث في علم القراءات — أصول رواية حفص" },
    { n:"المد العارض للسكون", tj:"madda_permissible", k:"arid", d:"حرف مدّ أو لين بعده حرف سكن لأجل الوقف فقط، فإذا وصلت تحرّك.", h:"جائز عند الوقف لجميع القراء.", m:"٢ أو ٤ أو ٦ حركات عند الوقف، وكلها جائزة — والتوسط (٤) والإشباع (٦) هما الأصلان، والقصر (٢) مع الحدر؛ وإذا وُصل رجع طبيعيًّا حركتين.", why:"سكون عارض بسبب الوقف على آخر الكلمة.", ex:"الرحيم، نستعين، العالمين", vs:[{"s": "تحفة الأطفال", "b": "أحكام المد", "t": "ومثل ذا إن عرض السكون ... وقفا كتعلمون نستعين"}], ref:"الوجيز في علم التجويد ص30 · أوقاف · تحفة الأطفال" },
    { n:"مد اللين", tj:"madda_permissible", k:"lin", d:"الواو والياء الساكنتان المفتوح ما قبلهما (خوف، بيت)، ولا يشترط أن يكون بعدهما همز.", h:"لا مدّ فيهما وصلاً، وعند الوقف على سكون عارض حكمهما حكم العارض للسكون.", m:"٢ أو ٤ أو ٦ حركات وقفًا فقط، وكلها جائزة — والتوسط والإشباع هما الأصلان، والقصر مع الحدر؛ ولا مدّ فيها وصلاً.", why:"واو أو ياء ساكنة مفتوح ما قبلها في آخر الكلمة الموقوف عليها.", ex:"خوف، بيت، يوم، شيء، سوء", vs:[{"s": "تحفة الأطفال", "b": "أقسام المد", "t": "واللين منها اليا وواو سكنا ... إن انفتاح قبل كل أعلنا"}], ref:"إسلام ويب — فتوى 71008 · هداية القاري · تحفة الأطفال" },
    { n:"المد اللازم", tj:"madda_necessary", k:"lazim", d:"حرف مدّ بعده سكون أصلي ثابت وصلاً ووقفًا، وأقسامه أربعة: كلمي مثقل ومخفف، وحرفي مثقل ومخفف.", h:"لازم عند جميع القراء.", m:"ست حركات.", why:"سكون أصلي بعد حرف المد.", ex:"الضالين (كلمي مثقل)، آلآن (كلمي مخفف)، الم (حرفي)", vs:[{"s": "تحفة الأطفال", "b": "أحكام المد", "t": "ولازم إن السكون أصلا ... وصلا ووقفا بعد مد طولا"}, {"s": "تحفة الأطفال", "b": "أقسام المد اللازم", "t": "أقسام لازم لديهم أربعة ... وتلك كلمي وحرفي معه"}, {"s": "المقدمة الجزرية", "b": "باب المد والقصر", "t": "فلازم إن جاء بعد حرف مد ... ساكن حالين وبالطول يمد"}], ref:"أوقاف — المد والقصر · تحفة الأطفال · الجزرية" },
    { n:"مدّ الفرق", tj:"madda_necessary", k:"farq", d:"همزة الاستفهام إذا دخلت على همزة الوصل في «ال» التعريف أُبدلت همزة الوصل ألفًا مدّية، فتُمدّ ست حركات؛ ليُفرَّق بين الاستفهام والخبر.", h:"واجب، وهو من قبيل المد اللازم الكلمي المخفف؛ ولا يجوز قصره.", m:"ست حركات وجوبًا، وصلاً ووقفًا (مثل المد اللازم).", why:"اجتماع همزة الاستفهام مع همزة الوصل في «ال» في كلمة واحدة، فلو حُذفت همزة الوصل التبس الاستفهام بالخبر.", ex:"ءَآلذَّكَرَيۡنِ (الأنعام ١٤٣، ١٤٤) · ءَآللَّهُ (يونس ٥٩، النمل ٥٩) · ءَآلۡآنَ (يونس ٥١، ٩١)", notes:["مواضعه ستة في ثلاث كلمات فقط، ولا يوجد له بيت خاص في تحفة الأطفال ولا في الجزرية؛ ذكره أهل الفن تحت المد اللازم، وأصله قول ابن الجزري: «فلازم إن جاء بعد حرف مد ... ساكن حالين وبالطول يمد».","ولبعض القراء وجه ثانٍ: تسهيل الهمزة الثانية بين بين بغير مدّ؛ والمقدَّم عند حفص من الشاطبية وجه الإبدال مع المد ست حركات."], vs:[{"s": "المقدمة الجزرية", "b": "باب المد والقصر", "t": "فلازم إن جاء بعد حرف مد ... ساكن حالين وبالطول يمد"}], ref:"أحكام المد — الشيخ إسماعيل الشرقاوي (alukah.net/sharia/0/46080) · مد الفرق عند حفص (mumenah.com/madd-alfarq-eind-hafs) · تحفة الأطفال — أقسام المد اللازم" },

    { n:"صلة صغرى", tj:"silah_sughra", k:"silah_sughra", d:"هاء الضمير المفرد الغائب (ـهُ أو ـهِ) بين حرفين متحركين، وليس بعدها همزة.", h:"تُوصل بواو أو ياء لفظًا وتُمدّ حركتين.", m:"حركتان (٢).", why:"هاء ضمير متحركة بين متحركين ولا همز بعدها، فتُوصل بحرف مدّ.", ex:"إِنَّهُۥ كَانَ · بِهِۦ مِنَ · لَهُۥ مَا", notes:["إن وُقف على الهاء فلا صلة.","من استثناءات حفص: «فِيهِ مُهَانًا» تُوصل، و«يَرْضَهُ لَكُمْ» لا تُوصل."], ref:"الجزرية — باب المد والقصر · تحفة الأطفال" },
    { n:"صلة كبرى", tj:"silah_kubra", k:"silah_kubra", d:"هاء الضمير بين متحركين وبعدها همزة في أول الكلمة التالية.", h:"تُوصل وتُمدّ مدًّا فرعيًّا سببه الهمز.", m:"٤ أو ٥ حركات، ولا تُقصر.", why:"همزة بعد هاء الضمير الموصولة.", ex:"مَالَهُۥٓ أَخۡلَدَهُۥ · بِهِۦٓ إِلَّا", notes:["عند الوقف على الهاء لا صلة ولا مدّ."], ref:"الجزرية — باب المد والقصر · تحفة الأطفال" },

    { n:"المتماثلان", tj:"idgham_ghunnah", k:"mutamathil", d:"حرفان اتحدا مخرجًا وصفة، أي الحرف نفسه مكررًا في آخر كلمة وأول الكلمة التالية.", h:"صغير: إدغام واجب (إلا إذا كان الأول حرف مدّ أو هاء سكت فيُظهر). كبير: إظهار لجميع القراء ما عدا السوسي. مطلق: إظهار وجوبًا.", m:"الصغير يُدغم بلا غنّة إلا في النون والميم.", why:"اتحاد الحرفين مخرجًا وصفة.", ex:"ٱضۡرِب بِّعَصَاكَ · قَد دَّخَلُوا · ٱذۡهَب بِّكِتَٰبِي", notes:["«قَالُواْ وَهُمۡ» الأول حرف مدّ فلا إدغام.","«مَالِيَهۡ هَلَكَ» هاء سكت فلا إدغام."], vs:[{"s": "تحفة الأطفال", "b": "المثلين والمتقاربين والمتجانسين — البيت ٣٠", "t": "إن في الصفات والمخارج اتفق ... حرفان فالمثلان فيهما أحق"}], ref:"وزارة الأوقاف المصرية — المثلان والمتقاربان والمتجانسان والمتباعدان · تحفة الأطفال" },
    { n:"المتجانسان", tj:"idgham_mutajanisayn", k:"mutajanis", d:"حرفان اتحدا مخرجًا واختلفا صفة، مثل الدال والتاء.", h:"صغير: إدغام واجب في خمسة مواضع: تاء التأنيث في الطاء، والطاء في التاء، وتاء التأنيث في الدال، والدال في التاء، والذال في الظاء. وإدغام جائز في موضعين: الثاء في الذال «يَلۡهَث ذَّٰلِكَ»، والباء في الميم «ٱرۡكَب مَّعَنَا»، والإدغام فيهما هو المروي من طريق الشاطبية ويجوز الإظهار. كبير ومطلق: إظهار.", m:"لا مدّ فيه؛ والغنة حركتان في إدغام الباء في الميم لأن الميم المدغمة مشدّدة.", why:"اتحاد المخرج مع اختلاف الصفة.", ex:"قَد تَّبَيَّنَ · أَثۡقَلَت دَّعَوَا · هَمَّت طَّآئِفَةٞ · إِذ ظَّلَمۡتُمۡ · يَلۡهَثۚ ذَّٰلِكَ · ٱرۡكَب مَّعَنَا", notes:["الطاء في التاء إدغام ناقص يبقى معه إطباق الطاء (بَسَطتَ)، وما عداه من الواجب إدغام كامل.","اللام في الراء «قُل رَّبِّ» يعدّها بعضهم من المتجانسين، والأشهر أنها من المتقاربين."], vs:[{"s": "تحفة الأطفال", "b": "المثلين والمتقاربين والمتجانسين — البيت ٣٢", "t": "متقاربين أو يكونا اتفقا ... في مخرج دون الصفات حققا"}], ref:"وزارة الأوقاف المصرية — المثلان والمتقاربان والمتجانسان والمتباعدان · تحفة الأطفال" },
    { n:"المتقاربان", tj:"idgham_mutaqaribayn", k:"mutagarib", d:"حرفان تقاربا في المخرج، أو في الصفة، أو فيهما معًا، من غير اتحاد.", h:"صغير: إظهار، إلا اللام في الراء «قُل رَّبِّ» فعند غير حفص إدغام، وحفص يُظهر وله سكتة في «بَلۡ رَانَ». كبير ومطلق: إظهار.", m:"لا مدّ ولا غنّة زائدة؛ الحكم عند حفص وقفي على الإظهار.", why:"تقارب المخرج أو الصفة.", ex:"قُل رَّبِّ · بَلۡۜ رَانَ · إِذۡ زَيَّنَ · قَدۡ سَمِعَ", notes:[], vs:[{"s": "تحفة الأطفال", "b": "المثلين والمتقاربين والمتجانسين — البيت ٣١", "t": "وإن يكونا مخرجًا تقاربا ... وفي الصفات اختلفا يلقبا"}], ref:"وزارة الأوقاف المصرية — المثلان والمتقاربان والمتجانسان والمتباعدان · تحفة الأطفال" },
    { n:"المتباعدان", tj:"izhar", k:"mutabaid", d:"حرفان تباعدا مخرجًا وصفة، فلا يجتمعان في مخرج ولا في صفة مؤثرة.", h:"إظهار دائمًا في الأحوال الثلاثة (صغير وكبير ومطلق).", m:"لا شيء زائد: يُنطق كل حرف على حاله.", why:"تباعد المخرج والصفة.", ex:"لَمۡ تُنذِر · مِن قَبۡلِ · خَلَقَكُم", notes:[], ref:"وزارة الأوقاف المصرية — المثلان والمتقاربان والمتجانسان والمتباعدان" },
    { n:"أحكام اللامات", tj:"laam_shamsiyah", k:"lamat", d:"اللامات في القرآن أربع: لام «أل» التعريف، ولام الفعل، ولام الأمر، ولام الاسم (الأصلية).", h:"لام «أل»: تُظهر قبل الحروف القمرية (أربعة عشر) وتُدغم في الحروف الشمسية (أربعة عشر). ولام الفعل: تُظهر مطلقًا. ولام الأمر: تُظهر مطلقًا، وتُكسر بعد الواو والفاء، وتُسكَّن بعد «ثم» و«أو». ولام الاسم: تُظهر، وتُرقَّق أو تُفخَّم بحسب ما قبلها.", m:"لا مدّ في اللامات؛ وإدغام اللام الشمسية يُنتج حرفًا مشدّدًا، ويُغَنّ حركتين إن كان نونًا أو ميمًا (ٱلنَّاس · ٱلۡمَلِك).", why:"سبب الإدغام في لام «أل»: تقارب مخرج اللام مع الحرف الشمسي ودخولها فيه.", ex:"ٱلشَّمۡس (شمسية) · ٱلۡقَمَر (قمرية) · قُلۡ (لام الفعل) · فَلۡيَمۡدُدۡ (لام الأمر) · هَلۡ (لام الاسم)", notes:["الحروف القمرية: أ ب ج ح خ ع غ ف ق ك م هـ و ي — وتُجمع في «ابغ حجك وخف عقيمه».","الحروف الشمسية: ت ث د ذ ر ز س ش ص ض ط ظ ل ن.","لام الفعل تُظهر دائمًا: قُلۡ · قُلۡنَا · ٱلۡتَقَىٰ."], vs:[{"s": "تحفة الأطفال", "b": "حكم لام أل ولام الفعل", "t": "للام أل حالان قبل الأحرف ... أولاهما إظهارها فلتعرف"}, {"s": "تحفة الأطفال", "b": "حكم لام أل ولام الفعل", "t": "وأظهرن لام فعل مطلقا ... في نحو قل نعم وقلنا والتقى"}], ref:"تحفة الأطفال — حكم لام أل ولام الفعل · المقدمة الجزرية — باب اللامات · الميسر لأحكام التجويد" },
    { n:"الوقف والابتداء والروم والإشمام", tj:"madda_none", k:"waqf_rules", d:"الوقف: قطع الصوت على آخر الكلمة زمنًا يتنفس فيه عادةً بنية استئناف القراءة. والابتداء: الشروع بعد القطع. والروم: الإتيان ببعض الحركة (ثلثها) فيُسمع الصوت خفيفًا. والإشمام: ضمّ الشفتين بعد سكون الحرف إشارةً إلى الضمة من غير صوت.", h:"الوقف أربعة أقسام: تام، وكافٍ، وحسن، وقبيح — «وليس في القرآن من وقف وجب ولا حرام غير ما له سبب». والوقف على آخر الكلمة إما بالسكون المحض، أو بالروم في المضموم والمكسور لا المفتوح ولا المنصوب، أو بالإشمام في المضموم خاصة.", m:"لا مدّ فيه: الروم حركة جزئية، والإشمام إشارة بلا صوت.", why:"الوقف والابتداء يتبعان المعنى: ما تمّ معناه صحّ الوقف عليه، وما تعلّق بما بعده قبح الوقف عليه.", ex:"التام: وَٱللَّهُ غَفُورٞ رَّحِيم · الكافي: ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ · الحسن: ٱلۡحَمۡدُ لِلَّهِ · القبيح: الوقف على «رَبِّ»", notes:["الوقف على هاء السكت («مَالِيَهۡ» · «كِتَٰبِيَهۡ») يكون بالهاء ساكنة بلا مدّ.","علامات الوقف في المصحف: م لازم · لا لا تقف · ج جائز · قلى الوقف أولى · صلى الوصل أولى · ∴ وقفة لطيفة."], vs:[{"s": "المقدمة الجزرية", "b": "باب الوقف على أواخر الكلم", "t": "وبعد تجويدك للحروف ... لا بد من معرفة الوقوف"}, {"s": "المقدمة الجزرية", "b": "باب الوقف على أواخر الكلم", "t": "والابتداء وهي تنقسم إذن ... ثلاثة تام وكاف وحسن"}, {"s": "المقدمة الجزرية", "b": "باب همز الوصل", "t": "وحاذر الوقف بكل الحركة ... إلا إذا رمت فبعض حركة"}], ref:"المقدمة الجزرية — باب الوقف على أواخر الكلم وباب همز الوصل · الميسر لأحكام التجويد" },
    { n:"الراء: التفخيم والترقيق", tj:"izhar", k:"raa", d:"الراء حرف مستفل، لكنها تُفخَّم أو تُرقَّق بحسب حركتها وما قبلها وما بعدها.", h:"تُفخَّم إذا كانت مفتوحة أو مضمومة، أو ساكنة بعد فتح أو ضم. وتُرقَّق إذا كانت مكسورة، أو ساكنة بعد كسر أصلي متصل بها، بشرط ألّا يأتي بعدها حرف استعلاء غير مكسور. والكسرة العارضة لا تُرَقِّق: «ٱرۡجِعِي» تُفخَّم. وفي «فِرۡقٖ» خلاف: الترقيق أولى وصلاً، والتفخيم أولى وقفًا.", m:"لا مدّ في الباب؛ الحكم في صفة الحرف لا في مقداره.", why:"الكسرة الأصلية تُرقّق الراء لتناسب حركتها، وحرف الاستعلاء بعدها يمنع الترقيق فيُفخَّم.", ex:"رَبِّ (مفتوحة: تفخيم) · رُزِقۡتُم (مضمومة) · مِن رَّبِّهِمۡ (ساكنة بعد كسر عارض: تفخيم) · فِرۡعَوۡنَ (مكسورة: ترقيق) · مِرۡصَادًا (بعد كسر أصلي: ترقيق) · قِرۡطَاسٖ (بعدها استعلاء غير مكسور: تفخيم)", notes:["الكسرة العارضة (كسرة همزة الوصل في الدرج) لا تُرقّق الراء الساكنة: ٱرۡجِعِي · ٱرۡكَب.", "«فِرۡقٖ» (الشعراء ٦٣): الترقيق أولى وصلاً، والتفخيم أولى وقفًا."], vs:[{"s": "المقدمة الجزرية", "b": "باب الراءات", "t": "ورقق الراء إذا ما كسرت ... كذاك بعد الكسر حيث سكنت"}, {"s": "المقدمة الجزرية", "b": "باب الراءات", "t": "إن لم تكن من قبل حرف استعلا ... أو كانت الكسرة ليست أصلا"}, {"s": "المقدمة الجزرية", "b": "باب الراءات", "t": "والخلف في فرق لكسر يوجد ... وأخف تكرارا إذا تشدد"}], ref:"المقدمة الجزرية — باب الراءات · هداية القاري · المختصر في التجويد" },
    { n:"المقطوع والموصول وهاء التأنيث", tj:"slnt", k:"rasm", d:"المقطوع: كلمتان رُسمتا في المصحف مفصولتين (أَن لَّا · مِمَّا · عَمَّا). والموصول: كلمتان رُسمتا موصولتين (أَنَّمَا · عَمَّن · فِيمَ · بِمَ). وهاء التأنيث: تاء التأنيث التي رُسمت في المصحف تاءً مفتوحة في كلمات معدودة (رَحۡمَت · نِّعۡمَت · جَنَّت · ٱمۡرَأَت · سَنَت · كَلِمَت · بَقِيَت · ٱبۡنَت).", h:"الوقف والوصل في هذا الباب مبنيان على رسم المصحف الإمام، لا على القياس ولا على قواعد الإملاء. وهاء التأنيث المرسومة بالتاء المفتوحة يُوقف عليها بالتاء الساكنة كرسمها عند حفص (رَحۡمَت ← رَحۡمَتْ)، بخلاف المرسومة بالهاء فتُوقف بالهاء (رَحۡمَة ← رَحۡمَه).", m:"لا مدّ في الباب.", why:"الرسم العثماني توقيفي، فالفصل والوصل والزيادة والحذف تُتلقّى من المصحف لا من القاعدة.", ex:"مقطوع: أَن لَّا · مِمَّا · عَمَّا · إِن مَّا — موصول: أَنَّمَآ · فِيمَ · بِمَ — هاء تأنيث بالتاء: رَحۡمَتُ ٱللَّهِ · نِّعۡمَتُ ٱللَّهِ · جَنَّتُ نَعِيمٖ", notes:["من المقطوع الذي عدّه ابن الجزري: «أن لا» و«أن لن» و«عن ما» و«من ما» و«في ما» و«إن ما» و«أم من».","ومن الموصول: «أنّما» و«عمّن» و«ممّ» و«عمّ» و«فيم» و«بم».","كلمة «رحمت» وقعت بالتاء المفتوحة في سبعة مواضع، و«نعمت» في أحد عشر موضعًا يُوقف عليها بالتاء عند حفص."], vs:[{"s": "المقدمة الجزرية", "b": "باب المقطوع والموصول والتاء", "t": "واعرف لمقطوع وموصول وتا ... في مصحف الإمام فيما قد أتى"}, {"s": "المقدمة الجزرية", "b": "باب المقطوع والموصول والتاء", "t": "فاقطع بعشر كلمات أن لا ... مع ملجأ ولا إله إلا"}, {"s": "المقدمة الجزرية", "b": "باب هاء التأنيث التي رسمت تاء", "t": "ورحمتا الزخرف بالتا زبره ... الأعراف روم هود كاف البقرة"}], ref:"المقدمة الجزرية — باب المقطوع والموصول والتاء وباب هاء التأنيث · العميد في علم التجويد — المواضع التي يوقف لحفص فيها بالتاء · الوجيز في علم التجويد — باب هاء التأنيث · المقنع في معرفة مرسوم مصاحف أهل الأمصار للداني" },
    { n:"اجتماع الهمزتين", tj:"madda_obligatory", k:"hamzatayn", d:"همزتان التقتا: إما في كلمة واحدة (ءَأَنذَرۡتَهُمۡ · أَأَنزَلَ · أَأَعۡجَمِيٌّ)، وإما في كلمتين (ءَآمَنتُم · ءَآللَّهُ · جَآءَ أَوۡ). والأولى فيهما مفتوحة دائمًا، والثانية تكون مفتوحة أو مكسورة أو مضمومة.", h:"عند حفص: الهمزتان في كلمة تُحقَّقان — أي تُنطقان همزتين واضحتين — ويُستثنى «أَأَعۡجَمِيٌّ» في سورة فصّلت (٤٤) فيُسهّل الثانية. وإذا اجتمعت همزة الاستفهام مع همزة الوصل في «ال» أُبدلت همزة الوصل ألفًا ممدودة (ءَآللَّهُ · ءَآلذَّكَرَيۡنِ · ءَآلۡآنَ) وحكمها مدّ الفرق ست حركات.", m:"لا مدّ في التحقيق؛ والمبدلة من همزة الوصل تُمدّ ست حركات (مدّ الفرق).", why:"اجتماع همزتين محققتين يثقل في النطق، فتُخفَّف الثانية عند بعض القراء بالتسهيل أو الإبدال، ويبقى التحقيق أصلًا عند حفص.", ex:"ءَأَنذَرۡتَهُمۡ (البقرة ٦) · أَأَنزَلَ عَلَيۡهِ (ص ٨) · أَأَعۡجَمِيٌّ وَعَرَبِيٌّ (فصّلت ٤٤) · ءَآللَّهُ (يونس ٥٩) · ءَآلذَّكَرَيۡنِ (الأنعام ١٤٣)", notes:["الأولى في الهمزتين من كلمة مفتوحة دائمًا، والثانية تتبع حركتها — الوافي في شرح الشاطبية، باب الهمزتين من كلمة.","«أَعۡجَمِيٌّ» يسهّل حفص همزته الثانية ويحقّقها شعبة."], vs:[{"s": "حرز الأماني (الشاطبية)", "b": "باب الهمزتين من كلمة — البيت ١٨٣", "t": "وتسهيل أخرى همزتين بكلمة ... سما وبذات الفتح خلف لتجملا"}], ref:"حرز الأماني — باب الهمزتين من كلمة · الوافي في شرح الشاطبية · القراءات روايتا ورش وحفص (thahabi.org/book/1714/read/169) · أحكام الهمزتين في القراءات (alagme.com)" },
    { n:"التقاء الساكنين", tj:"slnt", k:"sakinayn", d:"التقاء الساكنين: أن يتصل حرفان ساكنان، إما في كلمة واحدة، وإما في كلمتين كأن ينتهي الأول بسكون ويبدأ الثاني بساكن (قُلِ ادۡعُوا).", h:"إذا التقى ساكنان في كلمتين وكان الأول من حروف «لتنود» — اللام والتاء والنون والواو والدال — أو تنوينًا، حرّكه حفص بالكسر على الأصل تخلصًا من التقاء الساكنين. وأما في كلمة واحدة فلا يجتمع ساكنان إلا في مواضع معلومة: حرف مدّ قبل سكون أصلي (وهو المدّ اللازم)، أو حرف لين قبل سكون، أو الميم والنون المشدّدتان.", m:"لا مدّ في الباب؛ والحركة عارضة للتخلص من التقاء الساكنين.", why:"العربية لا تبتدئ بساكن، فإذا التقى ساكنان في كلمتين حُرّك الأول بالكسر أو سقط.", ex:"قُلِ ادۡعُوا (الإسراء: لام مكسورة) · قَالَتِ ٱخۡرُجۡ (يوسف ٣١: تاء مكسورة) · أَنِ ٱضۡرِب (الأعراف ١٦٠: نون مكسورة) · مِنَ ٱلۡجِنَّةِ (نون مكسورة) · ٱلضَّآلِّينَ (حرف مدّ قبل سكون أصلي: مدّ لازم)", notes:["حروف «لتنود» مجموعة في كلمة واحدة، ومعها التنوين، وهي التي تُكسر عند التقاء الساكنين عند حفص.","همزة الوصل تسقط في الدرج، فإذا وقعت بعد ساكن احتاج الأول إلى حركة."], ref:"غاية المريد في علم التجويد — عطية قابل نصر، حكم التقاء الساكنين (shamela.ws/book/7311/245) · القراءات روايتا ورش وحفص — منهج حفص في تحريك الساكن قبل همزة الوصل · موسوعة التجويد — التقاء الحرفين الساكنين" },
    { n:"مد الصلة الكبرى", d:"هاء الضمير بين متحركين، ثانيهما همزة قطع.", h:"كالمد المنفصل (جائز).", m:"أربع أو خمس عند حفص، ويجوز القصر.", why:"هاء ضمير بعدها همزة قطع.", ex:"له أَكفرت", ref:"أوقاف — المد والقصر" },
    { n:"مد العوض", d:"الوقف على التنوين المنصوب بإبداله ألفًا عوضًا عن التنوين.", h:"ملحق بالمد الطبيعي.", m:"حركتان وقفًا فقط.", why:"عوض عن فتحتي التنوين عند الوقف.", ex:"رحيمًا، بصيرًا، أفواجًا", notes:["يُستثنى تاء التأنيث المنوّن بالفتح، فيوقف عليه بهاء ساكنة (رحمة ← رحمه)."], ref:"أوقاف · المد والقصر عند القراء السبعة ص27" },
    { n:"مد التمكين", d:"ياء مدّية بعد ياء مشدّدة مكسورة، أو واو مدّية بعد واو مضمومة، أو ياء مدّية بعد ياء مكسورة.", h:"ملحق بالمد الطبيعي، يُمدّ لتمكين الحرف ومنع الإدغام.", m:"حركتان.", why:"اجتماع حرفين متماثلين، أولهما مشدّد أو متحرك.", ex:"النبيين، الأميين، آمنوا وعملوا، في يومين", ref:"أوقاف · المدود الملحقة بالمد الطبيعي" },
    { n:"الإظهار الحلقي", tj:"", d:"نون ساكنة أو تنوين بعده حرف من حروف الحلق الستة: ء هـ ع ح غ خ.", h:"إظهار بلا غنّة.", m:"بلا غنّة.", why:"بُعد مخرج النون عن حروف الحلق.", ex:"من آمن، ينأون، من عمل، أنعمت", vs:[{"s": "تحفة الأطفال", "b": "النون الساكنة والتنوين", "t": "فالأول الإظهار قبل أحرف ... للحلق ست رتبت فلتعرف"}, {"s": "تحفة الأطفال", "b": "النون الساكنة والتنوين", "t": "همز فهاء ثم عين حاء ... مهملتان ثم غين خاء"}], ref:"تحفة الأطفال · الجزرية" },
    { n:"الإدغام بغنة", tj:"idgham_ghunnah", d:"نون ساكنة أو تنوين بعده حرف من (ي ن م و)، فتُدغم النون فيه.", h:"إدغام ناقص مع غنّة (يبقى أثر النون).", m:"غنّة حركتان.", why:"التقاء النون بحرف من حروف يرملون.", ex:"من يعمل، من نور، من مال", notes:["يُستثنى ما اجتمع في كلمة واحدة فلا إدغام: دنيا، صنوان، قنوان، بنيان."], vs:[{"s": "تحفة الأطفال", "b": "النون الساكنة والتنوين", "t": "والثاني إدغام بستة أتت ... في يرملون عندهم قد ثبتت"}, {"s": "تحفة الأطفال", "b": "النون الساكنة والتنوين", "t": "لكنها قسمان قسم يدغما ... فيه بغنة بينمو علما"}, {"s": "تحفة الأطفال", "b": "النون الساكنة والتنوين", "t": "إلا إذا كانا بكلمة فلا ... تدغم كدنيا ثم صنوان تلا"}], ref:"تحفة الأطفال · الجزرية" },
    { n:"الإدغام بغير غنة", tj:"idgham_wo_ghunnah", d:"نون ساكنة أو تنوين بعده لام أو راء.", h:"إدغام كامل بلا غنّة.", m:"بلا غنّة.", why:"التقاء النون باللام أو الراء.", ex:"من ربهم، من لدنه", vs:[{"s": "تحفة الأطفال", "b": "النون الساكنة والتنوين", "t": "والثاني إدغام بغير غنة ... في اللام والرا ثم كررنه"}], ref:"تحفة الأطفال · الجزرية" },
    { n:"الإقلاب", tj:"iqlab", d:"نون ساكنة أو تنوين قبل الباء، فتُقلب ميمًا مخفاة.", h:"إقلاب مع غنّة.", m:"غنّة حركتان.", why:"مشاكلة الباء للميم في المخرج.", ex:"من بعد، أنبئهم", vs:[{"s": "تحفة الأطفال", "b": "النون الساكنة والتنوين", "t": "والثالث الإقلاب عند الباء ... ميما بغنة مع الإخفاء"}], ref:"تحفة الأطفال · الجزرية" },
    { n:"الإخفاء", tj:"ikhafa", d:"نون ساكنة أو تنوين بعده حرف من حروف الإخفاء الخمسة عشر.", h:"إخفاء مع غنّة: لا إظهار ولا إدغام.", m:"غنّة حركتان.", why:"توسط النون بين الإظهار والإدغام.", ex:"من قبل، أنفسهم", notes:["حروفه في أول كلمات: صف ذا ثنا كم جاد شخص قد سما دم طيبًا زد في تقًى ضع ظالمًا."], vs:[{"s": "تحفة الأطفال", "b": "النون الساكنة والتنوين", "t": "والرابع الإخفاء عند الفاضل ... من الحروف واجب للفاضل"}, {"s": "تحفة الأطفال", "b": "النون الساكنة والتنوين", "t": "صف ذا ثنا كم جاد شخص قد سما ... دم طيبا زد في تقى ضع ظالما"}], ref:"تحفة الأطفال · الجزرية" },
    { n:"الإخفاء الشفوي", tj:"ikhafa_shafawi", d:"ميم ساكنة قبل الباء.", h:"إخفاء مع غنّة.", m:"غنّة حركتان.", why:"اتحاد الميم والباء في المخرج.", ex:"تراهم ب، يعتصم بالله", vs:[{"s": "تحفة الأطفال", "b": "الميم الساكنة", "t": "فالأول الإخفاء عند الباء ... وسمه الشفوى للقراء"}], ref:"تحفة الأطفال — الميم الساكنة" },
    { n:"الإدغام المتماثل (الشفوي)", tj:"idgham_shafawi", d:"ميم ساكنة قبل ميم.", h:"إدغام بغنّة (إدغام صغير).", m:"غنّة حركتان.", why:"تماثل الميمين في المخرج والصفة.", ex:"لهم ما، أنعم منهم", vs:[{"s": "تحفة الأطفال", "b": "الميم الساكنة", "t": "والثانى إدغام بمثلها أتى ... وسم إدغاما صغيرا يا فتى"}], ref:"تحفة الأطفال — الميم الساكنة" },
    { n:"الإظهار الشفوي", tj:"", d:"ميم ساكنة قبل أي حرف غير الباء والميم.", h:"إظهار بلا غنّة.", m:"بلا غنّة.", why:"بُعد المخرج وعدم التماثل.", ex:"أنعمت، عليهم غير", notes:["يُبالغ في إظهار الميم عند الواو والفاء لئلا تخفى لقربها."], vs:[{"s": "تحفة الأطفال", "b": "الميم الساكنة", "t": "والثالث الإظهار فى البقية ... من أحرف وسمها شفويه"}, {"s": "تحفة الأطفال", "b": "الميم الساكنة", "t": "واحذر لدى واو وفا أن تختفى ... لقربها ولاتحاد فاعرف"}], ref:"تحفة الأطفال — الميم الساكنة" },
    { n:"الغنّة", tj:"ghunnah", d:"صوت يخرج من الخيشوم في النون والميم المشدّدتين.", h:"لازمة في المشدّد من النون والميم.", m:"حركتان.", why:"التشديد يوجب إظهار الغنّة.", ex:"إنّ، ثمّ", vs:[{"s": "تحفة الأطفال", "b": "الميم والنون المشددتين", "t": "وغن ميما ثم نونا شددا ... وسم كلا حرف غنة بدا"}], ref:"تحفة الأطفال · الجزرية" },
    { n:"القلقلة", tj:"qalaqah", d:"اضطراب الحرف عند سكونه في (ق ط ب ج د).", h:"لازمة، وأقوى ما تكون في الوقف.", m:"بلا مدّ.", why:"سكون حرف من حروف القلقلة.", ex:"يقطعون، ألم تر", vs:[{"s": "المقدمة الجزرية", "b": "باب الصفات", "t": "وبينن مقلقلا إن سكنا ... وإن يكن في الوقف كان أبينا"}], ref:"الجزرية — باب الصفات" },
    { n:"همزة الوصل", tj:"ham_wasl", d:"همزة تثبت في الابتداء وتسقط في الوصل.", h:"تُنطق ابتداءً وتسقط وصلاً.", m:"—", why:"التوصل بها إلى النطق بالساكن.", ex:"الله، استقاموا", ref:"الجزرية" },
    { n:"اللام الشمسية والقمرية", tj:"laam_shamsiyah", d:"لام التعريف: تُظهر قبل أربعة عشر حرفًا (قمرية) وتُدغم قبل أربعة عشر (شمسية).", h:"القمرية تُنطق ساكنة، والشمسية تُدغم ويُشدّد ما بعدها.", m:"—", why:"قرب مخرج اللام من الحروف الشمسية.", ex:"الشمس، الرحمن", vs:[{"s": "تحفة الأطفال", "b": "لام آل ولام الفعل", "t": "واللام الاولى سمها قمريه ... واللام الاخرى سمها شمسيه"}, {"s": "تحفة الأطفال", "b": "لام آل ولام الفعل", "t": "وأظهرن لام فعل مطلقا ... فى نحو قل نعم وقلنا والتقى"}], ref:"تحفة الأطفال — لام آل ولام الفعل" },
    { n:"الحرف الذي لا يُنطق", tj:"slnt", d:"حرف مكتوب في رسم المصحف ولا يُنطق في الوصل.", h:"يُسقط في النطق.", m:"—", why:"زيادة في الرسم لا في اللفظ.", ex:"أنا (عند الوصل)", ref:"رسم المصاحف — الجزرية" }
  ];

  var TJ_INFO = {}, WHY_INFO = {};
  RULES_DOC.forEach(function (r) {
    if (r.k) WHY_INFO[r.k] = r;
    if (r.tj) TJ_INFO[r.tj] = r;
  });


  /* v550: دليل الأحكام — حكم حفص أولًا في كل بطاقة، وتفصيل القراءات بعده */
  var DOC_HAFS = {
    mutamathil: 'يُدغم حفص المتماثلين إذا كان الأول ساكنًا وليس حرف مدّ، نحو (ٱضْرِب بِّعَصَاكَ).',
    mutajanis: 'يُدغم حفص في الخمسة الواجبة (تاء التأنيث في الطاء، والطاء في التاء، وتاء التأنيث في الدال، والدال في التاء، والذال في الظاء)، وفي (يَلْهَث ذَّٰلِكَ) و(ٱرْكَب مَّعَنَا) الإدغام هو المروي من الشاطبية ويجوز الإظهار؛ والكبير والمطلق إظهار.',
    mutagarib: 'يُظهر حفص المتقاربين، وله سكتة لطيفة على (بَلْ رَانَ)؛ وإدغام اللام في الراء لغيره من القراء.',
    mutabaid: 'لا إدغام بين المتباعدين عند حفص، والحكم الإظهار.',
    lamat: 'عند حفص: تُدغم لام التعريف في الحروف الشمسية وتُظهر عند القمرية، ويُظهر لام الفعل في (قُل رَّبِّ)، ويقف بسكتة لطيفة على (بَلْ رَانَ).',
    waqf_rules: 'عند حفص: الوقف بالسكون المجرّد، ويجوز الروم والإشمام في المضموم والمكسور، ويمتنعان في المنصوب وفي هاء التأنيث.',
    raa: 'يُفخّم حفص الراء المفتوحة والمضمومة والساكنة بعد فتح أو ضمّ، ويُرقّق المكسورة والساكنة بعد كسر أصلي.',
    rasm: 'عند حفص: يُقرأ المقطوع والموصول وهاء التأنيث على ما في الرسم العثماني — الموصول كلمة واحدة، وهاء التأنيث تُوقف تاءً.',
    hamzatayn: 'عند حفص: تُحقّق الهمزة الثانية في (ءَأَنذَرْتَهُم) وشبهه، وتُبدل ألفًا في (ءَآمَنتُم) وشبهه.',
    sakinayn: 'إذا التقى ساكنان في الوصل يُحرّك الأول بالكسر عند حفص: (قُلِ ٱلْحَمْدُ لِلَّهِ) · (قَالَتِ ٱخْرُجْ).'
  };
  var DOC_HAFS_N = {
    'مد الصلة الكبرى': 'مدّ هاء الضمير ٤ أو ٥ حركات إذا بعدها همز.',
    'مد العوض': 'مدّ حركتين وقفًا على المنوّن المنصوب.',
    'مد التمكين': 'مدّ حركتين في نحو (يَٰٓأَيُّهَا · ٱلَّذِينَ ءَامَنُوا).',
    'الإظهار الحلقي': 'إظهار النون الساكنة والتنوين عند حروف الحلق الستة، بغير غنّة.',
    'الإظهار الشفوي': 'إظهار الميم الساكنة عند غير الميم والباء، بغير غنّة.'
  };

  function ruleCard(info, letter) {
    var h = '<div class="tj-card"><div class="tj-card-h"><span class="legend-swatch tj-' + esc(info.tj || 'madda_normal') + '">■</span><b>' + esc(info.n) + '</b></div>';
    if (letter) h += '<div class="tj-line"><b>الحرف:</b> «' + esc(letter) + '»</div>';
    var hf = DOC_HAFS[info.k] || DOC_HAFS[info.tj] || DOC_HAFS_N[info.n] || HAFS[info.k] || HAFS[info.tj];
    if (hf) h += '<div class="tj-line rule-hafs"><b>حكم حفص:</b> ' + esc(hf) + '</div>';
    h += '<div class="tj-line"><b>التعريف:</b> ' + esc(info.d) + '</div>';
    h += '<div class="tj-line"><b>الحكم:</b> ' + esc(info.h) + '</div>';
    h += '<div class="tj-line"><b>المقدار:</b> ' + esc(info.m) + '</div>';
    h += '<div class="tj-line"><b>السبب:</b> ' + esc(info.why) + '</div>';
    h += '<div class="tj-line"><b>أمثلة:</b> ' + esc(info.ex) + '</div>';
    (info.notes || []).forEach(function (n) { h += '<div class="tj-line">' + esc(n) + '</div>'; });
    (info.vs || []).forEach(function (v) {
      h += '<div class="mj-bayt"><span>' + esc(v.s + ' — ' + v.b) + '</span><p>' + esc(v.t) + '</p></div>';
    });
    h += '<div class="tj-line tj-ref"><b>المرجع:</b> ' + esc(info.ref) + '</div></div>';
    return h;
  }

  /* أقسام تبويب الأحكام + أول موضع لكل حكم */
  var RULE_GROUP = {
    izhar_halqi: 'nun', izhar: 'nun', idgham_ghunnah: 'nun', idgham_wo_ghunnah: 'nun', iqlab: 'nun', ikhafa: 'nun',
    ikhafa_shafawi: 'nun', idgham_shafawi: 'nun', ghunnah: 'nun',
    lamat: 'other', waqf_rules: 'other', raa: 'other',
    rasm: 'rasm', hamzatayn: 'rasm', sakinayn: 'rasm',
    tabiei: 'madd', badal: 'madd', muttasil: 'madd', munfasil: 'madd', lazim: 'madd', farq: 'madd', arid: 'madd', lin: 'madd',
    silah_sughra: 'madd', silah_kubra: 'madd',
    madda_normal: 'madd', madda_obligatory: 'madd', madda_permissible: 'madd', madda_necessary: 'madd',
    mutamathil: 'iltiqa', mutajanis: 'iltiqa', mutagarib: 'iltiqa', mutabaid: 'iltiqa',
    qalaqah: 'other', ham_wasl: 'other', laam_shamsiyah: 'other', slnt: 'other'
  };
  var RULE_SEC = [
    ['nun', 'أحكام النون الساكنة والتنوين والميم'],
    ['madd', 'أحكام المدّ والصلة'],
    ['iltiqa', 'التقاء الحرفين: المتماثلان والمتجانسان والمتقاربان والمتباعدان'],
    ['other', 'القلقلة وهمزة الوصل واللامات والوقف'],
    ['rasm', 'الهمزتان والتقاء الساكنين والرسم']
  ];
  var RULE_FIRST = {
    izhar: [1, 7], idgham_ghunnah: [2, 5], idgham_wo_ghunnah: [2, 2], iqlab: [2, 10], ikhafa: [2, 3],
    ikhafa_shafawi: [2, 8], idgham_shafawi: [2, 10], ghunnah: [2, 3], izhar_halqi: [1, 7],
    tabiei: [1, 2], badal: [2, 8], muttasil: [2, 4], munfasil: [1, 1], lazim: [1, 7], farq: [6, 143], arid: [1, 1], lin: [1, 4],
    silah_sughra: [2, 17], silah_kubra: [2, 26],
    mutamathil: [2, 10], mutajanis: [2, 256], mutagarib: [1, 7], mutabaid: [2, 6],
    qalaqah: [2, 3], ham_wasl: [1, 1], laam_shamsiyah: [1, 1], slnt: [2, 3]
  };
  window.__goto = function (b) {
    if (!b) return;
    var sn = +b.dataset.gotoS, an = +b.dataset.gotoA;
    /* نقفل الشيت، وبعدين ننقّل بعد ما الإغلاق يخلص
       (الإغلاق بيعمل history.back، ولو ننقّل قبله بيرجع الموضع القديم) */
    var sh = document.getElementById('sheet'), ov = document.getElementById('overlay');
    if (sh) sh.hidden = true;
    if (ov) ov.hidden = true;
    document.body.style.overflow = '';
    setTimeout(function () { openSurah(sn, an); }, 60);
  };
  function openRulesDoc() {
    var html = '<h3>أحكام التجويد والمقادير</h3><div class="section-sub">تعريف وحكم ومقدار وسبب وأمثلة وأبيات لكل حكم — عند حفص عن عاصم</div>';
    RULE_SEC.forEach(function (sec) {
      var items = RULES_DOC.filter(function (r) { return (RULE_GROUP[r.k] || RULE_GROUP[r.tj] || 'other') === sec[0]; });
      if (!items.length) return;
      html += '<h4 class="rules-sec">' + esc(sec[1]) + '</h4>';
      items.forEach(function (r) {
        html += '<div class="rule-item">' + ruleCard(r) +
          (RULE_FIRST[r.k || r.tj] ? '<button class="btn-line goto-btn" data-goto-s="' + RULE_FIRST[r.k || r.tj][0] + '" data-goto-a="' + RULE_FIRST[r.k || r.tj][1] + '" onclick="window.__goto(this)">اذهب لأول موضع</button>' : '') +
          '</div>';
      });
    });
    html += '<div class="dua-src">المقادير عند حفص عن عاصم من طريق الشاطبية. والأبيات منقولة كما هي من «تحفة الأطفال» للجمزوري و«المقدمة الجزرية» لابن الجزري. وقياس المد يكون بالتلقّي من أفواه القراء، والعدّ بالحركات للتقريب.</div>';
    openSheet(html);
    /* تفويض الحدث: أي زر «اذهب لأول موضع» يشتغل حتى لو الشيت أعيد رسمه */
    var box = $('#sheet-body') || document;
    if (box && !box._gotoWired) {
      box._gotoWired = true;
      box.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-goto-s]') : null;
        if (!b) return;
        var sn = +b.dataset.gotoS, an = +b.dataset.gotoA;
        closeSheet();
        openSurah(sn, an);
      });
    }
  }

  /* ---------- نسخة احتياطية (تصدير/استيراد) ---------- */
  function backupObj() {
    var o = { app: 'mushaf', v: 1, at: new Date().toISOString(), data: {} };
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('mushaf.') === 0) o.data[k] = localStorage.getItem(k);
      }
    } catch (e) { }
    return o;
  }
  function backupName() {
    var d = new Date();
    function p2(x) { return (x < 10 ? '0' : '') + x; }
    return 'mushaf-backup-' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + '.json';
  }
  function bkStatus(msg) {
    var el = $('#bk-status');
    if (el) el.textContent = msg;
  }
  function downloadBackup(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 1500);
    bkStatus('نزلت النسخة في مجلد التنزيلات (Download).');
  }
  function doExport() {
    var blob = new Blob([JSON.stringify(backupObj(), null, 2)], { type: 'application/json' });
    var name = backupName();
    if (window.showSaveFilePicker) {
      window.showSaveFilePicker({
        suggestedName: name,
        types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }]
      }).then(function (h) { return h.createWritable(); })
        .then(function (w) { return w.write(blob).then(function () { return w.close(); }); })
        .then(function () { bkStatus('تم حفظ النسخة في المكان اللي اخترته.'); })
        .catch(function (err) {
          if (err && (err.name === 'AbortError' || err.name === 'NotAllowedError')) { bkStatus('اتلغى الحفظ.'); return; }
          downloadBackup(blob, name);
        });
      return;
    }
    downloadBackup(blob, name);
  }
  function applyBackup(txt) {
    var o;
    try { o = JSON.parse(txt); } catch (e) { bkStatus('الملف مش نسخة صحيحة (JSON غير سليم).'); return; }
    if (!o || o.app !== 'mushaf' || !o.data || typeof o.data !== 'object') {
      bkStatus('الملف مش نسخة احتياطية من التطبيق ده.');
      return;
    }
    var keys = Object.keys(o.data), n = 0;
    keys.forEach(function (k) {
      if (k.indexOf('mushaf.') !== 0) return;
      try { localStorage.setItem(k, o.data[k]); n++; } catch (e) { }
    });
    bkStatus('تم استيراد ' + ar(n) + ' مفتاح. جارٍ إعادة التشغيل…');
    setTimeout(function () { location.reload(); }, 700);
  }

  /* ---------- settings sheet ---------- */
  function openTajweedLegend() {
    var html = '<h3>دليل ألوان التجويد</h3><div class="section-sub">الأحكام المستخدمة في التلوين — والتلوين مقتبس من بيانات التجويد في quran.com (حفص)</div>';
    /* v291: تلوين التفخيم والترقيق خيار جوّه نفس قسم الألوان ده */
    html += '<div class="toggle-row tf-opt-row"><span>تلوين التفخيم والترقيق (حروف الاستعلاء والراء ولام الجلالة)</span>' +
      '<label class="switch"><input type="checkbox" id="chk-tafkhim-legend"' + (state.settings.tafkhim ? ' checked' : '') + '><span class="track"></span></label></div>' +
      '<div class="legend-row"><span class="legend-swatch tf-legend">■</span>' +
      '<span><b>المفخّم</b> — لون واحد لحروف الاستعلاء والراء المفخمة ولام لفظ الجلالة، والمرقق بلون النص</span></div>';
    /* v469: الأنواع اللي بقت بلا لون على الصفحة بنقولها صريحة في المفاتيح */
    /* v545: الدليل بقى كتالوج tajweed4u نفسه — كل بند بلونه وشرحه */
    TJ_CATALOG.forEach(function (it) {
      var k = it[0], r = RULES[k];
      html += '<div class="legend-row"><span class="legend-swatch ' + it[2] + '">■</span>' +
        '<span><b>' + it[1] + '</b>' + (r && r[1] ? ' — ' + r[1] : '') + (r && r[2] ? ' <i class="lg-mq">(' + r[2] + ')</i>' : '') + '</span></div>';
    });
    html += '<div class="tf-why-title">ليه الحرف مفخّم أو مرقّق؟</div>' +
      '<div class="legend-row"><span><b>حرف استعلاء</b> (خ ص ض غ ط ق ظ) — مفخّم دائمًا، والاستعلاء يمنع الترقيق <span class="tf-why-src">(الجزرية، باب اللامات، بيت ٤٤؛ سرحان، ص٩٣؛ الفريد، ص٥٥)</span></span></div>' +
      '<div class="legend-row"><span><b>الراء</b> — تُفخَّم إذا كانت مفتوحة أو مضمومة أو ساكنة قبل فتح/ضم، وتُرقَّق إذا كُسرت أو سكنت بعد كسر أصلي، إلا إذا جاء بعدها حرف استعلاء غير مكسور <span class="tf-why-src">(الجزرية، باب الراءات، بيت ٤٠–٤١؛ سرحان، ص٩٧–٩٨؛ المختصر في التجويد، ص٦١؛ الفريد، ص٥٥)</span></span></div>' +
      '<div class="legend-row"><span><b>لام لفظ الجلالة</b> — تُفخَّم بعد فتح أو ضم، وتُرقَّق بعد كسر <span class="tf-why-src">(الجزرية، باب اللامات، بيت ٤٣؛ سرحان، ص٩٦؛ الفريد، ص٥٥)</span></span></div>' +
      '<div class="legend-row"><span><b>ألف المد</b> — لا تُفخَّم لذاتها، بل تتبع حركة ما قبلها: مفخّمة بعد حرف استعلاء، مرقّقة بعد مستفل <span class="tf-why-src">(الجزرية، باب الترقيق، بيت ٣٣؛ سرحان، ص٩٥؛ المختصر في التجويد، ص٦١؛ الفريد، ص٥٥)</span></span></div>' +
      '<div class="legend-row"><span><b>الغنة</b> — نون ساكنة مخفاة قبل حرف استعلاء تُفخَّم غنتها تبعًا له <span class="tf-why-src">(سرحان، ص٩٣)</span></span></div>' +
      '<div class="dua-src">أرقام أبيات الجزرية على ترقيم نسخة ويكي مصدر (١٠٨ أبيات) المعتمدة في التطبيق؛ ترقيم الطبعات الأخرى يختلف، ولذلك نُسب الباب مع الرقم.</div>';
    html += '<div class="dua-src">6143 آية ملوّنة من 6236. 93 آية بدون تلوين لأن بيانات التجويد لا تضع فيها حكمًا، أو لأن تقسيم كلماتها يختلف عن نص المصحف — فسيبناها بدون ألوان بدل التخمين.</div>';
    openSheet(html);
    var ct = $('#chk-tafkhim-legend');
    if (ct) ct.addEventListener('change', function (e) {
      setTafkhim(e.target.checked);
    });
  }
  /* تشغيل/إيقاف تلوين التفخيم والترقيق — مستقل عن ألوان التجويد */
  function setTafkhim(on) {
    state.settings.tafkhim = !!on;
    write('settings', state.settings);
    var a = $('#chk-tafkhim'); if (a) a.checked = !!on;
    var b = $('#chk-tafkhim-legend'); if (b) b.checked = !!on;
    if (state.settings.mode === 'scroll') { if (state.surah) renderMushaf(state.surah); }
    else if (state.page) { openPage(state.page); }
    renderTjLegend();
  }

  /* ---------- تكبير الخط بإصبعين في شاشة القراءة ---------- */
  var FS_MIN = 20, FS_MAX = 64, FS_STEP = 2;
  var pinch = { active: false, d0: 0, fs0: 30, locked: false, singleMoved: false, endedAt: 0, sx: 0, sy: 0, anchor: null, vpOff: 0 };

  function fsClamp(v) {
    var n = Math.round(v / FS_STEP) * FS_STEP;
    return Math.max(FS_MIN, Math.min(FS_MAX, n));
  }
  function fsHud(show, val) {
    var el = document.getElementById('fs-hud');
    if (!el) {
      el = document.createElement('div');
      el.id = 'fs-hud';
      el.className = 'fs-hud';
      document.body.appendChild(el);
    }
    if (show) {
      /* ما يظهرش فوق أي بطاقة أو تبويب مفتوح، ويختفي لوحده بعد ثانية */
      var sh = document.getElementById('sheet');
      if (sh && !sh.hidden) { el.classList.remove('on'); return; }
      el.textContent = 'حجم الخط ' + ar(val);
      el.classList.add('on');
      clearTimeout(el._t);
      el._t = setTimeout(function () { el.classList.remove('on'); }, 1000);
    } else el.classList.remove('on');
  }
  function touchDist(t) {
    var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }
  /* تثبيت الموضع أثناء التكبير: نمسك الآية اللي تحت الإصبعين ونرجّع التمرير مكانه */
  function pinchScrollBox(el) {
    /* v427: شاشة القراءة بتتمرر على مستوى الصفحة — التثبيت لازم يمشي على window
       (قبل كده كان ممكن يمسك حاوية داخلية ويفضل يصحح فيها والسكرول الحقيقي بيتزحزح) */
    if (el && el.closest && el.closest('#view-read')) return null;
    var p = el.parentElement;
    while (p && p !== document.body) {
      var cs = getComputedStyle(p);
      if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 2) return p;
      p = p.parentElement;
    }
    return null;
  }
  function pinchAnchorAt(x, y) {
    /* v427: نقطة التثبيت بقت الكلمة نفسها (مش الآية بس) — بعد الزوم نفس الكلمة تفضل في نفس مكانها على الشاشة */
    var el = document.elementFromPoint(x, y);
    var ayah = el && el.closest ? (el.closest('.word') || el.closest('.ayah') || el.closest('.page-body') || el.closest('.mushaf')) : null;
    if (!ayah) {
      var all = document.querySelectorAll('#view-read .word, #view-read .ayah');
      for (var i = 0; i < all.length; i++) { if (all[i].getBoundingClientRect().bottom > 60) { ayah = all[i]; break; } }
    }
    return ayah;
  }
  function pinchHold(anchor, vpOff) {
    window.__ph = (window.__ph || 0) + 1;
    var box = anchor._psbox || (anchor._psbox = pinchScrollBox(anchor));
    var sy = box ? box.scrollTop : window.scrollY;
    var docTop = anchor.getBoundingClientRect().top + sy;
    var want = Math.max(0, docTop - vpOff);
    if (Math.abs(want - sy) > 1) { if (box) box.scrollTop = want; else window.scrollTo(0, want); }
  }
  /* v427: تثبيت الموضع لحد ما ترتيب النص يستقر فعلاً (مش ٥ فريمات وخلاص) —
     بعد تكبير الخط المتصفح بيعيد حساب الأسطر على مدى أجزاء من الثانية، وأي تصحيح ناقص = «الزوم بيغيّر المواضع» */
  function pinchSettle(anchor, vpOff) {
    if (!anchor) return;
    var last = null, lastH = null, stable = 0, t0 = Date.now();
    (function tick() {
      if (!anchor.isConnected) return;
      pinchHold(anchor, vpOff);
      var top = Math.round(anchor.getBoundingClientRect().top);
      var h = document.documentElement.scrollHeight;
      /* نوقف بس لما الموضع وارتفاع الصفحة يبقوا ثابتين — تغيير حجم الخط في سورة طويلة
         بيعيد ترتيب آلاف الكلمات على كذا مرحلة، وأي مرحلة بتحصل بعد آخر تصحيح بتزحزح الموضع */
      if (top === last && h === lastH && Math.abs(top - vpOff) < 4) { if (++stable >= 4) return; }
      else stable = 0;
      last = top; lastH = h;
      if (Date.now() - t0 < 3000) requestAnimationFrame(tick);
    })();
    /* شبكة أمان أخيرة بعد ما المتصفح يخلص ترتيب */
    setTimeout(function () { if (anchor.isConnected) pinchHold(anchor, vpOff); }, 500);
  }

  function pinchApplyFs(fs, anchor, vpOffFixed) {
    if (!anchor) { document.documentElement.style.setProperty('--fs', fs + 'px'); return; }
    /* v427: نقطة التثبيت بتتقاس مرة واحدة عند بداية الزوم — قبل كده كل خطوة كانت بتاخد
       الموضع الحالي كمرجع، فأي تأخير في إعادة الترتيب كان بيتحوّل لزحزحة تراكمية */
    var vpOff = (typeof vpOffFixed === 'number') ? vpOffFixed : anchor.getBoundingClientRect().top;
    document.documentElement.style.setProperty('--fs', fs + 'px');
    pinchHold(anchor, vpOff);
    /* ترتيب الصفحة بيتحرك كمان بعد أول فريم، فنثبّت الموضع على مدى كام فريم */
    pinchSettle(anchor, vpOff);
  }

  function bindPinch() {
    var root = document.getElementById('view-read');
    if (!root) return;
    root.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        if (pinch.singleMoved || pinch.locked) { pinch.locked = true; return; }
        pinch.active = true;
        pinch.d0 = touchDist(e.touches) || 1;
        pinch.fs0 = state.settings.fs;
        window.__pinch = pinch;
        pinch.anchor = pinchAnchorAt((e.touches[0].clientX + e.touches[1].clientX) / 2,
                                    (e.touches[0].clientY + e.touches[1].clientY) / 2);
        pinch.vpOff = pinch.anchor ? Math.round(pinch.anchor.getBoundingClientRect().top) : 0;
        document.body.classList.add('pinching');
        fsHud(true, state.settings.fs);
        e.preventDefault();
      } else if (e.touches.length === 1) {
        pinch.sx = e.touches[0].clientX;
        pinch.sy = e.touches[0].clientY;
        pinch.singleMoved = false;
      }
    }, { passive: false });
    root.addEventListener('touchmove', function (e) {
      if (pinch.active && e.touches.length === 2) {
        e.preventDefault();
        var d = touchDist(e.touches);
        var fs = fsClamp(pinch.fs0 * (d / pinch.d0));
        if (fs !== state.settings.fs) {
          state.settings.fs = fs;
          pinchApplyFs(fs, pinch.anchor, pinch.vpOff);
          fsHud(true, fs);
        }
      } else if (!pinch.active && e.touches.length === 1) {
        var t = e.touches[0];
        if (Math.abs(t.clientX - pinch.sx) > 12 || Math.abs(t.clientY - pinch.sy) > 12) pinch.singleMoved = true;
      }
    }, { passive: false });
    var end = function (e) {
      if (pinch.active && e.touches.length < 2) {
        pinch.active = false;
        pinch.locked = true;
        pinch.endedAt = Date.now();
        pinchApplyFs(state.settings.fs, pinch.anchor, pinch.vpOff);
        document.body.classList.remove('pinching');
        write('settings', state.settings);
        setTimeout(function () { fsHud(false); }, 650);
      }
      if (e.touches.length === 0) { pinch.singleMoved = false; pinch.locked = false; }
    };
    root.addEventListener('touchend', end, { passive: true });
    root.addEventListener('touchcancel', end, { passive: true });
  }
  function pinchBusy() { return pinch.active || (pinch.endedAt && Date.now() - pinch.endedAt < 600); }

  /* v401: قسم «لون مصحف» بدوائر — الدايرة بلون الخلفية نفسها والاسم تحتها،
     والمختار عليه حلقة واضحة. نفس الدوائر بتُستخدم في الإعدادات وفي قسم «عام». */
  var THEME_LIST = ['cream|كريمي', 'sepia|بيج', 'greenl|سماوي فاتح', 'green|أخضر', 'greend|سماوي غامق',
    'mushaf|ورق المصحف', 'turquoise|تركواز', 'honey|ذهبي', 'blue|أزرق', 'wine|نبيتي', 'night|ليلي'];
  function themeCirclesHtml(s) {
    var PAL = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">' +
      '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.9-.8 1.9-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8h1.6A4.7 4.7 0 0 0 21 10.3C21 6.2 17 3 12 3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<circle cx="8" cy="9" r="1.3" fill="currentColor"/><circle cx="12" cy="7" r="1.3" fill="currentColor"/>' +
      '<circle cx="15.8" cy="9.4" r="1.3" fill="currentColor"/><circle cx="7.6" cy="13.4" r="1.3" fill="currentColor"/></svg>';
    return '<div class="setting-block">' +
      '<h4 class="tj-h4"><span class="tj-ic" style="color:var(--accent)">' + PAL + '</span>لون مصحف</h4>' +
      '<div class="sw-circles">' +
      THEME_LIST.map(function (x) {
        var k = x.split('|')[0], l = x.split('|')[1];
        return '<button type="button" class="swatch-circle sw-' + k + (s.theme === k ? ' sel' : '') + '" data-theme="' + k + '" aria-label="' + l + '" aria-pressed="' + (s.theme === k ? 'true' : 'false') + '">' +
          '<span class="sc-dot"></span><span class="sc-name">' + l + '</span></button>';
      }).join('') + '</div></div>';
  }

  /* v522: خط كارت التاريخ — ديوانى (الافتراضى) أو نسخ أو أميرى أو حديث */
  var DATE_FONTS = [['diwani', 'ديواني'], ['kufi', 'كوفي'], ['naskh', 'نسخ']];
  function dateFont() {
    var v = state.settings.dateFont;
    for (var i = 0; i < DATE_FONTS.length; i++) { if (DATE_FONTS[i][0] === v) return v; }
    return 'diwani';
  }
  /* v531: حجم خط كارت التاريخ — مستقل عن نوع الخط وعن حجم نص المصحف */
  var DATE_SIZES = [['sm', 'صغير'], ['md', 'متوسط'], ['lg', 'كبير']];
  function dateSize() {
    var v = state.settings.dateSize;
    for (var i = 0; i < DATE_SIZES.length; i++) { if (DATE_SIZES[i][0] === v) return v; }
    return 'md';
  }
  function dateSizeHtml() {
    var cur = dateSize();
    return '<div class="setting-block" id="blk-datesize">' +
      '<h4 class="tj-h4"><span class="tj-ic" style="color:var(--gold)">Aa</span>حجم خط كارت التاريخ</h4>' +
      '<div class="index-tabs" id="datesize-opts">' +
      DATE_SIZES.map(function (o) {
        return '<button type="button" class="seg' + (cur === o[0] ? ' active' : '') + '" data-datesize="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="hint">حجم خط اليوم والتاريخ الهجري والميلادي في كارت التاريخ — مستقل عن نوع الخط وعن حجم نص المصحف.</div>' +
      '</div>';
  }
  function hijriShiftHtml(blkId) {
    var v = hijriShift();
    var lbl = v === 0 ? 'مطابق للحساب' : (v > 0 ? 'متقدّم ' + ar(Math.abs(v)) + ' يوم' : 'متأخّر ' + ar(Math.abs(v)) + ' يوم');
    return '<div class="setting-block" id="' + (blkId || 'blk-hshift') + '">' +
      '<h4 class="tj-h4"><span class="tj-ic" style="color:var(--gold)">☾</span>تصحيح التاريخ الهجري</h4>' +
      '<div class="hshift-row">' +
      '<button type="button" class="hshift-b" data-hshift="-1" aria-label="يوم أقل">−</button>' +
      '<span class="hshift-v">' + esc(lbl) + '</span>' +
      '<button type="button" class="hshift-b" data-hshift="1" aria-label="يوم أكثر">+</button>' +
      '</div>' +
      '<div class="hint">لو الهجري عندك بيفرق يوم عن الرؤية، قدّمه أو أخّره من هنا — التعديل بيتحفظ وبيتطبّق على كارت التاريخ والرزنامة مع بعض.</div>' +
      '</div>';
  }
  /* v528: أزرار تصحيح الهجري (±) — بتشتغل في الإعدادات وفي قسم التقويم */
  function bindHshiftButtons(scope) {
    var root = scope || document;
    Array.prototype.forEach.call(root.querySelectorAll('[data-hshift]'), function (b) {
      if (b.dataset.hshiftBound) return;
      b.dataset.hshiftBound = '1';
      b.addEventListener('click', function () {
        var d = parseInt(b.getAttribute('data-hshift'), 10) || 0;
        var v = Math.max(-5, Math.min(5, hijriShift() + d));
        state.settings.hijriShift = v;
        write('settings', state.settings);
        var blk = b.closest ? b.closest('.setting-block') : null;
        if (blk) {
          var lbl = v === 0 ? 'مطابق للحساب' : (v > 0 ? 'متقدّم ' + ar(Math.abs(v)) + ' يوم' : 'متأخّر ' + ar(Math.abs(v)) + ' يوم');
          var sp = blk.querySelector('.hshift-v'); if (sp) sp.textContent = lbl;
        }
        renderDateHosts();
      });
    });
  }
  /* v532: اختيار خط كارت التاريخ وحجمه — بيتفتح جوه قسم التقويم */
  function bindDateTypography(scope) {
    var root = scope || document;
    Array.prototype.forEach.call(root.querySelectorAll('[data-datefont]'), function (b) {
      if (b.dataset.dtBound) return;
      b.dataset.dtBound = '1';
      b.addEventListener('click', function () {
        state.settings.dateFont = b.getAttribute('data-datefont');
        write('settings', state.settings);
        Array.prototype.forEach.call(root.querySelectorAll('[data-datefont]'), function (x) { x.classList.toggle('active', x === b); });
        renderDateHosts();
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-datesize]'), function (b) {
      if (b.dataset.dsBound) return;
      b.dataset.dsBound = '1';
      b.addEventListener('click', function () {
        state.settings.dateSize = b.getAttribute('data-datesize');
        write('settings', state.settings);
        Array.prototype.forEach.call(root.querySelectorAll('[data-datesize]'), function (x) { x.classList.toggle('active', x === b); });
        renderDateHosts();
      });
    });
  }
  function dateFontHtml() {
    var cur = dateFont();
    return '<div class="setting-block" id="blk-datefont">' +
      '<h4 class="tj-h4"><span class="tj-ic" style="color:var(--gold)">ﷺ</span>خط كارت التاريخ</h4>' +
      '<div class="index-tabs" id="datefont-opts">' +
      DATE_FONTS.map(function (o) {
        return '<button type="button" class="seg' + (cur === o[0] ? ' active' : '') + '" data-datefont="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="hint">ده خط اليوم والتاريخ الهجري والميلادي في كارت التاريخ (قسم التقويم وصفحة الأذكار). «ديواني» هو الافتراضي، وباقي الخيارات لو حبيت خط أوضح للقراية.</div>' +
      '</div>';
  }

  /* v539: علامات الوقف — حجم ولون مستقلين عن نص المصحف */
  var WAQF_SIZES = [['sm', 'عادي'], ['md', 'كبير'], ['lg', 'كبير جدًا']];
  var WAQF_COLORS = [['gold', 'ذهبي'], ['green', 'أخضر'], ['blue', 'أزرق']];
  function waqfSize() {
    var v = state.settings.waqfSize;
    for (var i = 0; i < WAQF_SIZES.length; i++) { if (WAQF_SIZES[i][0] === v) return v; }
    return 'md';
  }
  function waqfColor() {
    var v = state.settings.waqfColor;
    for (var i = 0; i < WAQF_COLORS.length; i++) { if (WAQF_COLORS[i][0] === v) return v; }
    return 'gold';
  }
  function applyWaqf() {
    try {
      /* أسماء مستقلة عن أزرار الإعدادات — لو البودي شال نفس الاسم، أي كليك في الصفحة
         كان هيعدّي على بودي نفسه ويغيّر الإعداد بالغلط */
      document.body.dataset.wqmarkSize = waqfSize();
      document.body.dataset.wqmarkColor = waqfColor();
    } catch (e) { }
  }
  function waqfOptsHtml(withId) {
    var sz = waqfSize(), cl = waqfColor();
    return '<div class="setting-block"' + (withId ? ' id="blk-waqf"' : '') + '><h4 class="tj-h4"><span class="tj-ic" style="color:var(--gold)">ۗ</span>علامات الوقف</h4>' +
      '<div class="mj-label">الحجم</div><div class="index-tabs" id="wqsize-opts">' +
      WAQF_SIZES.map(function (o) {
        return '<button type="button" class="seg' + (sz === o[0] ? ' active' : '') + '" data-wqsize="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="mj-label">اللون</div><div class="index-tabs" id="wqcolor-opts">' +
      WAQF_COLORS.map(function (o) {
        return '<button type="button" class="seg' + (cl === o[0] ? ' active' : '') + '" data-wqcolor="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="hint">علامات الوقف (م · لا · ج · قلى · صلى · ∴) في صفحة المصحف — كبّرها أو غيّر لونها من غير ما تتغيّر كلمة من النص.</div>' +
      '</div>';
  }
  /* v539: أزرار الإعدادات — تفويض واحد على مستوى الصفحة (البلوك بيتعاد رسمه مع الإعدادات) */
  function bindWaqfOpts() {
    if (bindWaqfOpts.done) return;
    bindWaqfOpts.done = true;
    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-wqsize],button[data-wqcolor]') : null;
      if (!b) return;
      if (b.hasAttribute('data-wqsize')) {
        state.settings.waqfSize = b.getAttribute('data-wqsize');
        write('settings', state.settings);
        $$('button[data-wqsize]').forEach(function (x) { x.classList.toggle('active', x === b); });
      } else {
        state.settings.waqfColor = b.getAttribute('data-wqcolor');
        write('settings', state.settings);
        $$('button[data-wqcolor]').forEach(function (x) { x.classList.toggle('active', x === b); });
      }
      applyWaqf();
    });
  }

  /* v504: شكل خلفيات الكروت */
  var CARDS_OPTS = [['navy', 'كحلى دائمًا'], ['light', 'فاتحة دائمًا'], ['auto', 'حسب الوضع']];
  function cardsBg() {
    var v = state.settings.cardsBg;
    return (v === 'light' || v === 'auto' || v === 'navy') ? v : 'navy';
  }
  function cardsResolved() {
    var v = cardsBg();
    if (v === 'auto') return (state.settings.theme === 'night') ? 'navy' : 'light';
    return v;
  }
  function applyCardsBg() {
    try { document.body.dataset.cards = cardsResolved(); } catch (e) { }
    applyThemeColor();
  }
  /* v516: لون شريط الحالة (theme-color) = لون خلفية الصفحة الحالى */
  function applyThemeColor() {
    var m = document.querySelector('meta[name=theme-color]');
    if (!m) return;
    var navy = true;
    try { navy = cardsResolved() === 'navy'; } catch (e) { }
    var c = '#0f1730';
    if (!navy) {
      var paper = '';
      try { paper = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim(); } catch (e) { }
      c = paper || '#f3ecdc';
    }
    m.setAttribute('content', c);
  }
  function cardsBgHtml(s) {
    var cur = cardsBg();
    return '<div class="setting-block" id="blk-cards">' +
      '<h4 class="tj-h4"><span class="tj-ic" style="color:var(--gold)">۞</span>شكل الخلفيات</h4>' +
      '<div class="index-tabs" id="cards-opts">' +
      CARDS_OPTS.map(function (o) {
        return '<button type="button" class="seg' + (cur === o[0] ? ' active' : '') + '" data-cards="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="hint">«كحلى» هى خلفية الكروت الكحلى بالنجوم والزخرفة والإطار الذهبى — على كروت الأقسام والقوايم الداخلية. «حسب الوضع» معناها فاتحة فى النهار وكحلى فى الوضع الليلى.</div>' +
      '</div>';
  }

  function openSettings() {
    var s = state.settings;
    var html = '<div class="drawer-head"><h3>الإعدادات</h3><button class="drawer-x" id="drawer-x" aria-label="إغلاق">×</button></div>';
    /* v234: قسم «عام» اتنقل للرئيسية — الإعدادات بقت لإعدادات التجويد بس */
    /* v400: لون المصحف بقى أول حاجة في الإعدادات — كانت تحت دليل الألوان فمحدش بيشوفها */
    html += updBlockHtml();
    html += themeCirclesHtml(s);
    html += cardsBgHtml(s);
    /* v539: حجم ولون علامات الوقف */
    html += waqfOptsHtml(true);
    /* v532: اختيار خط وحجم كارت التاريخ اتنقل لقسم التقويم نفسه */
    html += hijriShiftHtml();
    html += '<div id="set-tj"><div class="setting-block" id="blk-tajweed"><h4 class="tj-h4"><span class="tj-ic"><svg viewBox="0 0 24 24"><rect x="3.6" y="5" width="16.8" height="3.4" rx="1.7" fill="var(--tj-ghunnah)" stroke="none"/><rect x="3.6" y="10.3" width="16.8" height="3.4" rx="1.7" fill="var(--tj-iqlab)" stroke="none"/><rect x="3.6" y="15.6" width="16.8" height="3.4" rx="1.7" fill="var(--tj-idgham)" stroke="none"/></svg></span>تلوين التجويد</h4>' +
      '<div class="toggle-row"><span>تلوين أحكام التجويد</span>' +
      '<label class="switch"><input type="checkbox" id="chk-tajweed"' + (s.tajweed ? ' checked' : '') + '><span class="track"></span></label></div>' +
      '<div class="tj-key">' + TJ_CATALOG.map(function (it) {
        return '<span class="tj-legend-i"><i class="' + it[2] + '">■</i>' + it[1] + '</span>';
      }).join('') + '</div>' +
      '<div class="toggle-row" style="margin-top:10px"><span>تلوين التفخيم والترقيق (حروف الاستعلاء والراء ولام لفظ الجلالة)</span>' +
      '<label class="switch"><input type="checkbox" id="chk-tafkhim"' + (s.tafkhim ? ' checked' : '') + '><span class="track"></span></label></div>' +
      '<div class="hint">خيار مستقل عن ألوان التجويد: تشغّله وتقفله لوحده، ويشتغل حتى لو ألوان التجويد مقفولة. لون واحد للمفخم بس، والمرقق بلون النص، والحالات اللي فيها وجهان مش بتتلوّن.</div>' +
      '<div class="hint">لما تدوس على كلمة ملوّنة يظهر الحكم مع معناها.</div>' +
      '<button class="btn-line" id="btn-tj-legend">دليل ألوان التجويد</button>' +
      '<button class="btn-line" id="btn-rules-doc" style="margin-top:8px">أحكام التجويد والمقادير</button>' +
      '<div class="toggle-row" style="margin-top:12px"><span>مفاتيح الألوان تحت الصفحة</span>' +
      '<label class="switch"><input type="checkbox" id="chk-tj-legend"' + (s.tjLegend !== false ? ' checked' : '') + '><span class="track"></span></label></div>' +
      '<div class="toggle-row" style="margin-top:12px"><span>تلوين الكلمات اللي فيها وجهان (فِرْق، مِصْر، الْقِطْر…)</span>' +
      '<label class="switch"><input type="checkbox" id="chk-faceyn"' + (s.faceyn !== false ? ' checked' : '') + '><span class="track"></span></label></div>' +
      '<div class="toggle-row" style="margin-top:12px"><span>تلوين هاء الضمير (الصلة الصغرى والكبرى)</span>' +
      '<label class="switch"><input type="checkbox" id="chk-silah"' + (s.silah === true ? ' checked' : '') + '><span class="track"></span></label></div>' +
      '<div class="hint">مقفول افتراضيًا لأن هاء الضمير كتيرة جدًا. لما يتفتح: الصغرى بلون والكبرى بلون تاني.</div>' +
      '<div class="toggle-row" style="margin-top:12px"><span>الحكم التجويدى عند الضغط على الكلمة</span>' +
      '<label class="switch"><input type="checkbox" id="chk-tjtap"' + (s.tjTap !== false ? ' checked' : '') + '><span class="track"></span></label></div>' +
      '<div class="hint">لو قفلته، الضغط على الكلمة مش هيفتح الحكم التجويدى خالص. الضغط التانى على نفس الكلمة بيقفل الحكم.</div></div></div>';
    openSheet(html, { drawer: true });
    wireGen();   /* أزرار الخلفية والخط والنمط جوه الإعدادات كانت مش مربوطة */
    wireUpdateBlock();
    var dx = $('#drawer-x');
    if (dx) dx.addEventListener('click', closeSheet);

    $('#chk-tajweed').addEventListener('change', function (e) {
      applyTajweed(e.target.checked);
    });
    var chkTf = $('#chk-tafkhim');
    if (chkTf) chkTf.addEventListener('change', function (e) {
      setTafkhim(e.target.checked);
    });
    var chkFk = $('#chk-faceyn');
    if (chkFk) chkFk.addEventListener('change', function (e) {
      state.settings.faceyn = e.target.checked;
      write('settings', state.settings);
      if (state.settings.mode === 'scroll' && state.surah) renderMushaf(state.surah, null);
      else if (state.page) openPage(state.page);
    });
    var chkSl = $('#chk-silah');
    if (chkSl) chkSl.addEventListener('change', function (e) {
      state.settings.silah = e.target.checked;
      write('settings', state.settings);
      applySilah();
    });
    var chkTjTap = $('#chk-tjtap');
    if (chkTjTap) chkTjTap.addEventListener('change', function (e) {
      state.settings.tjTap = e.target.checked;
      write('settings', state.settings);
    });
    $('#btn-tj-legend').addEventListener('click', openTajweedLegend);
    var selTf = $('#sel-tafsir');
    if (selTf) selTf.addEventListener('change', function (e) {
      state.settings.tafsir = e.target.value;
      write('settings', state.settings);
    });
    var brd = $('#btn-rules-doc');
    if (brd) brd.addEventListener('click', openRulesDoc);
    var chkLeg = $('#chk-tj-legend');
    if (chkLeg) chkLeg.addEventListener('change', function (e) {
      state.settings.tjLegend = e.target.checked;
      write('settings', state.settings);
      renderTjLegend();
    });


  }


  /* ---------- قسم «عام» (اتنقل من الإعدادات للرئيسية في v234) ---------- */
  var GEN_ROWS = [
    { id: 'fs', t: 'حجم الخط', s: 'كبّر وصغّر · وإصبعين على نص المصحف',
      i: '<path d="M4 18l4.2-11 4.2 11"/><path d="M5.8 14.4h4.8"/><path d="M15 18h5"/><path d="M17.5 15.5v5"/>' },
    { id: 'tafsir', t: 'مصدر التفسير', s: 'التفسير الميسر وغيره',
      i: '<path d="M4 5h16v10.5H9.5L4 19z"/><path d="M8 9h8M8 12h5"/>' },
    { id: 'theme', t: 'لون مصحف', s: 'كريمي · بيج · أخضر · ليلي · ورق المصحف',
      i: '<path d="M12 20a8 8 0 1 1 8-8c0 2-1.5 3-3 3h-2a2 2 0 0 0-1.4 3.4A1.8 1.8 0 0 1 12 20z"/><circle cx="9" cy="9.5" r=".9"/><circle cx="14.5" cy="8.5" r=".9"/>' },
    { id: 'font', t: 'نوع الخط', s: 'خطوط المصحف المتاحة',
      i: '<path d="M12 3l7 7-8.5 8.5H4v-6.5z"/><path d="M14.5 5.5l4 4"/>' },
    { id: 'layout', t: 'نمط الطباعة والعرض', s: 'الشكل وطريقة القراءة',
      i: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17"/><path d="M10 9.5v10"/>' },
    { id: 'reciter', t: 'القارئ', s: 'التشغيل المتتابع والصوت',
      i: '<circle cx="12" cy="12" r="8"/><path d="M10.4 9.2l5 2.8-5 2.8z"/>' },
    { id: 'adhkar', t: 'الأذكار', s: 'العدّاد وتذكير الصباح والمساء',
      i: '<circle cx="12" cy="12" r="7" stroke-dasharray="2.2 3.2"/><circle cx="12" cy="12" r="1.6"/>' },
    { id: 'backup', t: 'نسخة احتياطية', s: 'تصدير واستيراد البيانات',
      i: '<path d="M12 4v10"/><path d="M8.4 10.4L12 14l3.6-3.6"/><path d="M5 19h14"/>' },
    { id: 'offline', t: 'بدون إنترنت', s: 'تحميل المصحف كامل',
      i: '<path d="M7.5 17.5a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.3 1.2 3.4 3.4 0 0 1-.8 6.8z"/><path d="M4.5 4.5l15 15"/>' },
    { id: 'about', t: 'عن التطبيق', s: 'المصادر والتراخيص',
      i: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5.5"/><circle cx="12" cy="8" r=".8"/>' }
  ];
  /* ---------- v442: تحديث ذاتي بضغطة — للجهاز اللي الكاش القديم عالق فيه ---------- */
  function updBlockHtml() {
    return '<div class="setting-block" id="blk-update"><h4>تحديث التطبيق</h4>' +
      '<div class="upd-row"><span>كود النسخة اللي شغال عندك</span><b id="upd-cur">' + BUILD + '</b></div>' +
      '<div class="upd-row"><span>أحدث إصدار على السيرفر</span><b id="upd-remote">…</b></div>' +
      '<div class="hint" id="upd-why">بنفحص حالة التحديث…</div>' +
      '<button class="btn-line btn-upd" id="btn-hard-upd" type="button">تحديث التطبيق</button>' +
      '<div class="hint" id="upd-confirm" hidden>مش هيتمسح منك حاجة: الختمات والأذكار والمفضلة وموضع القراءة والإعدادات كلها بتفضل زي ما هي. اللي بيتمسح هو ملفات النسخة القديمة من الكاش بس.</div>' +
      '<div class="hint" id="upd-status"></div></div>';
  }
  function readCachedBuild() {
    if (!('caches' in window)) return Promise.resolve('');
    return caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) {
        return caches.open(k).then(function (c) {
          return c.match('index.html').then(function (r) { return r ? r.text() : ''; }).catch(function () { return ''; });
        }).catch(function () { return ''; });
      }));
    }).then(function (all) {
      for (var i = 0; i < all.length; i++) {
        var m = /app\.js\?v=(\d+)/.exec(all[i] || '');
        if (m) return m[1];
      }
      return '';
    }).catch(function () { return ''; });
  }
  function probeUpdate() {
    var remote = document.getElementById('upd-remote');
    var why = document.getElementById('upd-why');
    if (!remote || !why) return;
    dfetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      remote.textContent = (d && d.v) ? d.v : 'مش معروف';
    }).catch(function () { remote.textContent = 'مفيش نت'; });
    var regsP = (navigator.serviceWorker && navigator.serviceWorker.getRegistrations)
      ? navigator.serviceWorker.getRegistrations().catch(function () { return []; })
      : Promise.resolve([]);
    Promise.all([regsP, readCachedBuild()]).then(function (r) {
      var regs = r[0] || [], cached = r[1];
      state.cachedBuild = cached;
      var ctrl = navigator.serviceWorker && navigator.serviceWorker.controller;
      var waiting = regs.filter(function (x) { return !!x.waiting; }).length;
      var parts = [];
      if (!ctrl) parts.push('مفيش service worker شغال على الجهاز ده');
      if (!regs.length) parts.push('مفيش تسجيل قديم للكاش');
      if (waiting) parts.push('في نسخة جديدة مستنية التفعيل (' + waiting + ')');
      if (cached && +cached < APP_V) parts.push('النسخة المخزنة عندك ' + cached + ' — أقدم من الحالية');
      if (!cached && regs.length) parts.push('مش قادر أقرا رقم النسخة المخزنة');
      why.textContent = parts.length ? ('سبب التأخير: ' + parts.join(' · ')) : 'التحديث التلقائي شغال عادي — لو لسه شايف نسخة قديمة اضغط الزرار ده.';
    }).catch(function () { why.textContent = ''; });
  }
  var hardUpdArmed = 0;
  function wireUpdateBlock() {
    var btn = document.getElementById('btn-hard-upd');
    var conf = document.getElementById('upd-confirm');
    if (!btn) return;
    probeUpdate();
    btn.addEventListener('click', function () {
      if (!hardUpdArmed) {
        hardUpdArmed = 1;
        if (conf) conf.hidden = false;
        btn.textContent = 'متأكد؟ اضغط تاني للتحديث';
        btn.classList.add('armed');
        setTimeout(function () { hardUpdArmed = 0; btn.classList.remove('armed'); btn.textContent = 'تحديث التطبيق'; if (conf) conf.hidden = true; }, 12000);
        return;
      }
      hardUpdate();
    });
  }
  /* بيمسح: تسجيلات السيرفس وركر + كاشات الموقع. مش بيلمس localStorage ولا IndexedDB
     (الختمات، الأذكار، المفضلة، موضع القراءة، الإعدادات) */
  function hardUpdate() {
    var btn = document.getElementById('btn-hard-upd');
    var st = document.getElementById('upd-status');
    if (btn) { btn.disabled = true; btn.textContent = 'بنمسح النسخة القديمة…'; }
    /* بالترتيب: نفصل السيرفس وركر الأول، وبعدها نمسح الكاشات (لو مسحناهم بالتوازي
       السيرفس وركر القديم ممكن يكتب في الكاش تاني وهو لسه شغال)، وبعدها نعيد الفتح */
    var unreg = function () {
      if (!(navigator.serviceWorker && navigator.serviceWorker.getRegistrations)) return Promise.resolve();
      return navigator.serviceWorker.getRegistrations().then(function (rs) {
        return Promise.all(rs.map(function (r) { return r.unregister().catch(function () { }); }));
      }).catch(function () { });
    };
    var wipe = function () {
      if (!('caches' in window)) return Promise.resolve();
      return caches.keys().then(function (ks) {
        return Promise.all(ks.map(function (k) { return caches.delete(k).catch(function () { }); }));
      }).catch(function () { });
    };
    unreg().then(wipe).then(function () { return new Promise(function (r) { setTimeout(r, 60); }); })
      .then(wipe)
      .then(function () {
        if (st) st.textContent = 'اتمسحت النسخة القديمة — بنعيد فتح التطبيق على ' + APP_V + '…';
        var u = 'index.html?fresh=' + Date.now();
        setTimeout(function () {
          try { location.replace(u); } catch (e) { location.href = u; }
        }, 120);
      });
  }
  function diagHtml() {
    var L = state.last || {};
    var pos = L.s ? ('سورة ' + L.s + ' · آية ' + L.a + (L.p ? ' · صفحة ' + L.p : '') + (typeof L.off === 'number' ? ' · إزاحة ' + L.off + 'px' : '')) : 'مفيش موضع محفوظ';
    var sw = (navigator.serviceWorker && navigator.serviceWorker.controller) ? 'شغال' : 'مش مسجل';
    return '<b>النسخة:</b> ' + APP_V + ' (app.js?v=' + APP_V + ')<br>' +
      '<b>الموضع المحفوظ دلوقتي:</b> ' + esc(pos) + '<br>' +
      '<b>آخر استرجاع:</b> ' + esc(state.lastRestore || 'لسه مفيش') + '<br>' +
      '<b>وضع العرض:</b> ' + esc((state.settings.viewer === 'image' ? 'صور الصفحات' : 'نص')) + ' · ' + esc(state.settings.mode || 'scroll') + '<br>' +
      '<b>service worker:</b> ' + esc(sw) + ' · الكاش: mushaf-shell-v3<br>' +
      '<b>نسخة index.html المخزنة:</b> ' + esc(state.cachedBuild || 'مش معروفة') + '<br>' +
      '<b>التمرير الحالي:</b> ' + Math.round(window.scrollY) + 'px' +
      ' · حماية الحفظ: ' + (state.restoreGraceUntil && Date.now() < state.restoreGraceUntil ? 'شغالة' : 'منتهية') +
      ' · مرات منع الكتابة: ' + (state.saveBlocked || 0) + '<br>' +
      '<b>آخر كتابة للموضع:</b> ' + esc(state.lastSaveSrc || 'لسه مفيش') +
      (state.lastSaveAt ? (' · ' + esc(state.lastSaveAt)) : '') + ' · عدد مرات الحفظ: ' + (state.saveCount || 0);
  }
  function genAllHtml() {
    var s = state.settings;
    var html = '';
    html += '<div id="set-gen"><div class="setting-block"><h4>حجم الخط</h4><div class="fs-row">' +
      '<input type="range" id="rng-fs" min="' + FS_MIN + '" max="' + FS_MAX + '" step="' + FS_STEP + '" value="' + s.fs + '">' +
      '<span id="fs-val">' + s.fs + '</span></div>' +
      '<div class="hint">أو كبّر وصغّر بإصبعين على نص المصحف في شاشة القراءة.</div>' +
      '<div class="fs-preview" id="fs-preview">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div></div>';
    html += '<div class="setting-block"><h4>مصدر التفسير</h4>' +
      '<select id="sel-tafsir">' + TAFSIR_SRC.map(function (t) {
        return '<option value="' + t.key + '"' + ((state.settings.tafsir || 'moyassar') === t.key ? ' selected' : '') + '>' +
          esc(t.name + ' — ' + t.short) + '</option>';
      }).join('') + '</select>' +
      '<div class="hint">التفسير يتحمّل وقت فتح الآية، وبعد أول فتح يفضل محفوظ للاستخدام بدون نت. والنص منقول من المصدر نفسه زي ما هو.</div></div>';
    html += themeCirclesHtml(s);
    html += cardsBgHtml(s);
    html += '<div class="setting-block"><h4>نوع الخط</h4><select id="sel-font" style="width:100%;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-family:inherit;font-size:15px">' +
      Object.keys(FONTS).map(function (k) { return '<option value="' + k + '"' + (s.font === k ? ' selected' : '') + '>' + FONTS[k].name + '</option>'; }).join('') +
      '</select><div class="hint" id="font-sample" style="font-family:' + FONTS[s.font].css + ';font-size:22px;line-height:2;text-align:center;margin-top:10px">قُلْ هُوَ ٱللَّهُ أَحَدٌ ۝</div></div>';
    html += '<div class="setting-block"><h4>نمط الطباعة</h4><div class="chips">' +
      Object.keys(LAYOUTS).map(function (k) { return '<button class="chip' + (s.layout === k ? ' active' : '') + '" data-layout="' + k + '">' + LAYOUTS[k].name + '</button>'; }).join('') +
      '</div><div class="hint">«صفحة مطبوعة» دي تنسيق للنص. أما «صفحات المصحف» تحت فهي صور الصفحات نفسها.</div>' +
      '<div class="mj-label">طريقة العرض</div><div class="chips" id="viewer-chips">' +
      [['text', 'نص مع التجويد'], ['image', 'صفحات المصحف']].map(function (x) {
        return '<button class="chip' + ((s.viewer || 'text') === x[0] ? ' active' : '') + '" data-viewer="' + x[0] + '">' + x[1] + '</button>';
      }).join('') +
      '</div></div>';
    html += waqfOptsHtml();
    html += '<div class="setting-block"><h4>القارئ</h4><div class="toggle-row"><span>تشغيل متتابع (يقرأ الآية اللي بعدها لوحده)</span>' +
      '<label class="switch"><input type="checkbox" id="chk-cont"' + (s.cont !== false ? ' checked' : '') + '><span class="track"></span></label></div><select id="sel-reciter" style="width:100%;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-family:inherit;font-size:15px">' +
      RECITERS.map(function (r) { return '<option value="' + r.id + '"' + (s.reciter === r.id ? ' selected' : '') + '>' + r.name + '</option>'; }).join('') +
      '</select><div class="hint">الصوت بيتحمّل من الإنترنت وقت التشغيل، والآيات اللي سمعتها بتتخزن للتشغيل بدون نت.</div></div>';
    html += '<div class="setting-block"><h4>الأذكار</h4>' +
      '<div class="toggle-row"><span>عدّاد التكرار جوه الأذكار</span>' +
      '<label class="switch"><input type="checkbox" id="chk-counter"' + (s.counter !== false ? ' checked' : '') + '><span class="track"></span></label></div>' +
      '<div class="hint">العدد بيتحفظ على جهازك ويتصفّر كل يوم. اقفله لو عايز تقرا بس.</div>' +
      '<div class="toggle-row"><span>تذكير أذكار الصباح والمساء</span>' +
      '<label class="switch"><input type="checkbox" id="chk-rem"' + (s.adhkarReminder ? ' checked' : '') + '><span class="track"></span></label></div>' +
      '<div class="rem-times" id="rem-times"' + (s.adhkarReminder ? '' : ' hidden') + '>' +
      '<label>الصباح <input type="time" id="rem-morning" value="' + s.remMorning + '"></label>' +
      '<label>المساء <input type="time" id="rem-evening" value="' + s.remEvening + '"></label></div>' +
      '<div class="hint">التذكير بييجي والتطبيق مفتوح أو لما تفتحه بعد الميعاد، وبيطلب إذن الإشعارات أول مرة.</div></div>';
    html += '<div class="setting-block"><h4>نسخة احتياطية</h4>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn-line" id="btn-export" style="flex:1;min-width:130px">تصدير نسخة (JSON)</button>' +
      '<button class="btn-line" id="btn-import" style="flex:1;min-width:130px">استيراد نسخة</button></div>' +
      '<input type="file" id="file-import" accept="application/json,.json" hidden>' +
      '<div class="hint" id="bk-status">النسخة بتشمل: موضع القراءة، الختمات وأسماءها وتقدمها، الأذكار والمفضلة، والإعدادات. الاحتياطي بيحفظ في ملف على الجهاز (مجلد التنزيلات) عشان يفضل لو اتمسحت بيانات المتصفح.</div></div>';
    html += '<div class="setting-block"><h4>بدون إنترنت</h4>' +
      '<button class="btn-line" id="btn-offline">تحميل المصحف كامل للاستخدام بدون نت</button>' +
      '<div class="hint" id="offline-status">المصحف بيتحمّل سورة سورة وأنت بتقرأ، وبيتخزن على جهازك.</div></div>';
    html += '<div class="setting-block"><h4>عن التطبيق</h4><div class="about">' +
      '<b>نص المصحف:</b> الرسم العثماني (مصحف المدينة — حفص عن عاصم) من الموسوعة القرآنية quranpedia.net.<br>' +
      '<b>التجويد:</b> تلوين أحكام التجويد من بيانات quran.com وTajweed Rule Corpus (Quranpedia).<br>' +
      'كل المصادر وتراخيصها في صفحة واحدة.</div>' +
      '<button class="btn-line" id="btn-sources-all" style="margin-top:10px">المصادر والتراخيص</button>' +
      '</div>' + updBlockHtml() +
      '<div class="setting-block"><div class="about" id="diag-box">' + diagHtml() + '</div></div>';
    html += '</div>';
    return html;
  }
  function genBlockHtml(id) {
    var ORDER = ['fs', 'tafsir', 'theme', 'font', 'layout', 'reciter', 'adhkar', 'backup', 'offline', 'about'];
    var i = ORDER.indexOf(id);
    if (i < 0) return genAllHtml();
    var parts = genAllHtml().split('<div class="setting-block">');
    var blocks = parts.slice(1).map(function (x) { return '<div class="setting-block">' + x; });
    return blocks[i] || genAllHtml();
  }
  function openGenBlock(id) {
    var row = GEN_ROWS.filter(function (r) { return r.id === id; })[0];
    openSheet('<h3>' + esc(row ? row.t : 'عام') + '</h3>' + genBlockHtml(id), { drawer: true });
    wireGen();
    wireUpdateBlock();
  }
  function wireGen() {
    var rng = $('#rng-fs');
    if (rng) rng.addEventListener('input', function () {
      state.settings.fs = +rng.value;
      $('#fs-val').textContent = rng.value;
      applySettings();
      write('settings', state.settings);
    });
    /* v504: اختيار شكل الخلفيات */
    (function () {
      var box = $('#cards-opts');
      if (!box) return;
      $$('#cards-opts [data-cards]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.settings.cardsBg = b.dataset.cards;
          write('settings', state.settings);
          applyCardsBg();
          $$('#cards-opts [data-cards]').forEach(function (x) { x.classList.toggle('active', x === b); });
        });
      });
    })();
    /* v528: تصحيح الهجري بيتبنى في الإعدادات وفي قسم التقويم بنفس الدالة */
    bindHshiftButtons(document.getElementById('sheet-body') || document);
    $$('.swatch, .swatch-circle').forEach(function (b) {
      b.addEventListener('click', function () {
        state.settings.theme = b.dataset.theme;
        $$('.swatch, .swatch-circle').forEach(function (x) {
          x.classList.toggle('sel', x.dataset.theme === b.dataset.theme);
          if (x.hasAttribute('aria-pressed')) x.setAttribute('aria-pressed', x.dataset.theme === b.dataset.theme ? 'true' : 'false');
        });
        applySettings();
        write('settings', state.settings);
      });
    });
    var __g_sel_font = $('#sel-font'); if (__g_sel_font) __g_sel_font.addEventListener('change', function (e) {
      state.settings.font = e.target.value;
      write('settings', state.settings);
      applySettings();
      $('#font-sample').style.fontFamily = (FONTS[e.target.value] || FONTS.hafs).css;
    });
    $$('.chip[data-viewer]').forEach(function (b) {
      b.addEventListener('click', function () { setViewerMode(b.dataset.viewer); });
    });
    $$('.chip[data-layout]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.settings.layout = b.dataset.layout;
        write('settings', state.settings);
        $$('.chip[data-layout]').forEach(function (x) { x.classList.toggle('active', x === b); });
        applySettings();
      });
    });
    var __g_sel_reciter = $('#sel-reciter'); if (__g_sel_reciter) __g_sel_reciter.addEventListener('change', function (e) {
      state.settings.reciter = e.target.value;
      write('settings', state.settings);
      if (playing) { var p2 = playing; stopAudio(); playAyah(p2.s, p2.a); }
    });
    var __g_chk_cont = $('#chk-cont'); if (__g_chk_cont) __g_chk_cont.addEventListener('change', function (e) {
      state.settings.cont = e.target.checked;
      write('settings', state.settings);
    });
    $$('#chips-mode .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#chips-mode .chip').forEach(function (x) { x.classList.toggle('active', x === b); });
        setMode(b.dataset.mode);
        closeSheet();
      });
    });
    var __g_chk_counter = $('#chk-counter'); if (__g_chk_counter) __g_chk_counter.addEventListener('change', function (e) {
      state.settings.counter = e.target.checked;
      write('settings', state.settings);
    });
    var __g_chk_rem = $('#chk-rem'); if (__g_chk_rem) __g_chk_rem.addEventListener('change', function (e) {
      state.settings.adhkarReminder = e.target.checked;
      write('settings', state.settings);
      $('#rem-times').hidden = !e.target.checked;
      if (e.target.checked && 'Notification' in window && Notification.permission === 'default') {
        try { Notification.requestPermission(); } catch (err) { }
      }
      scheduleAdhkar();
    });
    ['rem-morning', 'rem-evening'].forEach(function (id) {
      var __el = $('#' + id); if (!__el) return;
      __el.addEventListener('change', function (e) {
        state.settings[id === 'rem-morning' ? 'remMorning' : 'remEvening'] = e.target.value || state.settings[id === 'rem-morning' ? 'remMorning' : 'remEvening'];
        write('settings', state.settings);
        scheduleAdhkar();
      });
    });

    var bex = $('#btn-export'), bim = $('#btn-import'), bfile = $('#file-import');
    if (bex) bex.addEventListener('click', doExport);
    if (bim && bfile) {
      bim.addEventListener('click', function () { bfile.click(); });
      bfile.addEventListener('change', function () {
        var f = bfile.files && bfile.files[0];
        if (!f) return;
        var fr = new FileReader();
        fr.onload = function () {
          if (window.confirm('هيتم استبدال البيانات الحالية بالنسخة المستوردة. تكمل؟')) applyBackup(String(fr.result || ''));
          bfile.value = '';
        };
        fr.readAsText(f);
      });
    }
    var __g_btn_offline = $('#btn-offline'); if (__g_btn_offline) __g_btn_offline.addEventListener('click', downloadAll);
    var __g_src = $('#btn-sources-all'); if (__g_src) __g_src.addEventListener('click', function () { closeSheet(); openSources(); });  }
  function renderGenRows() {
    var box = $('#hub-gen');
    if (!box) return;
    box.innerHTML = GEN_ROWS.map(function (r) {
      return '<button class="row" data-gen="' + r.id + '">' +
        '<svg viewBox="0 0 24 24">' + (r.i || '') + '</svg>' +
        '<span class="row-t"><b>' + esc(r.t) + '</b><span>' + esc(r.s) + '</span></span>' +
        '<span class="row-c">‹</span></button>';
    }).join('');
    $$('#hub-gen [data-gen]').forEach(function (b) {
      b.addEventListener('click', function () { openGenBlock(b.dataset.gen); });
    });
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
      dfetch('data/s/' + i + '.json').then(function (r) {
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

  /* v491: مصدر واحد للتاريخ (ميلادي + هجري) — صفحة الصلاة وصفحة الذكر بيستخدموا نفس الدالة
     عشان التاريخين ما يختلفوش أبدًا. */
  function dateWords(n) {
    var days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var greg = days[n.getUTCDay()] + ' ' + n.getUTCDate() + ' ' + months[n.getUTCMonth()] + ' ' + n.getUTCFullYear();
    var hijri = '';
    try {
      hijri = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura',
        { day: 'numeric', month: 'long', year: 'numeric' }).format(n);
    } catch (e) { hijri = ''; }
    return { greg: greg, hijri: hijri };
  }
  function dateLine(n) {
    var w = dateWords(n);
    return w.greg + (w.hijri ? ' · ' + w.hijri : '');
  }

  /* v492: أجزاء التاريخ للرزنامة (ميلادى + هجرى) — نفس مصدر Intl بتاع صفحة الصلاة */
  var AR_DIGITS = { '\u0660': '0', '\u0661': '1', '\u0662': '2', '\u0663': '3', '\u0664': '4',
                    '\u0665': '5', '\u0666': '6', '\u0667': '7', '\u0668': '8', '\u0669': '9' };
  function latn(s) { return String(s).replace(/[\u0660-\u0669]/g, function (d) { return AR_DIGITS[d]; }); }
  /* v523: تصحيح الهجري يدويًا (± أيام) — بيتطبّق على الكارت والرزنامة مع بعض */
  function hijriShift() {
    var v = parseInt(state.settings.hijriShift, 10);
    if (isNaN(v)) v = 0;
    return Math.max(-5, Math.min(5, v));
  }
  function dateParts(n) {
    var days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var out = { weekday: days[n.getUTCDay()],
                greg: { d: n.getUTCDate(), m: months[n.getUTCMonth()], y: n.getUTCFullYear() },
                hijri: { d: '', m: '', y: '' } };
    try {
      var hn = new Date(n.getTime() + hijriShift() * 86400000);
      var parts = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura',
        { day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(hn);
      parts.forEach(function (p) {
        if (p.type === 'day') out.hijri.d = latn(p.value);
        else if (p.type === 'month') out.hijri.m = p.value;
        else if (p.type === 'year') out.hijri.y = latn(p.value);
      });
    } catch (e) { }
    return out;
  }
  /* v492: بلوك التاريخ بشكل رزنامة — خانتين، ميلادى بأزرق/أخضر التطبيق وهجرى بالذهبى */
  /* v522: رزنامة جوه نفس الخانة — التقويم الهجري والميلادي مع بعض */
  var CAL_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function hijriParts(dt) {
    var out = { d: '', m: '', y: '' };
    dt = new Date(dt.getTime() + hijriShift() * 86400000);
    try {
      var parts = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura',
        { day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(dt);
      parts.forEach(function (p) {
        if (p.type === 'day') out.d = latn(p.value);
        else if (p.type === 'month') out.m = p.value;
        else if (p.type === 'year') out.y = latn(p.value);
      });
    } catch (e) { }
    return out;
  }
  /* v523: مناسبات على الرزنامة — اسم + تاريخ، تتخزن على الجهاز، وتتعلم على اليوم فى التقويمين */
  function calKey(dt) {
    return dt.getUTCFullYear() + '-' + ('0' + (dt.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + dt.getUTCDate()).slice(-2);
  }
  function calEvents() {
    var a = read('calEvents', []);
    if (!Array.isArray(a)) a = [];
    return a.filter(function (e) { return e && typeof e.t === 'string' && e.t && /^\d{4}-\d{2}-\d{2}$/.test(e.d); });
  }
  function calEventsOn(k) { return calEvents().filter(function (e) { return e.d === k; }); }
  function calSaveList(a) { write('calEvents', a); }
  function calDayLabel(k) {
    var p = k.split('-');
    var dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    var hp = hijriParts(dt);
    return { greg: +p[2] + ' ' + CAL_MONTHS[+p[1] - 1] + ' ' + p[0], hijri: hp.d + ' ' + hp.m + ' ' + hp.y + ' هـ' };
  }

  function dhCalendarHtml(offset) {
    var today = localNow();
    var ty = today.getUTCFullYear(), tm = today.getUTCMonth();
    var first = new Date(Date.UTC(ty, tm + (offset || 0), 1));
    var fy = first.getUTCFullYear(), fm = first.getUTCMonth();
    var daysIn = new Date(Date.UTC(fy, fm + 1, 0)).getUTCDate();
    var pad = (first.getUTCDay() + 1) % 7;   /* الأسبوع يبدأ بالسبت */
    /* v535: أسماء أيام الأسبوع كاملة بدل الحروف المختصرة */
    var WD = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];
    var cells = '';
    WD.forEach(function (w) { cells += '<div class="dh-cal-wd">' + w + '</div>'; });
    for (var i = 0; i < pad; i++) cells += '<div class="dh-cal-c out"></div>';
    var hFirst = '', hLast = '';
    for (var d = 1; d <= daysIn; d++) {
      var dt = new Date(Date.UTC(fy, fm, d));
      var hp = hijriParts(dt);
      if (!hFirst) hFirst = hp.m + ' ' + hp.y;
      hLast = hp.m + ' ' + hp.y;
      var isToday = (d === today.getUTCDate() && fm === tm && fy === ty);
      var dk = calKey(dt);
      var hasEv = calEventsOn(dk).length > 0;
      cells += '<div class="dh-cal-c' + (isToday ? ' today' : '') + (hasEv ? ' has-ev' : '') +
        (state.calSel === dk ? ' sel' : '') + '" data-cal-day="' + dk + '" role="button" tabindex="0">' +
        '<span class="dh-cal-cg">' + d + '</span>' +
        '<span class="dh-cal-ch">' + esc(hp.d) + '</span>' +
        (hasEv ? '<span class="dh-cal-dot" aria-hidden="true"></span>' : '') + '</div>';
    }
    var range = (hFirst === hLast) ? hFirst : (hFirst.replace(/\s+\d+$/, '') + ' – ' + hLast);
    return '<div class="dh-cal-panel">' +
      '<div class="dh-cal-ph">' +
      '<div class="dh-cal-pt"><div class="dh-cal-pm">' + CAL_MONTHS[fm] + ' ' + fy + '</div>' +
      '<div class="dh-cal-pj">' + esc(range) + ' هـ</div></div>' +
      '<div class="dh-cal-nav">' +
      '<button type="button" class="dh-cal-nb dh-cal-addb" data-cal-add="1" aria-label="إضافة مناسبة">+</button>' +
      '<button type="button" class="dh-cal-nb" data-cal-nav="-1" aria-label="الشهر السابق">\u2039</button>' +
      '<button type="button" class="dh-cal-nb" data-cal-nav="1" aria-label="الشهر التالي">\u203A</button></div>' +
      '</div>' +
      '<div class="dh-cal-grid">' + cells + '</div>' + calSelHtml() + '</div>';
  }

  function calSelHtml() {
    var sel = state.calSel;
    var form = '';
    if (state.calForm) {
      var k = sel || calKey(localNow());
      var lb = calDayLabel(k);
      form = '<div class="dh-cal-form">' +
        '<input type="text" id="cal-title" class="dh-cal-in" maxlength="60" placeholder="اسم المناسبة" autocomplete="off">' +
        '<div class="dh-cal-fd">' + esc(lb.greg) + ' · ' + esc(lb.hijri) + '</div>' +
        '<div class="dh-cal-frow">' +
        '<button type="button" class="dh-cal-save" data-cal-save="1">حفظ</button>' +
        '<button type="button" class="dh-cal-cancel" data-cal-cancel="1">إلغاء</button>' +
        '</div></div>';
    }
    var list = '';
    if (sel && !state.calForm) {
      var evs = calEventsOn(sel);
      var lb2 = calDayLabel(sel);
      list = '<div class="dh-cal-sel">' +
        '<div class="dh-cal-selh">' + esc(lb2.greg) + ' · ' + esc(lb2.hijri) + '</div>' +
        (evs.length ? evs.map(function (e) {
          return '<div class="dh-cal-ev"><span>' + esc(e.t) + '</span>' +
            '<button type="button" class="dh-cal-del" data-cal-del="' + esc(e.id) + '" aria-label="حذف">×</button></div>';
        }).join('') : '<div class="dh-cal-none">مفيش مناسبات في اليوم ده.</div>') +
        '<button type="button" class="dh-cal-add2" data-cal-add="1">+ إضافة مناسبة</button>' +
        '</div>';
    }
    return list + form;
  }

  function renderDhikrDate(el, forceOpen) {
    if (!el) return;
    /* v528: قسم التقويم المنفصل بيعرض الرزنامة مفتوحة دايمًا */
    var isOpen = (forceOpen === true) ? true : !!state.dhCalOpen;
    var p = dateParts(localNow());
    var h = p.hijri;
    /* v522: خانة واحدة — رقم اليوم كبير فى النص، والهجرى والميلادى حواليه، وكله بخط ديوانى */
    var hijriSide = (h.d && h.m) ? '<div class="dh-cal-side hijri">' +
      '<span class="dh-cal-d">' + esc(h.d) + '</span>' +
      '<span class="dh-cal-m">' + esc(h.m) + '</span>' +
      '<span class="dh-cal-y">' + esc(h.y) + '</span><span class="dh-cal-badge">هـ</span></div>' : '';
    el.innerHTML = '<div class="dh-cal-w">' + esc(p.weekday) + '</div>' +
      '<div class="dh-cal-dates">' + hijriSide +
      '<div class="dh-cal-big">' + p.greg.d + '</div>' +
      '<div class="dh-cal-side greg">' +
      '<span class="dh-cal-m">' + esc(p.greg.m) + '</span>' +
      '<span class="dh-cal-y">' + p.greg.y + '</span><span class="dh-cal-badge">م</span></div>' +
      '</div>' + (isOpen ? dhCalendarHtml(state.dhCalMonth || 0) : '');
    if (!isOpen) {
      var tk = calKey(localNow());
      var tev = calEventsOn(tk);
      if (tev.length) {
        el.innerHTML += '<div class="dh-cal-today-ev">• ' + esc(tev[0].t) + (tev.length > 1 ? ' (+' + (tev.length - 1) + ')' : '') + '</div>';
      }
    }
    el.dataset.font = dateFont();
    el.dataset.size = dateSize();
    el.classList.toggle('open', isOpen);
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    el.setAttribute('aria-label', 'التاريخ — اضغط لعرض الرزنامة');
  }
  /* v528: كارت التاريخ موجود في صفحة الأذكار وفي قسم التقويم — نرسم الاتنين مع بعض */
  function renderDateHosts() {
    renderDhikrDate($('#dh-date'));
    renderDhikrDate($('#cal-date'), true);
  }
  /* v529: إعادة ترتيب كروت «الأدوات والخصائص» — ضغط مطوّل يبدأ السحب، والكارت بيتحرك مع الصباع،
     والترتيب الجديد بيتحفظ في الجهاز ويفضل بعد ما التطبيق يتقفل. */
  function initHubOrder() {
    var box = document.getElementById('hub-tools');
    if (!box) return;
    var KEY = 'hubOrder';
    function rows() { return Array.prototype.slice.call(box.querySelectorAll('.row')); }
    function applyOrder(order) {
      if (!order || !order.length) return;
      var map = {};
      rows().forEach(function (r) { if (r.id) map[r.id] = r; });
      order.forEach(function (id) { if (map[id]) { box.appendChild(map[id]); delete map[id]; } });
    }
    function saveOrder() {
      var ids = rows().map(function (r) { return r.id; }).filter(Boolean);
      write(KEY, ids);
    }
    applyOrder(read(KEY, []));

    var drag = null, lastEnd = 0;
    var LONG_PRESS = 320;

    function begin(row, y) {
      row.style.transform = 'none';
      var baseTop = row.getBoundingClientRect().top;
      drag = { el: row, baseTop: baseTop, offY: Math.max(0, Math.min(row.offsetHeight, y - baseTop)), active: true };
      row.classList.add('hub-drag');
      box.classList.add('hub-dragging');
      document.body.classList.add('hub-drag-on');
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { }
    }
    function moveTo(y, x) {
      if (!drag || !drag.active) return;
      var el = drag.el;
      el.style.transform = 'translateY(' + Math.round(y - drag.offY - drag.baseTop) + 'px)';
      var over = document.elementFromPoint(x, y);
      var row = over && over.closest ? over.closest('.hub-rows > .row') : null;
      if (row && row !== el && row.parentNode === box) {
        var r = row.getBoundingClientRect();
        var before = y < r.top + r.height / 2;
        el.style.transform = 'none';
        box.insertBefore(el, before ? row : row.nextSibling);
        drag.baseTop = el.getBoundingClientRect().top;
        el.style.transform = 'translateY(' + Math.round(y - drag.offY - drag.baseTop) + 'px)';
      }
    }
    function endDrag() {
      if (!drag) return;
      var el = drag.el, wasActive = drag.active;
      clearTimeout(drag.timer);
      drag = null;
      if (!wasActive) return;
      lastEnd = Date.now();
      el.style.transform = '';
      el.classList.remove('hub-drag');
      box.classList.remove('hub-dragging');
      document.body.classList.remove('hub-drag-on');
      saveOrder();
    }

    function down(row, y) {
      var d = { el: row, y0: y, moved: false, active: false, timer: null };
      drag = d;
      d.timer = setTimeout(function () {
        if (drag === d && !d.moved) { drag = null; begin(row, y); }
      }, LONG_PRESS);
    }

    /* لمس */
    box.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      var row = e.target && e.target.closest ? e.target.closest('.row') : null;
      if (!row || !box.contains(row)) return;
      down(row, e.touches[0].clientY);
    }, { passive: true });
    box.addEventListener('touchmove', function (e) {
      if (!drag) return;
      var y = e.touches[0].clientY;
      if (!drag.active) {
        if (Math.abs(y - drag.y0) > 10) { clearTimeout(drag.timer); drag = null; }
        return;
      }
      e.preventDefault();
      moveTo(y, e.touches[0].clientX);
    }, { passive: false });
    box.addEventListener('touchend', endDrag);
    box.addEventListener('touchcancel', endDrag);
    /* ماوس (للتجربة على الكمبيوتر) */
    box.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      var row = e.target && e.target.closest ? e.target.closest('.row') : null;
      if (!row || !box.contains(row)) return;
      down(row, e.clientY);
    });
    document.addEventListener('mousemove', function (e) {
      if (!drag) return;
      if (!drag.active) {
        if (Math.abs(e.clientY - drag.y0) > 10) { clearTimeout(drag.timer); drag = null; }
        return;
      }
      e.preventDefault();
      moveTo(e.clientY, e.clientX);
    });
    document.addEventListener('mouseup', endDrag);
    /* بعد السحب ممنوع الكارت يتفتح */
    box.addEventListener('click', function (e) {
      if (Date.now() - lastEnd < 400) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  }

  /* v528: قسم التقويم — صفحة مستقلة فيها كارت التاريخ والرزنامة بالتقويمين والمناسبات وتصحيح الهجري */
  function openCalendar() {
    state.dhCalOpen = true;
    /* v534: كل مرة يفتح قسم التقويم يرجع لشهر النهارده — مش يفضل على آخر شهر اتصفحه */
    state.dhCalMonth = 0;
    state.calSel = null;
    state.calForm = false;
    setView('calendar');
    var tp = $('#cal-type');
    if (tp && !tp.firstChild) { tp.innerHTML = dateFontHtml() + dateSizeHtml(); bindDateTypography(tp); }
    var hs = $('#cal-hshift');
    if (hs && !hs.firstChild) { hs.innerHTML = hijriShiftHtml('blk-hshift-cal'); bindHshiftButtons(hs); }
    renderDateHosts();
    window.scrollTo(0, 0);
  }

  function renderClock() {
    var n = localNow();
    var h = n.getUTCHours(), m = n.getUTCMinutes(), s = n.getUTCSeconds();
    var t12 = h % 12 === 0 ? 12 : h % 12;
    var ampm = h < 12 ? 'ص' : 'م';
    $('#clock-time').textContent = t12 + ':' + PrayerTimes.pad(m) + ' ' + ampm;
    var w = dateWords(n);
    $('#clock-date').textContent = w.greg;
    $('#clock-hijri').textContent = w.hijri;
    var dl = $('#prayer-date');
    if (dl) dl.textContent = w.greg + (w.hijri ? ' · ' + w.hijri : '');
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


  /* ---------- khatma ---------- */
  function todayKey() {
    var n = localNow();
    return n.getUTCFullYear() + '-' + PrayerTimes.pad(n.getUTCMonth() + 1) + '-' + PrayerTimes.pad(n.getUTCDate());
  }
  function dayIndex(start) {
    var a = Date.parse(start + 'T00:00:00Z'), b = Date.parse(todayKey() + 'T00:00:00Z');
    return Math.max(0, Math.round((b - a) / 86400000));
  }
  function distribute(from, to, days) {
    var out = [], span = to - from + 1;
    for (var i = 0; i < days; i++) {
      var s = from + Math.floor(i * span / days);
      var e = from + Math.floor((i + 1) * span / days) - 1;
      if (e < s) e = s;
      out.push([s, e]);
    }
    return out;
  }
  function planState() {
    var p = state.khatma;
    if (!p) return null;
    var total = state.index.pageCount || 604;
    var d = dayIndex(p.start);
    var daysLeft = Math.max(1, p.days - d);
    var remaining = Math.max(0, total - p.readPages);
    var todayPages = Math.min(remaining, Math.ceil(remaining / daysLeft));
    return {
      dayIdx: d, daysLeft: daysLeft, remaining: remaining, total: total,
      startPage: Math.min(total, p.readPages + 1),
      endPage: Math.min(total, p.readPages + Math.max(1, todayPages))
    };
  }
  function pageRef(page) {
    var pg = (state.index.pages || [])[page - 1];
    if (!pg) return null;
    var s = state.index.surahs.filter(function (x) { return x.n === pg.s; })[0];
    return { s: pg.s, a: pg.a, name: s ? s.name : '' };
  }

  function openKhatma() {
    setView('khatma');
    renderKhatma();
    if (!state.azkar) {
      dfetch('data/azkar.json').then(function (r) { return r.json(); }).then(function (d) {
        state.azkar = d;
        renderAzkarCats();
      }).catch(function () { });
    }
    if (!state.hadith) {
      dfetch('data/hadith.json').then(function (r) { return r.json(); }).then(function (d) {
        state.hadith = d;
      }).catch(function () { });
    }
    if (!state.duas) {
      dfetch('data/duas.json').then(function (r) { return r.json(); }).then(function (d) {
        state.duas = d;
        $('#duas-sub').textContent = d.items.length + ' دعاءً واردًا في القرآن — من موضوع «الأدعية الواردة في القرآن الكريم»';
      }).catch(function () { });
    }
  }

  function renderKhatma() {
    var box = $('#khatma-today');
    var p = state.khatma;
    if (!p) {
      box.innerHTML = '<div class="khatma-card"><h3>ابدأ ختمة</h3>' +
        '<div class="khatma-line">اختار عدد الأيام اللي تحبها — والمصحف (604 صفحات) بيتقسّم عليها.</div>' +
        '<input id="plan-name" type="text" class="k-input" placeholder="اسم الختمة (اختياري)" autocomplete="off" style="width:100%;margin-bottom:8px">' +
        '<div class="plan-controls">' +
        '<input type="number" id="plan-days" min="1" max="365" value="30" inputmode="numeric">' +
        '<span class="plan-unit">يوم</span></div>' +
        '<input type="range" id="plan-range" min="1" max="365" value="30" class="plan-range">' +
        '<div class="khatma-line" id="plan-preview"></div>' +
        '<div class="chips" id="plan-chips"></div>' +
        '<button class="btn-primary" id="plan-start" style="margin-top:10px">ابدأ الختمة</button></div>';
      var num = $('#plan-days'), rng = $('#plan-range');
      function syncPreview() {
        var d = Math.max(1, Math.min(365, +num.value || 1));
        $('#plan-preview').textContent = 'يعني حوالي ' + ar(Math.ceil(604 / d)) + ' صفحة في اليوم';
      }
      var PRESETS = [5, 7, 15, 30, 60, 90];
      function paintChips(d) {
        var box = $('#plan-chips');
        if (!box) return;
        var list = PRESETS.slice();
        if (list.indexOf(d) < 0) list.push(d);        /* أي عدد يكتبه يظهر كشريحة زي الباقي */
        list.sort(function (x, y) { return x - y; });
        box.innerHTML = list.map(function (v) {
          return '<button class="chip' + (v === d ? ' active' : '') + '" data-days="' + v + '">' + ar(v) + '</button>';
        }).join('');
        $$('#plan-chips .chip').forEach(function (b) {
          b.addEventListener('click', function () { setDays(+b.dataset.days); });
        });
      }
      function setDays(d, from) {
        d = Math.max(1, Math.min(365, d));
        if (from !== 'num') num.value = d;
        if (from !== 'rng') rng.value = d;
        syncPreview();
        paintChips(d);
      }
      num.addEventListener('input', function () { setDays(+num.value || 1, 'num'); });
      rng.addEventListener('input', function () { setDays(+rng.value, 'rng'); });
      $('#plan-start').addEventListener('click', function () {
        var nm = ($('#plan-name') && $('#plan-name').value || '').trim();
        startPlan(Math.max(1, Math.min(365, +num.value || 1)), nm);
      });
      syncPreview();
      paintChips(+num.value || 30);
      $('#khatma-days').innerHTML = '';
      return;
    }
    var st = planState();
    var pct = Math.round((p.readPages / st.total) * 100);
    var ref = pageRef(st.startPage);
    var expected = Math.floor(st.total * st.dayIdx / p.days);
    var behind = expected - p.readPages;
    var html = '<div class="khatma-card"><h3>ورد اليوم · ' + esc(p.name || 'ختمتي') + '</h3>';
    html += '<div class="khatma-line">اليوم <b>' + ar(st.dayIdx + 1) + '</b> من <b>' + ar(p.days) + '</b> · ' +
      'صفحة <b>' + ar(st.startPage) + '</b> إلى <b>' + ar(st.endPage) + '</b>' +
      (ref ? ' · يبدأ من سورة <b>' + esc(ref.name) + '</b> آية ' + ar(ref.a) : '') + '</div>';
    html += '<div class="progress"><i style="width:' + pct + '%"></i></div>';
    html += '<div class="khatma-line">خلصت <b>' + ar(p.readPages) + '</b> صفحة · باقي <b>' + ar(st.remaining) + '</b> صفحة · ' +
      (st.remaining === 0 ? 'تمّت الختمة 🎉' : ar(st.daysLeft) + ' يوم') + '</div>';
    if (behind > 0 && st.remaining > 0) {
      html += '<div class="khatma-line" style="color:var(--gold)">متأخر بحوالي ' + ar(behind) + ' صفحة — الورد اتظبط تلقائيًا على الأيام الباقية.</div>';
    }
    html += '<div style="display:flex;gap:8px;margin-top:12px">' +
      '<button class="btn-primary" id="btn-open-portion" style="margin:0">افتح ورد اليوم</button>' +
      '<button class="btn-line" id="btn-mark-day" style="margin:0">علّم اليوم ✓</button></div>';
    html += '<div class="plan-controls" style="margin-top:10px">' +
      '<span class="plan-unit">عدد الأيام</span>' +
      '<input type="number" id="plan-days-edit" min="1" max="365" value="' + p.days + '" inputmode="numeric">' +
      '</div>';
    html += '<div class="plan-controls" style="margin-top:10px">' +
      '<span class="plan-unit">اسم الختمة</span>' +
      '<input type="text" id="plan-name-edit" class="k-input" value="' + esc(p.name || 'ختمتي') + '" style="flex:1">' +
      '</div>';
    html += '<button class="btn-line" id="btn-reset-plan">حذف الختمة</button>';
    html += '</div>';
    box.innerHTML = html;

    $('#btn-open-portion').addEventListener('click', function () {
      if (ref) openSurah(ref.s, ref.a);
    });
    $('#btn-mark-day').addEventListener('click', function () {
      p.readPages = Math.min(st.total, st.startPage - 1 + (st.endPage - st.startPage + 1));
      write('khatma', p);
      renderKhatma();
    });
    $('#plan-days-edit').addEventListener('change', function (e) {
      var d = Math.max(1, Math.min(365, +e.target.value || 1));
      p.days = d;
      write('khatma', p);
      renderKhatma();
    });
    var ne = $('#plan-name-edit');
    if (ne) ne.addEventListener('change', function (e) {
      p.name = (e.target.value || '').trim() || 'ختمتي';
      write('khatma', p);
      renderKhatma();
    });
    $('#btn-reset-plan').addEventListener('click', function () {
      if (!confirm('تحذف الختمة وتقدمها؟ مش هينفع ترجع.')) return;
      state.khatma = null; write('khatma', null); renderKhatma();
    });

    // day list: past + today + projected
    var list = '';
    var total = st.total;
    for (var i = 0; i < p.days; i++) {
      var cls = i === st.dayIdx ? ' today' : '';
      var range = '';
      if (i === st.dayIdx) range = 'صفحة ' + ar(st.startPage) + '–' + ar(st.endPage);
      else if (i > st.dayIdx) {
        var left = p.days - i;
        var rem = total - st.endPage;
        var pr = distribute(st.endPage + 1, total, left);
        range = pr[0] ? 'صفحة ' + ar(pr[0][0]) + '–' + ar(pr[0][1]) : '';
      } else {
        range = i === 0 ? 'من البداية' : 'فات';
      }
      list += '<div class="day-row' + cls + '"><span>يوم ' + ar(i + 1) + '</span>' +
        '<span class="day-range">' + range + '</span>' +
        (i === st.dayIdx ? '<button class="day-go" data-open="' + st.startPage + '">افتح</button>' : '') +
        '</div>';
    }
    $('#khatma-days').innerHTML = list;
    $$('#khatma-days .day-go').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = pageRef(+b.dataset.open);
        if (r) openSurah(r.s, r.a);
      });
    });
  }

  function startPlan(days, name) {
    state.khatma = { start: todayKey(), days: days, readPages: 0, name: (name || 'ختمتي') };
    write('khatma', state.khatma);
    renderKhatma();
  }




  /* ---------- audio ---------- */
  var audioEl = null, playing = null;
  function reciterObj() {
    return RECITERS.filter(function (r) { return r.id === state.settings.reciter; })[0] || RECITERS[0];
  }
  function ayahUrl(surahN, ayahN) {
    var r = reciterObj();
    var pad = function (n) { return ('00' + n).slice(-3); };
    return 'https://everyayah.com/data/' + r.dir + '/' + pad(surahN) + pad(ayahN) + '.mp3';
  }
  function stopAudio() {
    if (audioEl) { audioEl.pause(); audioEl.currentTime = 0; }
    playing = null;
    $('#player').hidden = true;
    $$('#mushaf .ayah.playing').forEach(function (a) { a.classList.remove('playing'); });
  }
  function playAyah(surahN, ayahN) {
    if (playing && playing.s === surahN && playing.a === ayahN) { stopAudio(); return; }
    stopAudio();
    if (!audioEl) { audioEl = new Audio(); audioEl.preload = 'none'; }
    audioEl.src = ayahUrl(surahN, ayahN);
    audioEl.onended = function () {
      if (state.settings.cont !== false && playing) {
        var sN = playing.s, aN = playing.a;
        var ayahs = state.surah ? state.surah.ayahs : [];
        var idx = -1;
        for (var i = 0; i < ayahs.length; i++) { if (ayahs[i].n === aN) { idx = i; break; } }
        if (idx >= 0 && idx + 1 < ayahs.length) { playAyah(sN, ayahs[idx + 1].n); return; }
      }
      stopAudio();
    };
    audioEl.onerror = function () {
      $('#player-label').textContent = 'مش قادر أحمّل التلاوة — اتأكد من الإنترنت';
    };
    var pr = audioEl.play();
    if (pr && pr.catch) pr.catch(function () { });
    playing = { s: surahN, a: ayahN };
    var r = reciterObj();
    $('#player-label').textContent = 'تلاوة ' + r.name + ' — سورة ' + (state.surah ? state.surah.name : '') + ' آية ' + ar(ayahN);
    $('#player').hidden = false;
    var ay = document.getElementById('a' + ayahN);
    if (ay) {
      ay.classList.add('playing');
      var r = ay.getBoundingClientRect();
      var top = $('#topbar').getBoundingClientRect().bottom;
      if (r.top < top || r.bottom > window.innerHeight - 90) ay.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  /* ---------- search ---------- */
  function normAr(s) {
    s = s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08F0-\u08FF\u200c-\u200f]/g, '');
    s = s.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
         .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '');
    return s.replace(/\s+/g, ' ').trim();
  }
  function snippet(text, q) {
    var n = normAr(text), i = n.indexOf(q);
    if (i < 0) return esc(text.slice(0, 140));
    var start = Math.max(0, i - 40);
    var raw = text;
    // map normalized position approximately by searching in the raw text words
    var words = raw.split(' ');
    var out = [], acc = '';
    for (var w = 0; w < words.length; w++) {
      acc += (w ? ' ' : '') + normAr(words[w]);
      if (acc.length >= i + q.length) {
        var from = Math.max(0, w - 6), to = Math.min(words.length, w + 7);
        return (from > 0 ? '… ' : '') + esc(words.slice(from, to).join(' ')) + (to < words.length ? ' …' : '');
      }
    }
    return esc(raw.slice(0, 140));
  }
  function loadAyahIndex() {
    if (state.ayahIndex) return Promise.resolve(state.ayahIndex);
    return dfetch('data/search-ayah.json').then(function (r) { return r.json(); }).then(function (d) {
      state.ayahIndex = d.ayahs.map(function (x) { return { s: x[0], a: x[1], t: x[2], n: normAr(x[2]) }; });
      return state.ayahIndex;
    });
  }
  function ayahSearch(raw, surahHits) {
    var box = $('#ayah-results');
    var q = normAr(raw);
    if (q.length < 3) { box.hidden = true; box.innerHTML = ''; return; }
    loadAyahIndex().then(function (idx) {
      var hits = [], i;
      for (i = 0; i < idx.length && hits.length < 40; i++) {
        if (idx[i].n.indexOf(q) >= 0) hits.push(idx[i]);
      }
      box.innerHTML = '';
      if (!hits.length) {
        /* لو فيه سورة مطابقة فوق، مفيش داعي نقول «مفيش نتيجة» */
        if (surahHits > 0) { box.hidden = true; return; }
        box.hidden = false;
        box.innerHTML = '<div class="row" style="justify-content:center;color:var(--muted)">مفيش نتيجة</div>';
        return;
      }
      var cap = document.createElement('div');
      cap.className = 'idx-cap';
      cap.textContent = 'آيات فيها «' + raw.trim() + '»';
      box.appendChild(cap);
      var surahs = {};
      state.index.surahs.forEach(function (s) { surahs[s.n] = s.name; });
      hits.forEach(function (h) {
        var b = document.createElement('button');
        b.className = 'row';
        b.innerHTML = '<span class="num">' + ar(h.s) + ':' + ar(h.a) + '</span>' +
          '<span class="name" style="font-weight:400">' + snippet(h.t, q) + '</span>' +
          '<span class="meta">' + esc(surahs[h.s] || '') + '</span>';
        b.addEventListener('click', function () {
          box.hidden = true; box.innerHTML = '';
          $('#idx-search').value = '';
          openSurah(h.s, h.a);
        });
        box.appendChild(b);
      });
      box.hidden = false;
    }).catch(function () { });
  }
  function openGeneralSearch() {
    var html = '<h3>بحث في التفسير والأحاديث</h3>' +
      '<input id="gs-input" type="search" placeholder="اكتب كلمة أو عبارة" style="width:100%;padding:11px 14px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-family:inherit;font-size:15px">' +
      '<div id="gs-results" style="margin-top:12px"></div>' +
      '<div class="dua-src">البحث بيتجاهل التشكيل واختلاف الألف والهمزة والتاء المربوطة.</div>';
    openSheet(html);
    var input = $('#gs-input');
    var timer = null;
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { runGeneralSearch(normAr(input.value)); }, 250);
    });
    input.focus();
  }
  function runGeneralSearch(q) {
    var box = $('#gs-results');
    if (q.length < 2) { box.innerHTML = ''; return; }
    var ready = state.moreIndex ? Promise.resolve(state.moreIndex) : dfetch('data/search-more.json')
      .then(function (r) { return r.json(); }).then(function (d) {
        state.moreIndex = {
          tafsir: d.tafsir.map(function (x) { return { s: x[0], a: x[1], t: x[2], n: normAr(x[2]) }; }),
          hadith: d.hadith.map(function (x) { return { b: x[0], num: x[1], t: x[2], n: normAr(x[2]) }; })
        };
        return state.moreIndex;
      });
    box.innerHTML = '<div class="about">جارٍ البحث…</div>';
    ready.then(function (idx) {
      var out = [], i;
      for (i = 0; i < idx.tafsir.length && out.length < 30; i++) {
        if (idx.tafsir[i].n.indexOf(q) >= 0) out.push({ kind: 'tafsir', it: idx.tafsir[i] });
      }
      for (i = 0; i < idx.hadith.length && out.length < 45; i++) {
        if (idx.hadith[i].n.indexOf(q) >= 0) out.push({ kind: 'hadith', it: idx.hadith[i] });
      }
      if (!out.length) { box.innerHTML = '<div class="about">مفيش نتيجة.</div>'; return; }
      var surahs = {};
      state.index.surahs.forEach(function (s) { surahs[s.n] = s.name; });
      var html = '';
      out.forEach(function (o) {
        if (o.kind === 'tafsir') {
          html += '<div class="dua-item"><div class="ztext" style="font-size:14.5px">' + snippet(o.it.t, q) + '</div>' +
            '<div class="dref"><span>تفسير · ' + esc(surahs[o.it.s] || '') + ' · آية ' + ar(o.it.a) + '</span>' +
            '<button class="dgo" data-s="' + o.it.s + '" data-a="' + o.it.a + '">افتح الآية</button></div></div>';
        } else {
          html += '<div class="dua-item"><div class="ztext" style="font-size:14.5px">' + snippet(o.it.t, q) + '</div>' +
            '<div class="dref"><span>حديث · ' + esc(o.it.b) + ' · رقم ' + ar(o.it.num) + '</span></div></div>';
        }
      });
      box.innerHTML = html;
      $$('#gs-results .dgo').forEach(function (b) {
        b.addEventListener('click', function () {
          closeSheet();
          setTimeout(function () { openSurah(+b.dataset.s, +b.dataset.a); }, 180);
        });
      });
    }).catch(function () { box.innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>'; });
  }




  /* ---------- رسائل الأدعية اليومية ---------- */
  var DAYMS = 86400000;
  function dailyCfg() {
    var c = read('dailyCfg', { d: 1, on: ['quran', 'nabawi', 'adhkar'] });
    if (!c || !c.d) c = { d: 1, on: ['quran', 'nabawi', 'adhkar'] };
    if (!c.on || !c.on.length) c.on = ['quran', 'nabawi', 'adhkar'];
    return c;
  }
  /* ================= v499: جدولة بطاقات الآية ================= */
  var AYCARD_DEF = {
    on: false, mode: 'daily', time: '07:30', hours: 6,
    scope: 'all', s1: 1, a1: 1, s2: 2, a2: 5,
    ptr: { s: 1, a: 1 }, last: 0
  };
  function aycardCfg() {
    var o = read('ayahCard', null);
    if (!o || typeof o !== 'object') o = {};
    for (var k in AYCARD_DEF) if (!(k in o)) o[k] = AYCARD_DEF[k];
    if (!o.ptr || typeof o.ptr !== 'object') o.ptr = { s: 1, a: 1 };
    return o;
  }
  function aycardSave(o) { write('ayahCard', o); }

  function aycardNextDate(cfg, from) {
    var now = from || new Date();
    if (cfg.mode === 'hours') {
      var h = Math.max(1, +cfg.hours || 6);
      return new Date(now.getTime() + h * 3600 * 1000);
    }
    var p = String(cfg.time || '07:30').split(':');
    var t = new Date(now.getTime());
    t.setHours(+p[0] || 7, +p[1] || 30, 0, 0);
    if (t.getTime() <= now.getTime()) t = new Date(t.getTime() + 86400000);
    return t;
  }

  /* الآية الجاية في النطاق المختار */
  function aycardStep(cfg) {
    var ptr = cfg.ptr || { s: 1, a: 1 };
    var s = +ptr.s || 1, a = +ptr.a || 1;
    if (cfg.scope === 'surah') {
      var only = Math.min(114, Math.max(1, +cfg.s1 || 1));
      if (s !== only) { s = only; a = 1; }
      return { s: s, a: a };
    }
    if (cfg.scope === 'range') {
      var s1 = Math.min(114, Math.max(1, +cfg.s1 || 1)), a1 = Math.max(1, +cfg.a1 || 1);
      var s2 = Math.min(114, Math.max(1, +cfg.s2 || 1)), a2 = Math.max(1, +cfg.a2 || 1);
      if (s < s1 || (s === s1 && a < a1) || s > s2) { s = s1; a = a1; }
      return { s: s, a: a };
    }
    return { s: s, a: a };
  }

  function aycardAdvance(cfg, s, a, total) {
    var next;
    if (cfg.scope === 'surah') {
      var only = Math.min(114, Math.max(1, +cfg.s1 || 1));
      next = (a >= total) ? { s: only, a: 1 } : { s: only, a: a + 1 };
    } else if (cfg.scope === 'range') {
      var s1 = Math.min(114, Math.max(1, +cfg.s1 || 1)), a1 = Math.max(1, +cfg.a1 || 1);
      var s2 = Math.min(114, Math.max(1, +cfg.s2 || 1)), a2 = Math.max(1, +cfg.a2 || 1);
      if (s === s2 && a >= Math.min(a2, total)) next = { s: s1, a: a1 };
      else if (a >= total) next = { s: Math.min(s2, s + 1), a: 1 };
      else next = { s: s, a: a + 1 };
    } else {
      if (a >= total) next = (s >= 114) ? { s: 1, a: 1 } : { s: s + 1, a: 1 };
      else next = { s: s, a: a + 1 };
    }
    cfg.ptr = next;
    aycardSave(cfg);
    return next;
  }

  function aycardRenderNextLabel() {
    var el = $('#aycard-next');
    if (!el) return;
    var cfg = aycardCfg();
    if (!cfg.on) { el.textContent = 'الجدولة مقفولة.'; return; }
    var when = aycardNextDate(cfg, new Date(cfg.last && cfg.last > Date.now() ? new Date(cfg.last) : new Date()));
    var p = cfg.ptr || { s: 1, a: 1 };
    var nm = '';
    try { nm = (state.index && state.index.surahs) ? (state.index.surahs.filter(function (x) { return x.n === p.s; })[0] || {}).name : ''; } catch (e) { }
    var hh = when.getHours(), mm = when.getMinutes();
    var h12 = hh % 12 === 0 ? 12 : hh % 12;
    var whenTxt = h12 + ':' + (mm < 10 ? '0' + mm : mm) + ' ' + (hh < 12 ? 'ص' : 'م');
    el.textContent = 'البطاقة الجاية: ' + (nm ? 'سورة ' + nm + ' — الآية ' + ar(p.a) : p.s + ':' + p.a) + ' — ' + whenTxt;
  }

  function aycardNotify(s, a, t, name) {
    var title = 'بطاقة آية جاهزة';
    var body = 'سورة ' + name + ' — الآية ' + ar(a);
    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification(title, { body: body, icon: 'icons/icon-192.png', tag: 'aycard' }); } catch (e) { }
    }
    var bar = document.createElement('div');
    bar.className = 'rem-toast';
    bar.innerHTML = '<b>' + esc(title) + '</b><span>' + esc(body) + '</span><button type="button">افتح البطاقة</button>';
    document.body.appendChild(bar);
    bar.querySelector('button').addEventListener('click', function () {
      if (bar.parentNode) bar.remove();
      openAyahArt(s, a, t, name);
    });
    setTimeout(function () { if (bar.parentNode) bar.remove(); }, 40000);
  }

  var aycardTimer = null;
  function aycardSchedule() {
    if (aycardTimer) { clearTimeout(aycardTimer); aycardTimer = null; }
    var cfg = aycardCfg();
    if (!cfg.on) return;
    var when = aycardNextDate(cfg, new Date());
    var delay = Math.max(2000, Math.min(when.getTime() - Date.now(), 2147483000));
    aycardTimer = setTimeout(function () { aycardFire(); }, delay);
  }

  function aycardFire() {
    var cfg = aycardCfg();
    if (!cfg.on) return;
    var pick = aycardStep(cfg);
    surahData(pick.s).then(function (d) {
      var list = d.ayahs || [];
      var a = list.filter(function (x) { return x.n === pick.a; })[0] || list[0];
      if (!a) return;
      var name = d.name || '';
      var t = a.t || '';
      cfg.last = Date.now();
      aycardAdvance(cfg, pick.s, a.n, list.length);
      aycardRenderNextLabel();
      aycardNotify(pick.s, a.n, t, name);
      /* جهّز البطاقة بنفس إعدادات التصميم الحالية */
      AYART.sn = pick.s; AYART.an = a.n; AYART.t = t; AYART.name = name;
      aycardSchedule();
    }).catch(function () { aycardSchedule(); });
  }

  function aycardSync() {
    var cfg = aycardCfg();
    var on = $('#aycard-on'); if (on) on.checked = !!cfg.on;
    $$('#aycard-mode [data-cmode]').forEach(function (b) { b.classList.toggle('active', b.dataset.cmode === cfg.mode); });
    var dbox = $('#aycard-daily'), hbox = $('#aycard-hours');
    if (dbox) dbox.hidden = cfg.mode !== 'daily';
    if (hbox) hbox.hidden = cfg.mode !== 'hours';
    var tm = $('#aycard-time'); if (tm) tm.value = cfg.time || '07:30';
    $$('#aycard-hours-tabs [data-chours]').forEach(function (b) { b.classList.toggle('active', +b.dataset.chours === +cfg.hours); });
    $$('#aycard-scope [data-cscope]').forEach(function (b) { b.classList.toggle('active', b.dataset.cscope === cfg.scope); });
    var sb = $('#aycard-surah'), rb = $('#aycard-range');
    if (sb) sb.hidden = cfg.scope !== 'surah';
    if (rb) rb.hidden = cfg.scope !== 'range';
    var i1 = $('#aycard-s1'); if (i1) i1.value = cfg.s1;
    var i1b = $('#aycard-s1b'); if (i1b) i1b.value = cfg.s1;
    var i2 = $('#aycard-s2'); if (i2) i2.value = cfg.s2;
    var i3 = $('#aycard-a1'); if (i3) i3.value = cfg.a1;
    var i4 = $('#aycard-a2'); if (i4) i4.value = cfg.a2;
    aycardRenderNextLabel();
  }

  /* ================= v498: تصميم الآية ================= */
  var AYART = { bg: 'stars', color: 'gold', size: 44, pos: 'center', img: null, sn: 1, an: 1, t: '', name: '' };
  var AYART_COLORS = { gold: '#e9c86a', cream: '#f7e8c4', white: '#ffffff', ink: '#12233a' };
  var AYART_W = 1080, AYART_H = 1350;

  function ayartCanvas() { return $('#ayart-canvas'); }

  function ayartStars(ctx, W, H, n, color) {
    var seed = 7;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    for (var i = 0; i < n; i++) {
      var x = rnd() * W, y = rnd() * H * 0.9, r = 1 + rnd() * 2.6;
      ctx.globalAlpha = 0.25 + rnd() * 0.6;
      ctx.fillStyle = color || '#f2dda6';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function ayartPattern(ctx, W, H, stroke, alpha) {
    var s = 120;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.1;
    for (var y = -s; y < H + s; y += s) {
      for (var x = -s; x < W + s; x += s) {
        ctx.save();
        ctx.translate(x, y);
        ctx.beginPath();
        for (var k = 0; k < 8; k++) {
          var a = (Math.PI / 4) * k;
          var px = Math.cos(a) * s * 0.34, py = Math.sin(a) * s * 0.34;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, s * 0.13, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function ayartBackground(ctx, W, H) {
    var g;
    if (AYART.bg === 'img' && AYART.img) {
      var im = AYART.img;
      var sc = Math.max(W / im.width, H / im.height);
      var dw = im.width * sc, dh = im.height * sc;
      ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
      g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(0,0,0,.30)');
      g.addColorStop(0.45, 'rgba(0,0,0,.22)');
      g.addColorStop(1, 'rgba(0,0,0,.55)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      return;
    }
    if (AYART.bg === 'sunset') {
      g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#2b1a4a'); g.addColorStop(0.42, '#8e3b5e');
      g.addColorStop(0.68, '#d96b4a'); g.addColorStop(1, '#f2b271');
    } else if (AYART.bg === 'sea') {
      g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#04293a'); g.addColorStop(0.55, '#0f6f8f'); g.addColorStop(1, '#7fd6d1');
    } else if (AYART.bg === 'nature') {
      g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0d2116'); g.addColorStop(0.55, '#24502f'); g.addColorStop(1, '#5d8b46');
    } else if (AYART.bg === 'dark1') {
      g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1c1c1f'); g.addColorStop(0.55, '#101012'); g.addColorStop(1, '#060607');
    } else if (AYART.bg === 'dark2') {
      g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#241a33'); g.addColorStop(0.5, '#140f22'); g.addColorStop(1, '#08060f');
    } else {
      g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1d2746'); g.addColorStop(0.5, '#111a33'); g.addColorStop(1, '#070c1c');
    }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (AYART.bg === 'stars' || AYART.bg === 'dark2') {
      ayartStars(ctx, W, H, 150);
      ayartPattern(ctx, W, H, '#d4af37', 0.10);
    } else if (AYART.bg === 'dark1') {
      ayartPattern(ctx, W, H, '#d4af37', 0.10);
    } else if (AYART.bg === 'sea') {
      ayartStars(ctx, W, H, 40, '#ffffff');
    } else {
      ayartPattern(ctx, W, H, '#ffffff', 0.06);
    }
  }

  function ayartDraw() {
    var cv = ayartCanvas();
    if (!cv || !AYART.t) return;
    var W = cv.width, H = cv.height, ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    ayartBackground(ctx, W, H);
    /* إطار ذهبي رفيع */
    ctx.strokeStyle = 'rgba(212,175,55,.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(34, 34, W - 68, H - 68);
    ctx.strokeStyle = 'rgba(212,175,55,.28)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    var col = AYART_COLORS[AYART.color] || AYART_COLORS.gold;
    var fs = AYART.size * 2;
    ctx.font = fs + 'px QuranHafs, "AmiriQuran", serif';
    ctx.fillStyle = col;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    try { ctx.direction = 'rtl'; } catch (e) { }
    var maxW = W - 190;
    var words = String(AYART.t).split(' ');
    var lines = [], lh = fs * 1.95, blockH = 0, guard = 0;
    function wrapAt(size) {
      ctx.font = size + 'px QuranHafs, "AmiriQuran", serif';
      var out = [], cur = '';
      words.forEach(function (w) {
        var t2 = cur ? cur + ' ' + w : w;
        if (ctx.measureText(t2).width > maxW && cur) { out.push(cur); cur = w; }
        else cur = t2;
      });
      if (cur) out.push(cur);
      return out;
    }
    /* النص لازم يدخل في الإطار مهما كان طوله: نصغّر لحد ما يظبط */
    var avail = H - 430;
    while (guard++ < 24) {
      lines = wrapAt(fs);
      lh = fs * 1.95;
      blockH = lines.length * lh;
      if (blockH <= avail || fs <= 34) break;
      fs = Math.max(34, Math.round(fs * 0.9));
    }
    var y0;
    if (AYART.pos === 'top') y0 = 200;
    else if (AYART.pos === 'bottom') y0 = H - 270 - blockH;
    else y0 = (H - blockH) / 2 - 30;
    if (y0 < 190) y0 = 190;

    /* خلفية خفيفة تحت النص لو الصورة مزدحمة */
    if (AYART.bg === 'img') {
      ctx.save();
      ctx.fillStyle = 'rgba(8,12,24,.28)';
      var pad = 44;
      ctx.fillRect(70, y0 - fs * 1.2 - pad / 2, W - 140, blockH + fs * 1.6 + pad);
      ctx.restore();
    }
    ctx.save();
    ctx.shadowColor = (AYART.color === 'ink') ? 'rgba(255,255,255,.55)' : 'rgba(6,10,20,.65)';
    ctx.shadowBlur = 10;
    ctx.font = fs + 'px QuranHafs, "AmiriQuran", serif';
    ctx.fillStyle = col;
    lines.forEach(function (l, i) { ctx.fillText(l, W / 2, y0 + i * lh + fs); });
    ctx.restore();

    /* اسم السورة ورقم الآية — دايمًا، بظل غامق يضمن التباين على أي خلفية */
    ctx.save();
    ctx.shadowColor = 'rgba(6,10,20,.92)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 2;
    ctx.font = '42px NotoNaskh, "AmiriQuran", serif';
    ctx.fillStyle = '#f5dfa6';
    ctx.fillText('سورة ' + AYART.name + ' — الآية ' + ar(AYART.an), W / 2, H - 110);
    ctx.font = '34px NotoNaskh, serif';
    ctx.fillStyle = 'rgba(245,223,166,.9)';
    ctx.fillText('۞', W / 2, H - 162);
    ctx.restore();
  }

  function ayartRedraw() {
    try { ayartDraw(); } catch (e) { }
  }

  function openAyahArt(sn, an, t, name) {
    AYART.sn = sn; AYART.an = an; AYART.t = t || ''; AYART.name = name || '';
    if (!AYART.t) return;
    setView('ayahart');
    var cv = ayartCanvas();
    if (cv) { cv.width = AYART_W; cv.height = AYART_H; }
    var sync = function () {
      $$('#ayart-bgs [data-abg]').forEach(function (b) { b.classList.toggle('active', b.dataset.abg === AYART.bg); });
      $$('#ayart-colors [data-acol]').forEach(function (b) { b.classList.toggle('sel', b.dataset.acol === AYART.color); });
      $$('#ayart-pos [data-apos]').forEach(function (b) { b.classList.toggle('active', b.dataset.apos === AYART.pos); });
      var r = $('#ayart-size'); if (r) r.value = AYART.size;
      var v = $('#ayart-size-v'); if (v) v.textContent = ar(AYART.size);
    };
    sync();
    var draw = function () { ayartRedraw(); };
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('88px QuranHafs'),
        document.fonts.load('40px NotoNaskh')
      ]).then(draw).catch(draw);
    } else draw();
    setTimeout(draw, 400);
  }

  function ayartSave() {
    var cv = ayartCanvas();
    if (!cv) return;
    try {
      var url = cv.toDataURL('image/png');
      var a = document.createElement('a');
      a.href = url;
      a.download = 'ayah-' + AYART.sn + '-' + AYART.an + '.png';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
    } catch (e) { }
  }

  function ayartShare() {
    var cv = ayartCanvas();
    if (!cv) return;
    if (!(navigator.canShare && window.File)) { ayartSave(); return; }
    try {
      cv.toBlob(function (b) {
        if (!b) { ayartSave(); return; }
        var f = new File([b], 'ayah-' + AYART.sn + '-' + AYART.an + '.png', { type: 'image/png' });
        if (navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], title: 'آية' }).catch(function () { });
        } else ayartSave();
      }, 'image/png');
    } catch (e) { ayartSave(); }
  }

  /* ================= v497: رحلة رمضان ================= */
  var RMD = { tab: 'days', data: null };
  var RMD_IMSAK = 10 / 60; /* الإمساك قبل الفجر ١٠ دقائق */

  function rmdStartDate() {
    var year = 1448;
    var key = 'ramadanStart.' + year;
    var cached = read(key, 0);
    if (cached) { var c = new Date(cached); if (!isNaN(c.getTime())) return c; }
    var d = new Date(Date.UTC(2024, 0, 1));
    for (var i = 0; i < 3650; i++) {
      var p = dateParts(d);
      var dd = parseInt(toLatin(p.hijri.d), 10);
      var yy = parseInt(toLatin(p.hijri.y), 10);
      if (yy === year && dd === 1 && String(p.hijri.m).indexOf('رمضان') >= 0) {
        write(key, d.getTime());
        return d;
      }
      d = new Date(d.getTime() + 86400000);
    }
    return new Date(Date.UTC(2027, 1, 8));
  }

  function rmdDateAt(start, i) { return new Date(start.getTime() + i * 86400000); }

  function rmdDayTimes(dateObj) {
    var d = new Date(Date.UTC(dateObj.getUTCFullYear(), dateObj.getUTCMonth(), dateObj.getUTCDate()));
    var list = PrayerTimes.compute(d, {
      lat: state.loc.lat, lng: state.loc.lng, tz: offsetHours(), method: state.settings.method
    });
    var o = {};
    list.forEach(function (x) { o[x.key] = x.hours; });
    o.imsak = o.fajr - RMD_IMSAK;
    return o;
  }

  function rmdDateLine(dateObj) {
    var p = dateParts(dateObj);
    return p.weekday + ' ' + p.greg.d + ' ' + p.greg.m + ' ' + p.greg.y;
  }

  function rmdToday() {
    var n = localNow();
    return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()));
  }

  function rmdDiffDays(a, b) { return Math.round((b.getTime() - a.getTime()) / 86400000); }

  function rmdProgressAll() {
    var o = read('ramadanProgress', {});
    if (!o || typeof o !== 'object') o = {};
    if (!o.journey || typeof o.journey !== 'object') o.journey = {};
    if (!o.program || typeof o.program !== 'object') o.program = {};
    return o;
  }
  function rmdSaveProgress(o) { write('ramadanProgress', o); }
  function rmdTodayKey() {
    var t = rmdToday();
    return t.getUTCFullYear() + '-' + (t.getUTCMonth() + 1) + '-' + t.getUTCDate();
  }

  function rmdOpenSection(o) {
    if (!o) { setView('home'); return; }
    if (o.v === 'prayer') { openPrayer(); return; }
    if (o.v === 'khatma') { openKhatma(); return; }
    if (o.v === 'read') { openSurah(o.s || 1, o.a || 1); return; }
    if (o.v === 'azkar') { rmdOpenAzkar(o.cat); return; }
    setView('home');
  }

  function rmdOpenAzkar(catName) {
    openAzkar();
    var tries = 0;
    (function waitCat() {
      if (state.azkar && state.azkar.categories) {
        var idx = state.azkar.categories.findIndex(function (c) { return c.name === catName; });
        if (idx >= 0) openAzkarCat(idx);
        return;
      }
      if (tries++ > 25) return;
      setTimeout(waitCat, 100);
    })();
  }

  function rmdSrcHtml(src) {
    if (!src) return '';
    var head = src.kind === 'hadith'
      ? '<div class="rmd-src-h">' + esc(src.book) + (src.kitab ? ' — ' + esc(src.kitab) : '') + ' — حديث ' + ar(src.no) + '</div>'
      : '<div class="rmd-src-h">سورة ' + esc(src.surah) + ' — الآية ' + ar(src.a) + '</div>';
    var body = src.kind === 'hadith'
      ? '<div class="rmd-hadith">«' + esc(src.t) + '»</div>'
      : '<div class="rmd-ayah">' + esc(src.t) + '</div>';
    return '<div class="rmd-srcbox">' + body + head + '</div>';
  }

  function rmdOpenDay(d) {
    var start = rmdStartDate();
    var date = rmdDateAt(start, d.d - 1);
    var t = rmdDayTimes(date);
    var prog = rmdProgressAll();
    var done = !!prog.journey[d.d];
    var html = '<div class="rmd-sh-day">اليوم ' + ar(d.d) + ' من رمضان</div>' +
      '<h3 class="rmd-sh-title">' + esc(d.theme) + '</h3>' +
      '<div class="rmd-sh-date">' + esc(rmdDateLine(date)) + '</div>' +
      '<div class="rmd-sh-times">' +
      '<span><b>الإمساك</b> ' + PrayerTimes.fmt(t.imsak) + '</span>' +
      '<span><b>الإفطار</b> ' + PrayerTimes.fmt(t.maghrib) + '</span>' +
      '</div>' +
      '<div class="rmd-sh-line">' + esc(d.line) + '</div>' +
      rmdSrcHtml(d.src) +
      '<div class="rmd-task"><b>مهمة اليوم</b><span>' + esc(d.task) + '</span></div>' +
      '<div class="rmd-sh-btns">' +
      '<button class="ghost-btn" data-rmdopen="1" type="button">افتح القسم</button>' +
      (d.src && d.src.kind === 'ayah' ? '<button class="ghost-btn" data-rmdayah="1" type="button">افتح الآية في المصحف</button>' : '') +
      '<button class="ghost-btn rmd-done-btn' + (done ? ' on' : '') + '" data-rmddone="' + d.d + '" type="button">' + (done ? 'تم ✓' : 'علّم كمنجز') + '</button>' +
      '</div>';
    openSheet(html);
    var b = $('#sheet-body [data-rmdopen]');
    if (b) b.addEventListener('click', function () { closeSheet(); setTimeout(function () { rmdOpenSection(d.open); }, 180); });
    var ba = $('#sheet-body [data-rmdayah]');
    if (ba) ba.addEventListener('click', function () { closeSheet(); setTimeout(function () { openSurah(d.src.s, d.src.a); }, 180); });
    var bd = $('#sheet-body [data-rmddone]');
    if (bd) bd.addEventListener('click', function () {
      var pr = rmdProgressAll();
      if (pr.journey[d.d]) delete pr.journey[d.d]; else pr.journey[d.d] = 1;
      rmdSaveProgress(pr);
      bd.classList.toggle('on', !!pr.journey[d.d]);
      bd.textContent = pr.journey[d.d] ? 'تم ✓' : 'علّم كمنجز';
      renderRmdJourney();
      renderRmdHero();
    });
  }

  function renderRmdHero() {
    var box = $('#rmd-hero');
    if (!box) return;
    var start = rmdStartDate();
    var today = rmdToday();
    var diff = rmdDiffDays(today, start);
    var end = rmdDateAt(start, 30);
    var html = '';
    if (diff > 0) {
      html = '<div class="rmd-h-orn">۞</div>' +
        '<div class="rmd-h-num">' + ar(diff) + '</div>' +
        '<div class="rmd-h-lbl">' + (diff === 1 ? 'يوم على رمضان' : 'يومًا على رمضان') + ' ١٤٤٨</div>' +
        '<div class="rmd-h-date">١ رمضان ١٤٤٨ = ' + esc(rmdDateLine(start)) + '</div>';
    } else if (today.getTime() >= start.getTime() && today.getTime() < end.getTime()) {
      var idx = rmdDiffDays(start, today) + 1;
      var t = rmdDayTimes(today);
      var n = localNow();
      var nowH = n.getUTCHours() + n.getUTCMinutes() / 60;
      var left = t.maghrib - nowH;
      var cd;
      if (left > 0) {
        var hh = Math.floor(left), mm = Math.round((left - hh) * 60);
        if (mm === 60) { hh += 1; mm = 0; }
        cd = 'باقي على الإفطار ' + hh + ' ساعة' + (mm ? ' و' + mm + ' دقيقة' : '');
      } else {
        cd = 'الإفطار كان ' + PrayerTimes.fmt(t.maghrib);
      }
      html = '<div class="rmd-h-orn">۞</div>' +
        '<div class="rmd-h-num">' + ar(idx) + '</div>' +
        '<div class="rmd-h-lbl">من رمضان ١٤٤٨ — ' + esc(rmdDateLine(today)) + '</div>' +
        '<div class="rmd-h-date">الإمساك ' + PrayerTimes.fmt(t.imsak) + ' · الإفطار ' + PrayerTimes.fmt(t.maghrib) + '</div>' +
        '<div class="rmd-h-cd">' + esc(cd) + '</div>';
    } else {
      html = '<div class="rmd-h-orn">۞</div>' +
        '<div class="rmd-h-lbl">رمضان ١٤٤٨ كان من ' + esc(rmdDateLine(start)) + ' إلى ' + esc(rmdDateLine(rmdDateAt(start, 29))) + '</div>' +
        '<div class="rmd-h-date">تقبّل الله — ولسه في العمر فرصة</div>';
    }
    var prog = rmdProgressAll();
    var jd = Object.keys(prog.journey).length;
    var pk = rmdTodayKey();
    var pd = (prog.program[pk] || []).length;
    html += '<div class="rmd-h-chips">' +
      '<span>الرحلة ' + ar(jd) + '/30</span>' +
      '<span>برنامج اليوم ' + ar(pd) + '/' + ar(RMD.data ? RMD.data.program.length : 8) + '</span>' +
      '</div>';
    box.innerHTML = html;
  }

  function renderRmdDays() {
    var box = $('#rmd-days');
    if (!box || !RMD.data) return;
    var start = rmdStartDate();
    var today = rmdToday();
    var html = '';
    RMD.data.days.forEach(function (d) {
      var date = rmdDateAt(start, d.d - 1);
      var t = rmdDayTimes(date);
      var isToday = date.getTime() === today.getTime();
      html += '<button class="rmd-dayrow' + (isToday ? ' today' : '') + '" type="button" data-day="' + d.d + '">' +
        '<span class="rmd-dayn">' + ar(d.d) + '</span>' +
        '<span class="rmd-daymain"><b>' + esc(rmdDateLine(date)) + (isToday ? '<i class="rmd-today-chip">النهاردة</i>' : '') + '</b><span>' + esc(d.theme) + '</span></span>' +
        '<span class="rmd-daytimes"><span>إمساك ' + PrayerTimes.fmt(t.imsak) + '</span><span>إفطار ' + PrayerTimes.fmt(t.maghrib) + '</span></span>' +
        '</button>';
    });
    box.innerHTML = html;
    $$('#rmd-days [data-day]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = RMD.data.days[+b.dataset.day - 1];
        if (d) rmdOpenDay(d);
      });
    });
  }

  function renderRmdJourney() {
    var box = $('#rmd-journey');
    if (!box || !RMD.data) return;
    var prog = rmdProgressAll();
    var done = Object.keys(prog.journey).length;
    var pct = Math.round(done / RMD.data.days.length * 100);
    var html = '<div class="rmd-progwrap"><div class="rmd-progbar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="rmd-progtxt">' + ar(done) + ' من ' + ar(RMD.data.days.length) + ' — ' + (done >= RMD.data.days.length ? 'خلصت الرحلة، تقبّل الله' : 'كمّل') + '</div></div>';
    RMD.data.days.forEach(function (d) {
      var on = !!prog.journey[d.d];
      html += '<div class="rmd-step' + (on ? ' on' : '') + '">' +
        '<button class="rmd-check" type="button" data-jcheck="' + d.d + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="تم">' + (on ? '✓' : '') + '</button>' +
        '<button class="rmd-stepmain" type="button" data-jopen="' + d.d + '"><b>اليوم ' + ar(d.d) + ' — ' + esc(d.theme) + '</b><span>' + esc(d.line) + '</span></button>' +
        '</div>';
    });
    box.innerHTML = html;
    $$('#rmd-journey [data-jcheck]').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var n = +b.dataset.jcheck;
        var pr = rmdProgressAll();
        if (pr.journey[n]) delete pr.journey[n]; else pr.journey[n] = 1;
        rmdSaveProgress(pr);
        renderRmdJourney();
        renderRmdHero();
      });
    });
    $$('#rmd-journey [data-jopen]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = RMD.data.days[+b.dataset.jopen - 1];
        if (d) rmdOpenDay(d);
      });
    });
  }

  function renderRmdProgram() {
    var box = $('#rmd-program');
    if (!box || !RMD.data) return;
    var key = rmdTodayKey();
    var prog = rmdProgressAll();
    var doneIds = prog.program[key] || [];
    var steps = RMD.data.program;
    var pct = Math.round(doneIds.length / steps.length * 100);
    var html = '<div class="rmd-progwrap"><div class="rmd-progbar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="rmd-progtxt">' + ar(doneIds.length) + ' من ' + ar(steps.length) + ' خطوة النهارده</div></div>';
    steps.forEach(function (s) {
      var on = doneIds.indexOf(s.id) >= 0;
      html += '<div class="rmd-step' + (on ? ' on' : '') + '">' +
        '<button class="rmd-check" type="button" data-pcheck="' + esc(s.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="تم">' + (on ? '✓' : '') + '</button>' +
        '<div class="rmd-stepbody">' +
        '<button class="rmd-stepmain" type="button" data-popen="' + esc(s.id) + '"><b>' + esc(s.title) + '</b><span>' + esc(s.sub) + '</span></button>' +
        (s.src ? rmdSrcHtml(s.src) : '') +
        '<button class="rmd-openlink" type="button" data-pgo="' + esc(s.id) + '">افتح القسم ‹</button>' +
        '</div>' +
        '</div>';
    });
    box.innerHTML = html;
    $$('#rmd-program [data-pcheck]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.pcheck;
        var pr = rmdProgressAll();
        var arr = pr.program[key] || [];
        var i = arr.indexOf(id);
        if (i >= 0) arr.splice(i, 1); else arr.push(id);
        pr.program[key] = arr;
        rmdSaveProgress(pr);
        renderRmdProgram();
        renderRmdHero();
      });
    });
    $$('#rmd-program [data-popen]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = steps.filter(function (x) { return x.id === b.dataset.popen; })[0];
        if (s) rmdOpenSection(s.open);
      });
    });
    $$('#rmd-program [data-pgo]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = steps.filter(function (x) { return x.id === b.dataset.pgo; })[0];
        if (s) rmdOpenSection(s.open);
      });
    });
  }

  function rmdTab(t) {
    RMD.tab = t;
    $$('#rmd-tabs [data-rtab]').forEach(function (b) {
      b.classList.toggle('active', b.dataset.rtab === t);
    });
    ['days', 'journey', 'program'].forEach(function (n) {
      var el = $('#rmd-' + n);
      if (el) el.hidden = (n !== t);
    });
  }

  function renderRmd() {
    renderRmdHero();
    renderRmdDays();
    renderRmdJourney();
    renderRmdProgram();
    rmdTab(RMD.tab);
  }

  function openRamadan() {
    setView('ramadan');
    if (RMD.data) { renderRmd(); return; }
    $('#rmd-days').innerHTML = '<div class="about">جارٍ التحميل…</div>';
    dfetch('data/ramadan.json').then(function (r) { return r.json(); }).then(function (d) {
      RMD.data = d;
      renderRmd();
    }).catch(function () {
      $('#rmd-days').innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>';
    });
  }

  function rmdHomeSub() {
    var el = $('#rmd-sub');
    if (!el) return;
    try {
      var start = rmdStartDate();
      var diff = rmdDiffDays(rmdToday(), start);
      if (diff > 0) el.textContent = ar(diff) + ' يومًا على رمضان ١٤٤٨';
      else if (diff > -30) el.textContent = 'اليوم ' + ar(diff + 31) + ' من رمضان';
      else el.textContent = 'عدّاد وإمساكية وبرنامج يومي';
    } catch (e) { }
  }

  function openDaily() {
    setView('daily');
    if (state.daily) { renderDaily(); return; }
    $('#daily-card').innerHTML = '<div class="about">جارٍ التحميل…</div>';
    dfetch('data/daily.json').then(function (r) { return r.json(); }).then(function (d) {
      state.daily = d; renderDaily();
    }).catch(function () { $('#daily-card').innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>'; });
  }
  function dailyPool(d, cfg) {
    var pool = [];
    d.streams.forEach(function (s) {
      if (cfg.on.indexOf(s.id) < 0) return;
      s.items.forEach(function (it) { pool.push({ t: it.t, ref: it.ref, name: s.name, src: s.source, id: s.id }); });
    });
    return pool;
  }
  function renderDaily() {
    var d = state.daily, box = $('#daily-card');
    if (!d || !box) return;
    var cfg = dailyCfg();
    var pool = dailyPool(d, cfg);
    if (!pool.length) {
      box.innerHTML = '<div class="about">اختر مصدرًا واحدًا على الأقل.</div>';
    } else {
      var period = Math.floor(Date.now() / (cfg.d * DAYMS));
      var it = pool[period % pool.length];
      var left = (period + 1) * cfg.d * DAYMS - Date.now();
      var hrs = Math.max(1, Math.round(left / 3600000));
      var when = hrs >= 48 ? Math.round(hrs / 24) + ' يومًا' : hrs + ' ساعة';
      box.innerHTML = '<div class="dua-item daily-card">' +
        '<div class="daily-tag">' + esc(it.name) + '</div>' +
        '<div class="' + (it.id === 'quran' ? 'dtext' : 'ztext') + '">' + esc(it.t) + '</div>' +
        '<div class="dref"><span>' + esc(it.ref) + '</span><span>التالية بعد ' + when + '</span></div>' +
        '<div class="dua-src">' + esc(it.src) + '</div></div>' +
        '<div class="dua-src">' + pool.length + ' نصًّا في المصادر المختارة، تتبدّل بالترتيب كلما انقضت المدة.</div>';
    }
    var seg = $('#daily-int');
    if (seg) {
      seg.querySelectorAll('.seg').forEach(function (b) { b.classList.toggle('active', +b.dataset.d === cfg.d); });
      if (!seg.dataset.wired) {
        seg.dataset.wired = '1';
        seg.addEventListener('click', function (e) {
          var b = e.target.closest('.seg'); if (!b) return;
          var c = dailyCfg(); c.d = +b.dataset.d; write('dailyCfg', c); renderDaily();
        });
      }
    }
    var sb = $('#daily-str');
    if (sb) {
      sb.innerHTML = d.streams.map(function (s) {
        var on = cfg.on.indexOf(s.id) >= 0;
        return '<button class="seg' + (on ? ' active' : '') + '" data-s="' + s.id + '">' + esc(s.name) + ' (' + s.items.length + ')</button>';
      }).join('');
      if (!sb.dataset.wired) {
        sb.dataset.wired = '1';
        sb.addEventListener('click', function (e) {
          var b = e.target.closest('.seg'); if (!b) return;
          var c = dailyCfg(), id = b.dataset.s, i = c.on.indexOf(id);
          if (i >= 0) { if (c.on.length === 1) return; c.on.splice(i, 1); } else c.on.push(id);
          write('dailyCfg', c); renderDaily();
        });
      }
    }
    var src = $('#daily-src');
    if (src) {
      src.innerHTML = d.streams.map(function (s) { return '<div>' + esc(s.name) + ': ' + esc(s.source) + '</div>'; }).join('');
    }
    var sub = $('#daily-sub');
    if (sub && pool.length) sub.textContent = pool.length + ' نصًّا · تتبدّل كل ' + (cfg.d === 1 ? 'يوم' : cfg.d === 7 ? 'أسبوع' : cfg.d === 30 ? 'شهر' : cfg.d + ' أيام');
  }


  /* ---------- لوحة المخارج كصفحة ---------- */
  var plateZ = { z: 1, tx: 0, ty: 0, wired: false };
  function openPlate() {
    setView('plate');
    setTimeout(initPlate, 30);
    if (!state.plateLetters) {
      dfetch('data/plate-letters.json').then(function (r) { return r.json(); }).then(function (d) { state.plateLetters = d; });
    }
    if (!state.makharij) {
      dfetch('data/makharij.json').then(function (r) { return r.json(); }).then(function (d) { state.makharij = d; });
    }
  }
  function plateHide() {
    var s = $('#plate-sheet'); if (s) { s.hidden = true; s.innerHTML = ''; }
  }
  function plateShow(pill) {
    var s = $('#plate-sheet'); if (!s) return;
    var letters = pill.l.split(/\s+/).filter(Boolean);
    var d = state.makharij;
    var m = null, area = null;
    if (d) {
      m = d.makharij.filter(function (x) {
        return x.letters.length === letters.length && x.letters.every(function (l) { return letters.indexOf(l) >= 0; });
      })[0] || null;
      if (m) area = d.areas.filter(function (a) { return a.id === m.area; })[0] || null;
    }
    var html = '<button class="sheet-x" id="plate-x">×</button>';
    html += '<div class="sheet-letters">' + letters.map(function (l) { return '<b>' + l + '</b>'; }).join(' ') + '</div>';
    if (m) {
      html += '<div class="sheet-m">' + esc(m.title) + (area ? ' — ' + esc(area.name) : '') + '</div>';
      html += '<p class="sheet-desc">' + esc(m.desc) + '</p>';
      if (d.letters) {
        html += '<div class="sheet-per">';
        letters.forEach(function (l) {
          var L = d.letters[l];
          if (!L) return;
          html += '<div class="sheet-lrow"><b>' + esc(l) + '</b> <span>' + esc(L.name || '') + '</span>' +
            (L.sifat && L.sifat.length ? ' <em>' + L.sifat.map(esc).join(' · ') + '</em>' : '') + '</div>';
        });
        html += '</div>';
      }
      if (m.bayt) {
        html += '<div class="sheet-bayt">الجزرية، بيت ' + ar(m.bayt.n) + ': ' + esc(m.bayt.s) + ' … ' + esc(m.bayt.a) + '</div>';
      }
      if (d.source) html += '<div class="dua-src">' + esc(d.source) + '</div>';
    } else {
      html += '<div class="dua-src">لا وصف مستقل لهذا الحرف في البيانات المحفوظة.</div>';
    }
    s.innerHTML = html; s.hidden = false;
    on('#plate-x', plateHide);
  }
  function plateTap(cx, cy) {
    var img = $('#plate-img');
    if (!img || !state.plateLetters) return false;
    var r = img.getBoundingClientRect();
    if (!r.width) return false;
    var x = (cx - r.left) * (900 / r.width), y = (cy - r.top) * (1500 / r.height);
    var best = null, bd = 1e9;
    state.plateLetters.letters.forEach(function (p) {
      var dd = Math.hypot(p.x - x, p.y - y);
      if (dd < bd) { bd = dd; best = p; }
    });
    if (!best || bd > 70) { plateHide(); return false; }
    plateShow(best);
    return true;
  }
  function plateApply() {
    var img = $('#plate-img'), wrap = $('#plate-wrap');
    if (!img || !wrap) return;
    var w = wrap.clientWidth, h = wrap.clientHeight;
    var iw = img.clientWidth * plateZ.z, ih = img.clientHeight * plateZ.z;
    var minX = Math.min(0, w - iw), minY = Math.min(0, h - ih);
    plateZ.tx = Math.max(minX, Math.min(0, plateZ.tx));
    plateZ.ty = Math.max(minY, Math.min(0, plateZ.ty));
    img.style.transform = 'translate(' + plateZ.tx + 'px,' + plateZ.ty + 'px) scale(' + plateZ.z + ')';
  }
  function plateZoomAt(nz, cx, cy) {
    var wrap = $('#plate-wrap'); if (!wrap) return;
    nz = Math.max(1, Math.min(6, nz));
    var r = wrap.getBoundingClientRect();
    cx = (cx == null ? r.width / 2 : cx - r.left);
    cy = (cy == null ? r.height / 2 : cy - r.top);
    var k = nz / plateZ.z;
    plateZ.tx = cx - k * (cx - plateZ.tx);
    plateZ.ty = cy - k * (cy - plateZ.ty);
    plateZ.z = nz;
    plateApply();
  }
  function initPlate() {
    var wrap = $('#plate-wrap'), img = $('#plate-img');
    if (!wrap || !img) return;
    if (!plateZ.wired) {
      plateZ.wired = true;
      on('#plate-in', function () { plateZoomAt(plateZ.z * 1.6); });
      on('#plate-out', function () { plateZoomAt(plateZ.z / 1.6); });
      on('#plate-reset', function () { plateZ.z = 1; plateZ.tx = 0; plateZ.ty = 0; plateApply(); });
      var pan = null, pinch = null;
      wrap.addEventListener('touchstart', function (e) {
        if (e.touches.length === 2) {
          pinch = { d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), z: plateZ.z };
          pan = null;
        } else if (e.touches.length === 1) {
          pan = { x: e.touches[0].clientX, y: e.touches[0].clientY, tx: plateZ.tx, ty: plateZ.ty };
        }
      }, { passive: true });
      wrap.addEventListener('touchmove', function (e) {
        if (e.touches.length === 2 && pinch) {
          e.preventDefault();
          var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
          var mx = (e.touches[0].clientX + e.touches[1].clientX) / 2, my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
          plateZoomAt(pinch.z * (d / pinch.d), mx, my);
        } else if (e.touches.length === 1 && pan && plateZ.z > 1) {
          e.preventDefault();
          plateZ.tx = pan.tx + (e.touches[0].clientX - pan.x);
          plateZ.ty = pan.ty + (e.touches[0].clientY - pan.y);
          plateApply();
        }
      }, { passive: false });
      wrap.addEventListener('touchend', function (e) { if (e.touches.length < 2) pinch = null; if (!e.touches.length) pan = null; });
      var lastTap = 0, tapTimer = null;
      wrap.addEventListener('click', function (e) {
        var now = Date.now();
        if (now - lastTap < 320) {
          if (tapTimer) { clearTimeout(tapTimer); tapTimer = null; }
          plateHide();
          plateZoomAt(plateZ.z > 1.05 ? 1 : 2.4, e.clientX, e.clientY);
          lastTap = 0;
        } else {
          lastTap = now;
          var cx = e.clientX, cy = e.clientY;
          tapTimer = setTimeout(function () { tapTimer = null; plateTap(cx, cy); }, 300);
        }
      });
      window.addEventListener('resize', plateApply);
    }
    plateApply();
  }

  /* ---------- ghazawat ---------- */
  /* خاتم النبوة: نقش «محمد رسول الله» على ثلاثة أسطر كما ورد في الوصف */
  function sealFull() {
    return '<svg class="seal" viewBox="0 0 120 120" role="img" aria-label="خاتم النبي ﷺ: محمد رسول الله">' +
      '<defs><filter id="inkj" x="-10%" y="-10%" width="120%" height="120%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter></defs>' +
      '<g filter="url(#inkj)" fill="none" stroke="currentColor">' +
      '<ellipse cx="60" cy="60" rx="54" ry="56" stroke-width="3.6"/>' +
      '<ellipse cx="60" cy="60" rx="46" ry="48" stroke-width="0.9" opacity=".75"/>' +
      '</g>' +
      '<g fill="currentColor" font-family="NotoNaskh, serif" font-weight="700" text-anchor="middle">' +
      '<text x="60" y="46" font-size="21" letter-spacing="0.5">محمد</text>' +
      '<text x="60" y="66" font-size="12.5" letter-spacing="1.2">رسول</text>' +
      '<text x="60" y="90" font-size="21" letter-spacing="0.5">الله</text>' +
      '</g></svg>';
  }

  function sealCompact(size) {
    var s = size || 16;
    return '<svg class="seal" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true">' +
      '<ellipse cx="60" cy="60" rx="52" ry="56" fill="none" stroke="currentColor" stroke-width="5"/>' +
      '<ellipse cx="60" cy="60" rx="40" ry="44" fill="none" stroke="currentColor" stroke-width="3"/>' +
      '<rect x="40" y="45" width="40" height="6" rx="3" fill="currentColor"/>' +
      '<rect x="47" y="58" width="26" height="6" rx="3" fill="currentColor"/>' +
      '<rect x="40" y="71" width="40" height="6" rx="3" fill="currentColor"/>' +
      '</svg>';
  }

  function openGhazawat() {
    setView('ghazawat');
    if (state.ghazawat) { renderGhazawat(); return; }
    $('#ghazawat-body').innerHTML = '<div class="about">جارٍ التحميل…</div>';
    dfetch('data/ghazawat.json?v=179').then(function (r) { return r.json(); }).then(function (d) {
      state.ghazawat = d; renderGhazawat();
    }).catch(function () { $('#ghazawat-body').innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>'; });
  }

  /* رمز بسيط لكل غزوة — شكل يدل عليها بدل أيقونة واحدة متكررة */
  function gzwGlyph(id) {
    var s = '<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">';
    if (id === 'khandaq') {
      s += '<path d="M4 20h40"/><path d="M4 20l4 12h32l4-12"/><path d="M12 32v6M20 32v6M28 32v6M36 32v6"/>';
    } else if (id === 'khaybar') {
      s += '<path d="M8 40V18h6v-6h6v6h8v-6h6v6h6v22z"/><path d="M20 40V28h8v12"/><path d="M4 40h40"/>';
    } else if (id === 'qurayza') {
      s += '<path d="M6 40V26l8-7 8 7v14z"/><path d="M26 40V24l7-6 7 6v16"/><path d="M4 40h40"/><path d="M14 34h4M30 33h5"/>';
    } else {
      s += '<circle cx="24" cy="24" r="14"/><path d="M24 14v20M16 24h16"/>';
    }
    return s + '</svg>';
  }
  function renderGhazawat() {
    var d = state.ghazawat, box = $('#ghazawat-body');
    var html = '<div class="home-hero" style="padding:6px 0 10px"><div class="seal-orn">' + sealFull() + '</div>' +
      '<h1 class="sec-h">غزوات الرسول ﷺ</h1>' +
      '<p>غزوات النبي ﷺ وسراياه — اضغط على اسم الغزوة لعرض تفاصيلها</p></div>';
    html += '<div class="gzw-grid">';
    d.items.slice().sort(function (a, b) { return (a.ord || 99) - (b.ord || 99); }).forEach(function (g) {
      html += '<button class="gzw-tile" data-g="' + esc(g.id) + '">' +
        '<span class="gzw-circ">' + esc(g.name) + '</span>' +
        '<span class="gzw-date">' + esc(g.hijri) + '</span></button>';
    });
    html += '</div>';
    html += '<div class="dua-src">' + esc(d.source_note) + '</div>';
    box.innerHTML = html;
    $$('#ghazawat-body .gzw-tile').forEach(function (b) {
      b.addEventListener('click', function () {
        var g = d.items.filter(function (x) { return x.id === b.dataset.g; })[0];
        if (g) openGhazwa(g);
      });
    });
  }
  function ghazwaHTML(g) {
    var sb = (state.sahaba && state.sahaba.items) || [];
    var names = sb.filter(function (x) { return (x.battles || []).indexOf(g.id) >= 0; }).slice(0, 10)
      .map(function (x) { return '<button class="shb-gz shb-sb" data-s="' + esc(x.id) + '">' + esc(x.name) + '</button>'; }).join(' ');
    return '<h3>' + esc(g.name) + '</h3>' +
      '<div class="section-sub">' + esc(g.hijri) + ' <span class="muted">(' + esc(g.greg) + ')</span></div>' +
      '<div class="gcard gcard-sheet">' +
      '<div class="grow"><b>التاريخ:</b> ' + esc(g.hijri) + ' <span class="muted">(' + esc(g.greg) + ')</span></div>' +
      '<div class="grow"><b>المكان:</b> ' + esc(g.place) + '</div>' +
      '<div class="grow"><b>القائد:</b> ' + esc(g.leader) + '</div>' +
      (g.reason ? '<div class="grow"><b>السبب:</b> ' + esc(g.reason) + '</div>' : '') +
      (g.numbers ? '<div class="grow"><b>العدد:</b> ' + esc(g.numbers) + '</div>' : '') +
      (g.outcome ? '<div class="grow"><b>النتيجة:</b> ' + esc(g.outcome) + '</div>' : '') +
      (g.quote ? '<div class="gquote">«' + esc(g.quote) + '»</div>' : '') +
      (names ? '<div class="grow"><b>من الصحابة:</b> <span class="shb-gzwrap">' + names + '</span></div>' : '') +
      '<div class="dua-src">' + esc(g.source) + '</div></div>';
  }
  function openGhazwa(g) {
    if (!state.sahaba) {
      dfetch('data/sahaba.json?v=304').then(function (r) { return r.json(); }).then(function (d) { state.sahaba = d; openGhazwa(g); })
        .catch(function () { openSheet(ghazwaHTML(g)); });
      return;
    }
    openSheet(ghazwaHTML(g));
    bindSheetActions();
  }


  /* ---------- الصحابة رضوان الله عليهم ---------- */
  function openSahaba() {
    setView('sahaba');
    if (state.sahaba) { renderSahaba(); return; }
    var box = $('#sahaba-body');
    box.innerHTML = '<div class="about">جارٍ التحميل…</div>';
    dfetch('data/sahaba.json?v=304').then(function (r) { return r.json(); }).then(function (d) {
      state.sahaba = d; renderSahaba();
    }).catch(function () { box.innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>'; });
  }
  function renderSahaba() {
    var d = state.sahaba, box = $('#sahaba-body');
    var cur = state.shabaCat || '';
    var html = '<div class="about">سِيَر مختصرة لأصحاب النبي ﷺ: الاسم والنسب والكنية، ومتى أسلم، والغزوات التي شهدها، وأشهر مواقفه، ووفاته. اضغط على البطاقة لعرض التفاصيل، واضغط على اسم أي غزوة داخل البطاقة لتفتح تفاصيلها.</div>';
    html += '<div class="shb-chips"><button class="shb-chip' + (cur ? '' : ' on') + '" data-c="">الكل</button>';
    d.cats.forEach(function (c) {
      html += '<button class="shb-chip' + (cur === c ? ' on' : '') + '" data-c="' + esc(c) + '">' + esc(c) + '</button>';
    });
    html += '<button class="shb-chip' + (cur === 'أمهات المؤمنين' ? ' on' : '') + '" data-c="أمهات المؤمنين">أمهات المؤمنين</button>';
    html += '</div>';
    if (cur === 'التابعون') {
      html += '<div class="mj-desc" style="margin:0 0 12px"><b>التابعون — تعريف</b><p>' + esc(d.tabiun_intro || '') + '</p></div>';
    }
    if (cur === 'أمهات المؤمنين' && d.ummahat_intro) {
      html += '<div class="mj-desc" style="margin:0 0 12px"><b>أمهات المؤمنين — تعريف</b><p>' + esc(d.ummahat_intro) + '</p></div>';
    }
    html += '<div class="shb-grid">';
    d.items.filter(function (x) {
      if (!cur) return true;
      if (cur === 'أمهات المؤمنين') return !!x.umm;
      return x.cat === cur;
    }).forEach(function (x) {
      html += '<button class="shb-tile" data-s="' + esc(x.id) + '">' +
        '<b>' + esc(x.name) + '</b>' +
        '<span class="shb-kunya">' + esc(x.kunya) + '</span>' +
        '<span class="shb-cat">' + esc(x.cat) + '</span></button>';
    });
    html += '</div><div class="dua-src">' + esc(d.source_note) + '</div>';
    box.innerHTML = html;
    $$('#sahaba-body .shb-chip').forEach(function (b) {
      b.addEventListener('click', function () { state.shabaCat = b.dataset.c; renderSahaba(); });
    });
    $$('#sahaba-body .shb-tile').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = d.items.filter(function (x) { return x.id === b.dataset.s; })[0];
        if (p) openSahabi(p);
      });
    });
  }
  var GZW_NAMES = { badr: 'بدر', uhud: 'أُحُد', khandaq: 'الخندق', qurayza: 'بني قريظة', khaybar: 'خيبر', mutah: 'مؤتة', fathmakkah: 'فتح مكة', hunayn: 'حنين', taif: 'الطائف', tabuk: 'تبوك' };
  function openSahabi(p, noFetch) {
    if ((!state.ghazawat || !state.futuhat) && !noFetch) {
      var j1 = state.ghazawat ? Promise.resolve() : dfetch('data/ghazawat.json?v=179').then(function (r) { return r.json(); }).then(function (d) { state.ghazawat = d; });
      var j2 = state.futuhat ? Promise.resolve() : dfetch('data/futuhat.json?v=317').then(function (r) { return r.json(); }).then(function (d) { state.futuhat = d; });
      Promise.all([j1, j2]).then(function () { openSahabi(p); }).catch(function () { openSahabi(p, true); });
      return;
    }
    var gz = (state.ghazawat && state.ghazawat.items) || [];
    var bt = (p.battles || []).map(function (id) {
      var g = gz.filter(function (x) { return x.id === id; })[0];
      return '<button class="shb-gz" data-g="' + esc(id) + '">' + esc(g ? g.short : (GZW_NAMES[id] || id)) + '</button>';
    }).join(' ');
    openSheet('<h3>' + esc(p.name) + '</h3>' +
      '<div class="section-sub">' + esc(p.kunya) + '</div>' +
      '<div class="gcard gcard-sheet">' +
      '<div class="grow"><b>النسب:</b> ' + linkifyBattle(p.nasab) + '</div>' +
      '<div class="grow"><b>الكنية واللقب:</b> ' + esc(p.kunya) + '</div>' +
      '<div class="grow"><b>' + (p.cat === 'التابعون' ? 'طبقته' : 'الإسلام') + ':</b> ' + linkifyBattle(p.islam) + '</div>' +
      (p.zawaj ? '<div class="grow"><b>الزواج بالنبي ﷺ:</b> ' + esc(p.zawaj) + '</div>' : '') +
      (bt ? '<div class="grow"><b>' + (p.cat === 'الصحابيات' || p.umm ? 'المشاهد:' : 'الغزوات:') + '</b> <span class="shb-gzwrap">' + bt + '</span></div>' : '') +
      (p.battles_note ? '<div class="grow"><b>' + (p.cat === 'التابعون' ? 'شيوخه' : 'مشاركاته') + ':</b> ' + linkifyBattle(p.battles_note) + '</div>' : '') +
      (function () {
        var fs = ((state.futuhat && state.futuhat.items) || []).filter(function (f) { return (f.sahaba || []).indexOf(p.id) >= 0; });
        if (!fs.length) return '';
        return '<div class="grow"><b>الفتوحات:</b> <span class="shb-gzwrap">' +
          fs.map(function (f) { return '<button class="shb-gz shb-ft" data-f="' + esc(f.id) + '">' + esc(f.short || f.name) + '</button>'; }).join(' ') +
          '</span></div>';
      })() +
      '<div class="grow"><b>أشهر مواقفه:</b> ' + linkifyBattle(p.roles) + '</div>' +
      (p.fadl ? '<div class="grow"><b>منزلتها وفضلها:</b> ' + linkifyBattle(p.fadl) + '</div>' : '') +
      (p.quran ? '<div class="grow"><b>ما نزل في شأنها:</b> ' + bracketRefs(esc(p.quran)) + '</div>' : '') +
      (p.narr ? '<div class="grow"><b>الرواية:</b> ' + esc(p.narr) + '</div>' : '') +
      '<div class="grow"><b>الوفاة:</b> ' + linkifyBattle(p.death) + '</div>' +
      (p.quote ? (p.quote.indexOf('«') > -1 ? '<div class="gquote">' + esc(p.quote) + '</div>' : '<div class="grow"><b>منقبة:</b> ' + esc(p.quote) + '</div>') : '') +
      '<div class="dua-src">' + esc(p.source) + '</div></div>');
    bindSheetActions();
  }
  /* v316: الضغط على اسم الغزوة جوه بطاقة الصحابي يودّي لقسم الغزوات ويفتح تفاصيلها هناك */
  function openGhazwaFrom(id) {
    var nb = rememberSheet() || { view: state.view, html: null };
    var go = function () {
      var g = (state.ghazawat.items || []).filter(function (x) { return x.id === id; })[0];
      if (!g) return;
      setView('ghazawat');
      renderGhazawat();
      openGhazwa(g);
    };
    closeSheet(true);
    state.navBack = nb;
    if (state.ghazawat) { go(); return; }
    dfetch('data/ghazawat.json?v=179').then(function (r) { return r.json(); }).then(function (d) {
      state.ghazawat = d; go();
    }).catch(function () { });
  }


  /* v318: أي ذكر لغزوة أو فتح جوه نص سيرة يبقى لينك */
  function escRe(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function battleLinkList() {
    var out = [];
    ((state.ghazawat && state.ghazawat.items) || []).forEach(function (g) {
      out.push({ n: g.short || g.name, k: 'g', id: g.id });
    });
    ((state.futuhat && state.futuhat.items) || []).forEach(function (f) {
      out.push({ n: f.short || f.name, k: 'f', id: f.id });
    });
    var extra = [{ n: 'فتح مصر', k: 'f', id: 'misr' }, { n: 'فتح الشام', k: 'f', id: 'yarmouk' }];
    extra.forEach(function (e) { out.push(e); });
    out.sort(function (a, b) { return b.n.length - a.n.length; });
    return out;
  }
  function linkifyBattle(txt) {
    if (!txt) return '';
    var list = battleLinkList();
    if (!list.length) return esc(txt);
    var map = {};
    var parts = list.map(function (x) {
      map[x.n] = x;
      return x.n.split('').map(escRe).join('[\\u064B-\\u0652\\u0670]*');
    });
    var re = new RegExp('(' + parts.join('|') + ')', 'g');
    return esc(txt).replace(re, function (m) {
      var key = null;
      for (var k in map) {
        var t = k.split('').map(escRe).join('[\\u064B-\\u0652\\u0670]*');
        if (new RegExp('^' + t + '$').test(m)) { key = k; break; }
      }
      if (!key) return m;
      var x = map[key];
      return '<button class="alink" data-k="' + x.k + '" data-id="' + esc(x.id) + '">' + m + '</button>';
    });
  }
  function bindAlinks() {
    $$('#sheet-body .alink').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        if (b.dataset.k === 'g') openGhazwaFrom(b.dataset.id);
        else goFatih(b.dataset.id);
      });
    });
  }

  /* v326: الرجوع من بطاقة صحابي مفتوحة من غزوة/فتح يرجّع للغزوة نفسها */
  function bindSheetActions() {
    $$('#sheet-body .shb-gz:not(.shb-sb)').forEach(function (b) {
      b.addEventListener('click', function () { openGhazwaFrom(b.dataset.g); });
    });
    $$('#sheet-body .shb-sb').forEach(function (b) {
      b.addEventListener('click', function () { goSahabi(b.dataset.s); });
    });
    $$('#sheet-body .shb-ft').forEach(function (b) {
      b.addEventListener('click', function () { goFatih(b.dataset.f); });
    });
    bindAlinks();
  }
  function rememberSheet() {
    var sh = $('#sheet'), body = $('#sheet-body');
    if (sh && !sh.hidden && body && body.innerHTML) {
      return { view: state.view, html: body.innerHTML };
    }
    return null;
  }
  function restoreSheetFrom(nb) {
    if (!nb.html) closeSheet(true);
    setView(nb.view);
    if (nb.view === 'ghazawat') renderGhazawat();
    else if (nb.view === 'futuhat') renderFutuhat();
    else if (nb.view === 'sahaba') renderSahaba();
    else if (nb.view === 'search') renderUnified();
    if (!nb.html) return;
    var body = $('#sheet-body');
    body.innerHTML = nb.html;
    $('#sheet').hidden = false;
    $('#overlay').hidden = false;
    document.body.style.overflow = 'hidden';
    state.sheetPushed = true;
    bindSheetActions();
  }
  /* ---------- الفتوحات الإسلامية (v317) ---------- */
  function openFutuhat() {
    setView('futuhat');
    if (state.futuhat) { renderFutuhat(); return; }
    var box = $('#futuhat-body');
    box.innerHTML = '<div class="about">جارٍ التحميل…</div>';
    dfetch('data/futuhat.json?v=317').then(function (r) { return r.json(); }).then(function (d) {
      state.futuhat = d; renderFutuhat();
    }).catch(function () { box.innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>'; });
  }
  function renderFutuhat() {
    var d = state.futuhat, box = $('#futuhat-body');
    var html = '<div class="home-hero fth-hero" style="padding:6px 0 10px"><div class="fth-orn">۞</div>' +
      '<h1 class="sec-h">الفتوحات الإسلامية</h1>' +
      '<p>الفتوحات والمعارك الكبرى بعد النبي ﷺ — اضغط على اسم الفتح لعرض تفاصيله</p></div>';
    html += '<div class="fth-grid">';
    d.items.slice().sort(function (a, b) { return (a.ord || 99) - (b.ord || 99); }).forEach(function (g) {
      html += '<button class="fth-tile" data-f="' + esc(g.id) + '">' +
        '<span class="fth-name">' + esc(g.name) + '</span>' +
        '<span class="fth-when">' + esc(g.hijri) + ' · ' + esc(g.place) + '</span></button>';
    });
    html += '</div>';
    html += '<div class="dua-src">' + esc(d.source_note) + '</div>';
    box.innerHTML = html;
    $$('#futuhat-body .fth-tile').forEach(function (b) {
      b.addEventListener('click', function () {
        var g = d.items.filter(function (x) { return x.id === b.dataset.f; })[0];
        if (g) openFatih(g);
      });
    });
  }
  var SHB_NAMES = { khalid: 'خالد بن الوليد', abuubayda: 'أبو عبيدة بن الجراح', saad: 'سعد بن أبي وقاص', omar: 'عمر بن الخطاب', abumusa: 'أبو موسى الأشعري', amr: 'عمرو بن العاص', huthayfa: 'حذيفة بن اليمان', abubakr: 'أبو بكر الصديق' };
  function fatihHTML(g) {
    var sb = (state.sahaba && state.sahaba.items) || [];
    var chips = (g.sahaba || []).map(function (id) {
      var p = sb.filter(function (x) { return x.id === id; })[0];
      return '<button class="shb-gz shb-sb" data-s="' + esc(id) + '">' + esc(p ? p.name : (SHB_NAMES[id] || id)) + '</button>';
    }).join(' ');
    return '<h3>' + esc(g.name) + '</h3>' +
      '<div class="section-sub">' + esc(g.hijri) + ' <span class="muted">(' + esc(g.greg) + ')</span></div>' +
      '<div class="gcard gcard-sheet">' +
      '<div class="grow"><b>التاريخ:</b> ' + esc(g.hijri) + ' <span class="muted">(' + esc(g.greg) + ')</span></div>' +
      '<div class="grow"><b>الخليفة:</b> ' + esc(g.caliph) + '</div>' +
      '<div class="grow"><b>المكان:</b> ' + esc(g.place) + '</div>' +
      '<div class="grow"><b>القادة:</b> ' + esc(g.leader) + '</div>' +
      (g.reason ? '<div class="grow"><b>السبب:</b> ' + esc(g.reason) + '</div>' : '') +
      (g.numbers ? '<div class="grow"><b>العدد:</b> ' + esc(g.numbers) + '</div>' : '') +
      (g.outcome ? '<div class="grow"><b>النتيجة:</b> ' + esc(g.outcome) + '</div>' : '') +
      (g.quote ? '<div class="gquote">' + esc(g.quote) + '</div>' : '') +
      (chips ? '<div class="grow"><b>من الصحابة:</b> <span class="shb-gzwrap">' + chips + '</span></div>' : '') +
      '<div class="dua-src">' + esc(g.source) + '</div></div>';
  }
  function openFatih(g, noFetch) {
    if (!state.sahaba && !noFetch) {
      dfetch('data/sahaba.json?v=304').then(function (r) { return r.json(); }).then(function (d) { state.sahaba = d; openFatih(g); })
        .catch(function () { openFatih(g, true); });
      return;
    }
    openSheet(fatihHTML(g));
    $$('#sheet-body .shb-gz').forEach(function (b) {
      b.addEventListener('click', function () { goSahabi(b.dataset.s); });
    });
  }
  function goFatih(id) {
    var nb = rememberSheet() || { view: state.view, html: null };
    var go = function () {
      var g = (state.futuhat.items || []).filter(function (x) { return x.id === id; })[0];
      if (!g) return;
      setView('futuhat'); renderFutuhat(); openFatih(g);
    };
    closeSheet(true);
    state.navBack = nb;
    if (state.futuhat) { go(); return; }
    dfetch('data/futuhat.json?v=317').then(function (r) { return r.json(); }).then(function (d) { state.futuhat = d; go(); }).catch(function () { });
  }
  function goSahabi(id) {
    var nb = rememberSheet() || { view: state.view, html: null };
    var go = function () {
      var p = (state.sahaba.items || []).filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      setView('sahaba'); renderSahaba(); openSahabi(p);
    };
    closeSheet(true);
    state.navBack = nb;
    if (state.sahaba) { go(); return; }
    dfetch('data/sahaba.json?v=304').then(function (r) { return r.json(); }).then(function (d) { state.sahaba = d; go(); }).catch(function () { });
  }

  /* ---------- القرّاء والرواة (v331) ---------- */
  function openQurra() {
    setView('qurra');
    if (state.qurra) { renderQurra(); return; }
    var box = $('#qurra-body');
    box.innerHTML = '<div class="about">جارٍ التحميل…</div>';
    dfetch('data/qurra.json?v=331').then(function (r) { return r.json(); }).then(function (d) {
      state.qurra = d; renderQurra();
    }).catch(function () { box.innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>'; });
  }
  function renderQurra() {
    var d = state.qurra, box = $('#qurra-body');
    var mode = state.qurraMode || 'time';
    var items = d.items.slice().sort(function (a, b) { return (a.dy || 999) - (b.dy || 999); });
    var html = '<div class="home-hero qr-hero"><div class="qr-orn">۞</div>' +
      '<h1 class="sec-h">القرّاء والرواة</h1>' +
      '<p>الأسانيد والطبقات — من قرأ على من، ومن روى عنه، بترتيب الوفاة</p></div>';
    html += '<div class="index-tabs qr-mode"><button class="seg' + (mode === 'time' ? ' on' : '') + '" data-qmode="time">خط زمني</button>' +
      '<button class="seg' + (mode === 'tree' ? ' on' : '') + '" data-qmode="tree">شجرة الإسناد</button></div>';

    if (mode === 'tree') {
      var byId = {};
      items.forEach(function (x) { byId[x.id] = x; });
      html += '<div class="qr-tree">';
      items.filter(function (x) { return x.rawis && x.rawis.length; }).forEach(function (q) {
        html += '<div class="qr-branch"><button class="qr-node qr-main" data-q="' + esc(q.id) + '">' +
          '<span class="qr-nm">' + esc(q.name) + '</span><span class="qr-yr">ت ' + ar(q.dy) + 'هـ</span></button>' +
          '<div class="qr-links">';
        q.rawis.forEach(function (rid) {
          var r = byId[rid];
          if (!r) return;
          html += '<button class="qr-node qr-sub" data-q="' + esc(r.id) + '">' +
            '<span class="qr-nm">' + esc(r.name) + '</span><span class="qr-yr">ت ' + ar(r.dy) + 'هـ</span></button>';
        });
        html += '</div></div>';
      });
      html += '</div><div class="qr-note">الخط يوضح الراوي عن القارئ: القارئ في الأعلى وراويياه تحته. خلف بن هشام قارئ وراوٍ في الوقت نفسه.</div>';
    } else {
      html += '<div class="qr-line">';
      items.forEach(function (x) {
        html += '<button class="qr-item" data-q="' + esc(x.id) + '">' +
          '<span class="qr-dot"></span>' +
          '<span class="qr-yr2">' + ar(x.dy) + 'هـ</span>' +
          '<span class="qr-body"><b>' + esc(x.name) + '</b>' +
          '<i>' + esc(x.tabaqa) + '</i></span></button>';
      });
      html += '</div>';
    }
    html += '<div class="dua-src">' + esc(d.source_note) + '</div>';
    box.innerHTML = html;
    $$('#qurra-body .seg[data-qmode]').forEach(function (b) {
      b.addEventListener('click', function () { state.qurraMode = b.dataset.qmode; renderQurra(); });
    });
    $$('#qurra-body [data-q]').forEach(function (b) {
      b.addEventListener('click', function () {
        var x = items.filter(function (y) { return y.id === b.dataset.q; })[0];
        if (x) openQari(x);
      });
    });
  }
  function openQari(x) {
    var d = state.qurra || { items: [] };
    var byId = {}; (d.items || []).forEach(function (y) { byId[y.id] = y; });
    var rs = (x.rawis || []).map(function (id) {
      var r = byId[id];
      return r ? '<button class="shb-gz shb-sb2" data-q2="' + esc(r.id) + '">' + esc(r.name) + '</button>' : '';
    }).join(' ');
    openSheet('<h3>' + esc(x.name) + '</h3>' +
      '<div class="section-sub">' + esc(x.tabaqa) + '</div>' +
      '<div class="gcard gcard-sheet">' +
      '<div class="grow"><b>النسب:</b> ' + esc(x.nasab) + '</div>' +
      '<div class="grow"><b>الوفاة:</b> ' + esc(x.death) + '</div>' +
      '<div class="grow"><b>أخذ عن (شيوخه):</b> ' + esc(x.shuyukh) + '</div>' +
      '<div class="grow"><b>روى عنه:</b> ' + esc(x.turuq) + '</div>' +
      (rs ? '<div class="grow"><b>راوياه:</b> <span class="shb-gzwrap">' + rs + '</span></div>' : '') +
      '<div class="grow"><b>مكانته:</b> ' + esc(x.rank) + '</div>' +
      '<div class="dua-src">' + esc(x.source) + '</div></div>');
    $$('#sheet-body .shb-sb2').forEach(function (b) {
      b.addEventListener('click', function () {
        var y = (d.items || []).filter(function (z) { return z.id === b.dataset.q2; })[0];
        if (y) openQari(y);
      });
    });
  }

  /* ---------- الأنبياء عليهم السلام (v342) ---------- */
  function openAnbiya() {
    setView('anbiya');
    if (state.anbiya) { renderAnbiya(); return; }
    var box = $('#anbiya-body');
    box.innerHTML = '<div class="about">جارٍ التحميل…</div>';
    dfetch('data/anbiya.json?v=366').then(function (r) { return r.json(); }).then(function (d) {
      state.anbiya = d; renderAnbiya();
    }).catch(function () { box.innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>'; });
  }
  function renderAnbiya() {
    var d = state.anbiya, box = $('#anbiya-body');
    var items = d.items.slice().sort(function (a, b) { return (a.ord || 99) - (b.ord || 99); });
    var html = '<div class="home-hero nb-hero"><div class="nb-orn">۞</div>' +
      '<h1 class="sec-h">الأنبياء عليهم السلام</h1>' +
      '<p>خط زمني لخمسة وعشرين نبيًّا ذُكروا في القرآن — اضغط على الاسم لعرض بطاقته</p></div>';
    html += '<div class="mj-desc" style="margin:0 0 14px"><b>تعريف</b><p>' + esc(d.intro) + '</p></div>';
    html += '<div class="qr-line nb-line">';
    items.forEach(function (x) {
      html += '<button class="qr-item" data-nb="' + esc(x.id) + '">' +
        '<span class="qr-dot"></span>' +
        '<span class="nb-no">' + ar(x.ord) + '</span>' +
        '<span class="qr-body"><b>' + esc(x.name) + '</b><i>' + esc(x.makan) + '</i></span></button>';
    });
    html += '</div>';
    html += '<div class="dua-src">' + esc(d.source_note) + '</div>';
    box.innerHTML = html;
    $$('#anbiya-body [data-nb]').forEach(function (b) {
      b.addEventListener('click', function () {
        var x = items.filter(function (y) { return y.id === b.dataset.nb; })[0];
        if (x) openNabi(x);
      });
    });
  }
  function openNabi(x) {
    openSheet('<h3>' + esc(x.name) + '</h3>' +
      '<div class="section-sub">النبي رقم ' + ar(x.ord) + ' في الترتيب الزمني</div>' +
      '<div class="gcard gcard-sheet">' +
      '<div class="grow"><b>قومه:</b> ' + esc(x.qawm) + '</div>' +
      '<div class="grow"><b>معجزته:</b> ' + esc(x.mojiza) + '</div>' +
      '<div class="grow"><b>مكانه وزمانه:</b> ' + esc(x.makan) + '</div>' +
      '<div class="grow"><b>ذكره في القرآن:</b> ' + ayahRefs(x.quran) + '</div>' +
      (x.ayat && x.ayat.length ? x.ayat.map(function (v) {
        return '<div class="nb-ayah"><div class="nb-ayah-t">' + v.t + '</div>' +
          '<div class="nb-ayah-ref">سورة ' + esc(v.sn) + ' — ' + ayahBtn(v.s, v.a, 'الآية ' + ar(v.a)) + '</div></div>';
      }).join('') : '') +
      (x.note ? '<div class="grow"><b>ملاحظة:</b> ' + esc(x.note) + '</div>' : '') +
      '<div class="dua-src">' + esc(x.source) + '</div></div>');
  }
  /* ---------- قسم العمرة: أدعية المراحل + إرشادات ---------- */
  function openUmrah() {
    setView('umrah');
    var box = $('#umrah-body');
    if (!box) return;
    var render = function (d) {
      state.umrah = d;
      var html = '<div class="about">أدعية وأذكار العمرة مرتبة على مراحل الرحلة، وبعدها إرشادات عملية.</div>';
      html += '<div class="um-stages">';
      d.stages.forEach(function (st, i) {
        html += '<button class="row um-stage" data-st="' + i + '"><span class="num">' + ar(i + 1) + '</span>' +
          '<span class="name">' + esc(st.name) + '</span><span class="meta">' + ar(st.items.length) + ' ذكر</span></button>';
      });
      html += '</div>';
      html += '<div class="hub-sec">إرشادات</div><div class="um-guide">';
      d.guide.forEach(function (g, i) {
        html += '<div class="gcard"><h3>' + esc(g.t) + '</h3>' +
          g.items.map(function (x, j) { return '<div class="grow">' + ar(j + 1) + '. ' + esc(x) + '</div>'; }).join('') + '</div>';
      });
      html += '</div><div class="dua-src">' + esc(d.source) + '</div>';
      box.innerHTML = html;
      $$('#umrah-body .um-stage').forEach(function (b) {
        b.addEventListener('click', function () { openUmrahStage(d.stages[+b.dataset.st]); });
      });
    };
    if (state.umrah) { render(state.umrah); return; }
    box.innerHTML = '<div class="about">جارٍ التحميل…</div>';
    dfetch('data/umrah.json').then(function (r) { return r.json(); }).then(render).catch(function () {
      box.innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>';
    });
  }
  function openUmrahStage(st) {
    var html = '<h3>' + esc(st.name) + '</h3>';
    st.items.forEach(function (it) {
      html += '<div class="um-item"><div class="um-t">' + esc(it.t) + '</div>' +
        '<div class="um-d">' + esc(it.d) + '</div>' +
        (it.r ? '<div class="um-r">' + esc(it.r) + '</div>' : '') + '</div>';
    });
    openSheet(html);
  }

  /* ---------- صفحة المصادر والتراخيص (مستقلة) ---------- */
  var SOURCES = [
    ['نص المصحف', 'الرسم العثماني (مصحف المدينة — حفص عن عاصم)، من الموسوعة القرآنية quranpedia.net، إصدار 2026-12-16.', 'نُقل كما هو مع ذكر المصدر'],
    ['التفسير الميسر', 'التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف.', 'نُقل كما هو مع ذكر المصدر'],
    ['صور صفحات المصحف', 'مصحف المدينة (604 صفحة) — مشروع SakinaDevGroup على GitHub، إصدار KFGQKPC V4.', 'الصور والخطوط ملك مجمع الملك فهد، تُستخدم كما هي دون تعديل مع ذكر المصدر'],
    ['الخط', 'KFGQPC Uthmanic Hafs.', 'خط حر الاستخدام من مجمع الملك فهد'],
    ['تلوين أحكام التجويد (6,143 آية)', 'بيانات التجويد من quran.com (حفص).', 'تُستخدم مع ذكر المصدر'],
    ['Tajweed Rule Corpus', 'Quranpedia — حزمة quran.ws/tajwid-annotations (وسوم الأحكام للآيات اللي ملهاش بيانات عند quran.com).', 'CC BY 4.0 — Tajweed Rule Corpus, Quranpedia — https://github.com/quranpedia/tajweed-engine'],
    ['معاني الكلمات', '«السراج في بيان غريب القرآن» — د. محمد بن عبد العزيز الخضيري، مكتبة الملك فهد الوطنية.', 'نُقلت المعاني كما هي مع ذكر المصدر'],
    ['مفردات ألفاظ القرآن', '«المفردات في غريب القرآن» — الراغب الأصفهاني (ت 502هـ).', 'قيد التحقق — لم تُربط بالتطبيق بعد'],
    ['متون التجويد', '«تحفة الأطفال» للجمزوري و«المقدمة الجزرية» لابن الجزري — من ويكي مصدر، مع رقم المراجعة.', 'ويكي مصدر (CC BY-SA) — النص منسوخ كما هو'],
    ['اختلاف القراءات', 'الموسوعة القرآنية quranpedia.net — خدمة «القراءات»، إصدار 2026-12-12.', 'تُستخدم مع ذكر المصدر'],
    ['الأحاديث', 'fawazahmed0/hadith-api — نسختا ara-bukhari و ara-muslim، بالترقيم كما في البيانات.', 'مشروع مفتوح على GitHub'],
    ['الأذكار', '«حصن المسلم» — د. سعيد بن علي بن وهف القحطاني.', 'نُقل كما هو مع ذكر المصدر'],
    ['الأدعية القرآنية', 'الموسوعة القرآنية quranpedia.net — موضوع «الأدعية الواردة في القرآن الكريم».', 'تُستخدم مع ذكر المصدر'],
    ['الغزوات', '«البداية والنهاية» لابن كثير (نص منسوخ من ويكي مصدر).', 'ويكي مصدر — مع الإحالة إلى الروايات'],
    ['الصوت', 'تلاوات من everyayah.com (الحصري، المنشاوي، عبد الباسط، السديس، الشريم، المعيقلي).', 'تُبثّ من المصدر ولا تُخزَّن على خوادمنا'],
    ['مرجع تحقّق داخلي', '«الواضح في التجويد على مصحف برواية حفص ملون» — أ.د. محمد نعيم محمد هاني الساعي.', 'مرجع مراجعة فقط — لا يُنشر منه نص في التطبيق']
  ];
  function openSources() {
    setView('sources');
    var box = $('#sources-body');
    if (!box) return;
    var html = '<div class="about">كل مصدر دخل في التطبيق، وسطر الترخيص أو الإسناد الخاص بيه. لو مصدر اتغيّر أو اتشال، بيتغيّر هنا كمان.</div>';
    html += '<div class="src-list">';
    SOURCES.forEach(function (x) {
      html += '<div class="src-item"><div class="src-name">' + esc(x[0]) + '</div>' +
        '<div class="src-what">' + esc(x[1]) + '</div>' +
        '<div class="src-lic">' + esc(x[2]) + '</div></div>';
    });
    html += '</div>';
    box.innerHTML = html;
  }

  /* ---------- mutun (tajweed poems) ---------- */

  /* ===== اختلاف القراءات في الكلمة ===== */
  var QIRAAT = null, QIR_ROWS = 60;
  function qirNames(list) {
    return list.map(function (i) {
      var n = QIRAAT.names[i] || ['', ''];
      return n[0] + ' — ' + n[1];
    }).join(' · ');
  }
  function qirRow(e) {
    var s = state.index.surahs.filter(function (x) { return x.n === e.s; })[0];
    var reads = e.i.map(function (g) {
      return '<li class="qir-read"><span class="qir-t">' + esc(g.w) + '</span>' +
        g.r.map(function (r) {
          return '<span class="qir-one"><span class="qir-txt">' + esc(r.t) + '</span>' +
            '<span class="qir-who">' + esc(qirNames(r.q)) + '</span></span>';
        }).join('') + '</li>';
    }).join('');
    return '<div class="qir-item"><div class="qir-head"><span class="qir-ref">' + esc(s ? s.name : '') +
      ' · آية ' + ar(e.a) + '</span><span class="qir-count">' + ar(e.i.length) + ' موضع</span></div>' +
      '<div class="qir-groups">' + reads + '</div></div>';
  }
  function renderQiraat(q) {
    var box = $('#qir-list'); if (!box || !QIRAAT) return;
    var nq = (q || '').trim();
    var nqNorm = normAr(nq);
    var items = QIRAAT.items.filter(function (e) {
      if (!nq) return true;
      var s = state.index.surahs.filter(function (x) { return x.n === e.s; })[0];
      var nm = s ? s.name : '';
      if (nm.indexOf(nq) >= 0 || String(e.a) === nq || (String(e.s) + ':' + e.a) === nq) return true;
      if (!nqNorm) return false;
      /* بحث بالكلمة: الكلمة كما في المصحف أو إحدى القراءات — بتطبيع للبحث بس */
      return (e.i || []).some(function (g) {
        if (normAr(g.w || '').indexOf(nqNorm) >= 0) return true;
        return (g.r || []).some(function (r) { return normAr(r.t || '').indexOf(nqNorm) >= 0; });
      });
    });
    QIR_FILTERED = items;
    box.innerHTML = '<div class="qir-meta">' + ar(items.length) + ' آية فيها اختلاف في القراءات</div>' +
      items.slice(0, QIR_ROWS).map(qirRow).join('') +
      (items.length > QIR_ROWS ? '<button class="ghost-btn" id="qir-more" style="width:100%;margin:8px 0">عرض المزيد</button>' : '');
    var more = $('#qir-more');
    if (more) more.addEventListener('click', function () { QIR_ROWS += 60; renderQiraat($('#qir-search').value); });
  }
  var QIR_FILTERED = [];
  function openQiraat() {
    QIR_ROWS = 60;
    openSheet('<h3>اختلاف القراءات في الكلمة</h3>' +
      '<div class="section-sub">الكلمة كما وردت في المصحف، والقراءات التي قُرئت بها، ومن قرأ بكل قراءة</div>' +
      '<div class="search-wrap"><input id="qir-search" type="search" placeholder="اكتب كلمة أو اسم السورة أو رقم الآية" autocomplete="off"></div>' +
      '<div id="qir-list" class="qir-list"><div class="qir-meta">جارٍ تحميل بيانات القراءات…</div></div>' +
      '<div class="dua-src">المصدر: الموسوعة القرآنية quranpedia.net — خدمة «القراءات» لكل آية، إصدار ' +
      esc(QIRAAT ? QIRAAT.version : '2026-12-12') + '.</div>');
    var inp = $('#qir-search');
    inp.addEventListener('input', function () { QIR_ROWS = 60; renderQiraat(inp.value); });
    if (QIRAAT) { renderQiraat(''); return; }
    dfetch('data/qiraat.json').then(function (r) { return r.json(); }).then(function (d) {
      QIRAAT = d; renderQiraat('');
    }).catch(function () {
      var b = $('#qir-list'); if (b) b.innerHTML = '<div class="qir-meta">تعذّر تحميل بيانات القراءات. جرّب تاني.</div>';
    });
  }


  /* ---------- الوقف والابتداء ---------- */
  function openWaqf() {
    setView('waqf');
    var box = $('#waqf-body');
    if (!box) return;
    if (state.waqf) { renderWaqf(); return; }
    box.innerHTML = '<div class="about">جارٍ التحميل…</div>';
    dfetch('data/waqf.json').then(function (r) { return r.json(); }).then(function (d) {
      state.waqf = d; renderWaqf();
    }).catch(function () {
      box.innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>';
    });
  }

  function renderWaqf() {
    var box = $('#waqf-body'), d = state.waqf;
    if (!box || !d) return;
    var html = '';
    d.marks.forEach(function (m, mi) {
      html += '<div class="wq-card' + (m.name === 'الوقف اللازم' ? ' wq-lazim-on' : '') + '">' +
        '<div class="wq-top"><span class="wq-sym" title="' + esc(m.sym) + '"><span class="wq-ico" data-i="' + mi + '"></span></span>' +
        '<span class="wq-name wq-name-top">' + esc(m.name) + '</span></div>' +
        '<div class="wq-desc">' + esc(m.desc) + '</div>';
      if (m.ex) {
        html += '<div class="wq-ex">مثال: سورة ' + esc(m.ex.name) + ' · آية ' + ar(m.ex.a) +
          ' — «' + esc(m.ex.word) + '» ' +
          '<button class="btn-line wq-go" data-s="' + m.ex.s + '" data-a="' + m.ex.a + '">اذهب للآية</button></div>';
      } else {
        html += '<div class="wq-ex wq-none">العلامة «لا» مش مطبوعة في مصحف المدينة اللي بنستخدمه، فمفيش مثال ليها في النص هنا. وحكمها: الوصل واجب إلا عند الضرورة.</div>';
      }
      html += '</div>';
    });
    html += '<div class="src">المرجع: «التجويد الميسر» — مجمع الملك فهد لطباعة المصحف الشريف (كما هو منشور في دروس علامات الوقف)، ' +
      'ومقال «علامات الوقف في المصحف ومعانيها» — تجويد. وعلم الوقف والابتداء أصله في كتب: «علل الوقوف» للسجاوندي، ' +
      'و«الوقف والابتداء» لابن الأنباري، و«المكتفى في الوقف والابتدا» للداني، و«منار الهدى» للأشموني — ولم أنقل نصًّا منها هنا.</div>';
    box.innerHTML = html;
    Array.prototype.forEach.call(box.querySelectorAll('.wq-go'), function (b) {
      b.addEventListener('click', function () {
        openSurah(+b.dataset.s, +b.dataset.a);
      });
    });
  }

  function openMutun(textId, babIdx) {
    setView('mutun');
    if (!state.mutun) {
      $('#mutun-body').innerHTML = '<div class="about">جارٍ التحميل…</div>';
      dfetch('data/mutun.json').then(function (r) { return r.json(); }).then(function (d) {
        state.mutun = d;
        renderMutun(textId, babIdx);
      }).catch(function () {
        $('#mutun-body').innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>';
      });
      return;
    }
    renderMutun(textId, babIdx);
  }

  function renderMutun(textId, babIdx) {
    var box = $('#mutun-body');
    var texts = state.mutun.texts;
    if (!textId) {
      var html = '<div class="home-hero" style="padding-top:4px"><div class="hero-orn">۩</div><h1>متون التجويد</h1>' +
        '<p>النص كاملًا، بابًا بابًا</p></div>';
      texts.forEach(function (t, i) {
        html += '<button class="row" data-t="' + i + '" style="margin-bottom:8px">' +
          '<span class="name" style="font-weight:600">' + esc(t.name) + '</span>' +
          '<span class="meta">' + esc(t.author) + ' · ' + ar(t.verses.length) + ' بيتًا</span></button>';
      });
      html += '<div class="dua-src">المصدر: ويكي مصدر (ar.wikisource.org) — النص منسوخ كما هو مع ذكر رقم المراجعة.</div>';
      box.innerHTML = html;
      $$('#mutun-body .row').forEach(function (b) {
        b.addEventListener('click', function () { openMutun(texts[+b.dataset.t].id); });
      });
      return;
    }
    var t = texts.filter(function (x) { return x.id === textId; })[0];
    if (!t) { openMutun(); return; }
    if (babIdx === undefined || babIdx === null) {
      var h2 = '<div class="read-head"><div id="read-surah-name">' + esc(t.name) + '</div>' +
        '<div>' + esc(t.author) + ' · ' + esc(t.note) + '</div></div>';
      h2 += '<div class="list">';
      t.index.forEach(function (b, i) {
        h2 += '<button class="row" data-bab="' + i + '"><span class="num">' + ar(i + 1) + '</span>' +
          '<span class="name">' + esc(b.bab) + '</span><span class="meta">' + ar(b.to - b.from + 1) + ' بيت</span></button>';
      });
      h2 += '</div><div class="dua-src">' + esc(t.source) + ' — مراجعة ' + ar(t.revision) + '<br>' +
        'النص منسوخ كما هو من الصفحة، لم يُعدّل.</div>';
      h2 += '<button class="btn-line" id="mutun-back">رجوع للمتون</button>';
      box.innerHTML = h2;
      $$('#mutun-body .row[data-bab]').forEach(function (b) {
        b.addEventListener('click', function () { openMutun(t.id, +b.dataset.bab); });
      });
      $('#mutun-back').addEventListener('click', function () { openMutun(); });
      return;
    }
    var bab = t.index[babIdx];
    var verses = t.verses.filter(function (v) { return v.n >= bab.from && v.n <= bab.to; });
    var out = '<div class="read-head"><div id="read-surah-name">' + esc(bab.bab) + '</div>' +
      '<div>' + esc(t.name) + ' · أبيات ' + ar(bab.from) + '–' + ar(bab.to) + '</div></div>';
    out += '<div class="mushaf poem">';
    verses.forEach(function (v) {
      /* v296: البيت نفسه قابل للضغط، ويفتح تبويب شرحه */
      out += '<button class="bayt bayt-tap" data-bayt="' + v.n + '"><span class="bayt-no">' + ar(v.n) + '</span>' +
        '<span class="bayt-sadr">' + esc(v.s) + '</span><span class="bayt-ajuz">' + esc(v.a) + '</span>' +
        '<span class="bayt-chev">‹</span></button>';
    });
    out += '</div>';
    out += '<button class="btn-line" id="mutun-babsh">شرح الباب كامل</button>';
    var prev = babIdx > 0 ? '<button data-nav="' + (babIdx - 1) + '">الباب السابق</button>' : '<button disabled>الباب السابق</button>';
    var next = babIdx < t.index.length - 1 ? '<button data-nav="' + (babIdx + 1) + '">الباب التالي</button>' : '<button disabled>الباب التالي</button>';
    out += '<div class="read-nav">' + prev + next + '</div>';
    out += '<button class="btn-line" id="mutun-index">فهرس الأبواب</button>';
    out += '<div class="dua-src">' + esc(t.source) + ' — مراجعة ' + ar(t.revision) + '</div>';
    box.innerHTML = out;
    $$('#mutun-body [data-nav]').forEach(function (b) {
      b.addEventListener('click', function () { openMutun(t.id, +b.dataset.nav); });
    });
    $('#mutun-index').addEventListener('click', function () { openMutun(t.id); });
    var bsh = $('#mutun-babsh');
    if (bsh) bsh.addEventListener('click', function () { openBabSheet(t, bab); });
    $$('#mutun-body .bayt-tap').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = t.verses.filter(function (x) { return x.n === +b.dataset.bayt; })[0];
        if (v) openBaytSheet(t, v, bab);
      });
    });
    window.scrollTo(0, 0);
  }

  /* ---------- تبويبات شرح المتون: بيت واحد، أو الباب كامل ---------- */
  /* v440: فتح شرح بيت تحفة الأطفال من بطاقة الكلمة (البيت ١١ — الإظهار المطلق) */
  function openTuhfaBayt(n) {
    var go = function () {
      var texts = (state.mutun && state.mutun.texts) || [];
      var t = texts.filter(function (x) { return x.id === 'tuhfa'; })[0] || texts[0];
      if (!t) return;
      var v = (t.verses || []).filter(function (x) { return x.n === n; })[0];
      if (!v) return;
      var bab = { bab: v.b || 'النون الساكنة والتنوين', from: 7, to: 16, sh: null };
      openBaytSheet(t, v, bab);
    };
    if (state.mutun) { go(); return; }
    dfetch('data/mutun.json').then(function (r) { return r.json(); }).then(function (d) { state.mutun = d; go(); }).catch(function () { });
  }

  function openBaytSheet(t, v, bab) {
    var html = '<h3>شرح البيت ' + ar(v.n) + '</h3>' +
      '<div class="section-sub">' + esc(t.name) + ' · ' + esc(bab.bab) + '</div>' +
      '<div class="sh-bayt"><div>' + esc(v.s) + '</div><div>' + esc(v.a) + '</div></div>';
    html += v.sh
      ? '<div class="sh-body">' + esc(v.sh) + '</div>'
      : '<div class="sh-body sh-pending">الشرح قيد المراجعة — لسه ما تحقّقناهوش، فمش بنكتب تخمين.</div>';
    html += '<button class="btn-line" id="sh-bab-btn" style="margin-top:12px">شرح الباب كامل</button>';
    openSheet(html);
    var b = $('#sh-bab-btn');
    if (b) b.addEventListener('click', function () { openBabSheet(t, bab); });
  }
  function openBabSheet(t, bab) {
    var html = '<h3>' + esc(bab.bab) + '</h3>' +
      '<div class="section-sub">' + esc(t.name) + ' · أبيات ' + ar(bab.from) + '–' + ar(bab.to) + '</div>';
    if (bab.sh && bab.sh.length) {
      html += '<div class="sh-body">' + bab.sh.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div>';
    } else {
      html += '<div class="sh-body sh-pending">شرح الباب قيد المراجعة — لسه ما تحقّقناهوش.</div>';
    }
    openSheet(html);
  }

  /* ---------- وضع صور صفحات المصحف (604 صفحة) ---------- */
  var PAGES_CACHE = 'mushaf-pages-v1';
  function pageUrl(n) {
    return 'https://cdn.jsdelivr.net/gh/SakinaDevGroup/mushaf-madani-cdn@main/light/p' + n + '.png';
  }
  function pageInfo(n) {
    var P = state.index && state.index.pages;
    if (!P) return null;
    for (var i = P.length - 1; i >= 0; i--) { if (P[i].p <= n) return P[i]; }
    return P[0];
  }
  function juzOfPage(n) {
    var J = state.index && state.index.juz;
    if (!J) return null;
    var j = null;
    for (var i = 0; i < J.length; i++) { if (J[i].page <= n) j = J[i]; }
    return j ? j.n : null;
  }
  /* أسماء السور اللي ليها نص في الصفحة: السورة المستمرة + اللي بادئة فيها */
  /* آخر صفحة لكل سورة، محسوبة من مواضع بدايات السور في المصحف (مش بحدس) */
  var SURAH_END_PAGE = null;
  function surahEndPages() {
    if (SURAH_END_PAGE) return SURAH_END_PAGE;
    var S = state.index && state.index.surahs, P = state.index && state.index.pages;
    if (!S || !P) return {};
    var firstPageOfSurah = {};
    S.forEach(function (s) { firstPageOfSurah[s.n] = s.page; });
    var end = {};
    S.forEach(function (s, i) {
      var next = S[i + 1];
      if (!next) { end[s.n] = P[P.length - 1].p; return; }
      var q = next.page;
      var startAyahOnQ = P.filter(function (x) { return x.p === q; })[0];
      /* لو الصفحة q بتبدأ بالسورة اللي بعدها من أول آية، فالسورة دي خلصت على q-1 */
      end[s.n] = (startAyahOnQ && startAyahOnQ.s === next.n && startAyahOnQ.a === 1) ? (q - 1) : q;
    });
    SURAH_END_PAGE = end;
    return end;
  }
  function pageSurahNames(n) {
    var S = state.index && state.index.surahs;
    if (!S) return [];
    var ends = surahEndPages(), names = [];
    S.forEach(function (s) { if (ends[s.n] === n && s.page < n) names.push(s.name); });
    S.forEach(function (s) { if (s.page === n) names.push(s.name); });
    if (!names.length) {
      var carry = null;
      S.forEach(function (s) { if (s.page <= n) carry = s; });
      if (carry) names.push(carry.name);
    }
    return names;
  }

  function surahName(n) {
    var pi = pageInfo(n);
    var S = state.index && state.index.surahs;
    if (!pi || !S) return '';
    var s = S.filter(function (x) { return x.n === pi.s; })[0];
    return s ? s.name : '';
  }
  function loadPageImage(n, img) {
    var url = pageUrl(n);
    var fromCache = (window.caches && caches.open(PAGES_CACHE))
      ? caches.open(PAGES_CACHE).then(function (c) { return c.match(url); }).catch(function () { return null; })
      : Promise.resolve(null);
    fromCache.then(function (hit) {
      if (hit) return hit.blob();
      return dfetch(url).then(function (r) {
        if (!r.ok) throw new Error('pg');
        var cp = r.clone();
        if (window.caches) caches.open(PAGES_CACHE).then(function (c) { c.put(url, cp); }).catch(function () { });
        return r.blob();
      });
    }).then(function (b) {
      if (!img) return;
      img.src = URL.createObjectURL(b);
      img.classList.add('on');
    }).catch(function () {
      if (img) { img.alt = 'الصفحة مش متاحة دلوقتي — محتاجة إنترنت أول مرة'; }
    });
  }
  function preloadPage(n) {
    if (n < 1 || n > 604) return;
    var url = pageUrl(n);
    if (!window.caches) { var i = new Image(); i.src = url; return; }
    caches.open(PAGES_CACHE).then(function (c) {
      return c.match(url).then(function (hit) {
        if (hit) return;
        return dfetch(url).then(function (r) { if (r.ok) c.put(url, r.clone()); }).catch(function () { });
      });
    }).catch(function () { });
  }
  /* ---------- عارض صفحات المصحف: تقليب متابع للإصبع (v429) ---------- */
  var pgv = { built: false, n: 0, busy: false, drag: null, slide: null, urls: {}, pending: {} };

  /* تحميل صورة صفحة (من الكاش أو الشبكة) وإرجاع objectURL جاهز للعرض — مع decode قبل العرض */
  function pgLoad(n) {
    n = Math.max(1, Math.min(604, n | 0));
    if (pgv.urls[n]) return Promise.resolve(pgv.urls[n]);
    if (pgv.pending[n]) return pgv.pending[n];
    var url = pageUrl(n);
    var p = (window.caches && caches.open(PAGES_CACHE)
      ? caches.open(PAGES_CACHE).then(function (c) { return c.match(url); }).catch(function () { return null; })
      : Promise.resolve(null))
      .then(function (hit) {
        if (hit) return hit.blob();
        return dfetch(url).then(function (r) {
          if (!r.ok) throw new Error('pg');
          var cp = r.clone();
          if (window.caches) caches.open(PAGES_CACHE).then(function (c) { c.put(url, cp); }).catch(function () { });
          return r.blob();
        });
      })
      .then(function (b) {
        var u = URL.createObjectURL(b);
        pgv.urls[n] = u;
        delete pgv.pending[n];
        var im = new Image();
        im.src = u;
        var dec = (im.decode ? im.decode() : Promise.resolve());
        return dec.catch(function () { }).then(function () { return u; });
      })
      .catch(function () { delete pgv.pending[n]; return null; });
    pgv.pending[n] = p;
    return p;
  }
  /* بنحتفظ بـ٧ صفحات حوالين الحالية وبنسيب الباقي */
  function pgTrim() {
    var keep = {};
    for (var k = -3; k <= 3; k++) { var x = pgv.n + k; if (x >= 1 && x <= 604) keep[x] = 1; }
    Object.keys(pgv.urls).forEach(function (n) {
      if (!keep[+n]) { try { URL.revokeObjectURL(pgv.urls[n]); } catch (e) { } delete pgv.urls[+n]; }
    });
  }
  function pgPredfetch(n) {
    if (n < 1 || n > 604) return;
    if (pgv.urls[n] || pgv.pending[n]) return;
    pgLoad(n).catch(function () { });
  }
  function pgShow(slot, n) {
    if (!slot) return;
    var img = slot.querySelector('img');
    if (!img) return;
    pgLoad(n).then(function (u) {
      if (!u) { img.alt = 'الصفحة مش متاحة دلوقتي — محتاجة إنترنت أول مرة'; return; }
      if (img.getAttribute('src') !== u) img.src = u;
      img.alt = 'صفحة ' + ar(n) + ' من مصف المدينة';
      slot.style.visibility = 'visible';
    });
  }
  function pgBuild() {
    var box = $('#pageview');
    if (!box) return;
    box.innerHTML =
      '<div class="pgstage" id="pgstage">' +
        '<div class="pgslot" id="pgslotA"><img class="pgimg" alt=""></div>' +
        '<div class="pgslot" id="pgslotB"><img class="pgimg" alt=""></div>' +
      '</div>' +
      '<div class="pgjump"><label>انتقل لصفحة: <input id="pg-input" type="number" min="1" max="604" inputmode="numeric" value="1"></label>' +
      '<button class="btn-line" id="pg-go">اذهب</button></div>';
    var goBtn = $('#pg-go');
    if (goBtn) goBtn.addEventListener('click', function () {
      var v = +($('#pg-input') || {}).value;
      if (v >= 1 && v <= 604) { renderPageView(v); window.scrollTo(0, 0); }
    });
    pgBindGestures();
    pgv.built = true;
  }
  function pgAttachMap(n) {
    var slot = $('#pgslotA');
    if (!slot) return;
    var old = slot.querySelectorAll('.pgmap');
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
    var img = slot.querySelector('img');
    if (img && img.complete && img.naturalWidth) attachPageMap(n, img, slot);
    else if (img) img.addEventListener('load', function once() { img.removeEventListener('load', once); attachPageMap(n, img, slot); });
  }
  /* v430: وضع الصفحات كان بيسجّل رقم الصفحة بس، فكارت «متابعة القراءة» والعلامة كانوا على موضع نص قديم */
  function pgSavePos(n) {
    var it = pageInfo(n);
    if (!it || !it.s) return;
    savePos(it.s, it.a || 1, n);
    write('lastImgPage', n);
  }
  function pgCommit(n) {
    var A = $('#pgslotA'), B = $('#pgslotB');
    if (!A || !B) return;
    A.style.transition = 'none'; B.style.transition = 'none';
    A.style.transform = 'translate3d(0,0,0)';
    B.style.transform = 'translate3d(0,0,0)';
    B.style.visibility = 'hidden';
    pgv.n = n;
    state.page = n;
    write('lastImgPage', n);
    pgShow(A, n);
    syncPageHead(n);
    syncBmkBtn();
    pgAttachMap(n);
    pgSavePos(n);
    pgPredfetch(n + 1); pgPredfetch(n - 1); pgPredfetch(n + 2);
    setTimeout(pgTrim, 800);
    pgv.busy = false;
  }
  function pgSlideStart(axis, dx, dy) {
    var dir = (axis === 'x') ? (dx > 0 ? 1 : -1) : (dy < 0 ? 1 : -1);   /* رأسي: لفوق = التالية، لتحت = السابقة */
    var target = pgv.n + dir;
    if (target < 1 || target > 604) return false;
    var stage = $('#pgstage'), A = $('#pgslotA'), B = $('#pgslotB');
    if (!stage || !A || !B) return false;
    var size = axis === 'x' ? stage.clientWidth : stage.clientHeight;
    /* الصفحة الجاية بتدخل من الجهة المقابلة لاتجاه حركة المحتوى */
    var entry = (axis === 'x') ? (dir > 0 ? -size : size) : (dir > 0 ? size : -size);
    pgv.slide = { axis: axis, dir: dir, target: target, size: size, entry: entry };
    A.style.transition = 'none'; B.style.transition = 'none';
    A.style.willChange = 'transform'; B.style.willChange = 'transform';
    pgShow(B, target);
    B.style.transform = (axis === 'x') ? 'translate3d(' + entry + 'px,0,0)' : 'translate3d(0,' + entry + 'px,0)';
    B.style.visibility = 'visible';
    return true;
  }
  function pgSlideMove(dx, dy) {
    var s = pgv.slide; if (!s) return;
    var A = $('#pgslotA'), B = $('#pgslotB');
    var d = (s.axis === 'x') ? dx : dy;
    /* مقاومة بسيطة لو حاول يسحب في اتجاه مفيش فيه صفحة (مش بيحصل هنا) */
    if (s.axis === 'x') {
      A.style.transform = 'translate3d(' + d + 'px,0,0)';
      B.style.transform = 'translate3d(' + (s.entry + d) + 'px,0,0)';
    } else {
      A.style.transform = 'translate3d(0,' + d + 'px,0)';
      B.style.transform = 'translate3d(0,' + (s.entry + d) + 'px,0)';
    }
  }
  function pgSlideEnd(goOn) {
    var s = pgv.slide; if (!s) return;
    pgv.slide = null;
    var A = $('#pgslotA'), B = $('#pgslotB');
    var far = (s.axis === 'x') ? (s.dir > 0 ? s.size : -s.size) : (s.dir > 0 ? -s.size : s.size);
    var dur = goOn ? 180 : 150;
    var ease = 'cubic-bezier(.22,.61,.36,1)';
    A.style.transition = 'transform ' + dur + 'ms ' + ease;
    B.style.transition = 'transform ' + dur + 'ms ' + ease;
    if (goOn) {
      A.style.transform = (s.axis === 'x') ? 'translate3d(' + far + 'px,0,0)' : 'translate3d(0,' + far + 'px,0)';
      B.style.transform = 'translate3d(0,0,0)';
      pgv.busy = true;
      setTimeout(function () { pgCommit(s.target); }, dur + 10);
    } else {
      A.style.transform = 'translate3d(0,0,0)';
      B.style.transform = (s.axis === 'x') ? 'translate3d(' + s.entry + 'px,0,0)' : 'translate3d(0,' + s.entry + 'px,0)';
      setTimeout(function () { B.style.visibility = 'hidden'; }, dur + 10);
    }
  }
  function pgBindGestures() {
    /* v447: الإيماءة بتتسمع على عارض الصفحة كله (مش المسرح بس) — عشان السحب من تحت
       أو من حواف الصفحة يشتغل برضه. عناصر التحكم (رقم الصفحة والأزرار) مستثناة. */
    var stage = $('#pageview') || $('#pgstage');
    if (!stage) return;
    var d = null;
    var isCtrl = function (t) { return !!(t && t.closest && t.closest('.pgjump, input, select, textarea')); };
    stage.addEventListener('pointerdown', function (e) {
      if (pgv.busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (isCtrl(e.target)) return;
      d = { x0: e.clientX, y0: e.clientY, t0: Date.now(), axis: null, dx: 0, dy: 0, id: e.pointerId };
      try { stage.setPointerCapture(e.pointerId); } catch (err) { }
    });
    stage.addEventListener('pointermove', function (e) {
      if (!d || e.pointerId !== d.id) return;
      var dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.axis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        d.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        if (!pgSlideStart(d.axis, dx, dy)) { d = null; return; }
      }
      d.dx = dx; d.dy = dy;
      if (e.cancelable) e.preventDefault();
      pgSlideMove(dx, dy);
    }, { passive: false });
    var finish = function (e) {
      if (!d || (e && e.pointerId !== undefined && e.pointerId !== d.id)) return;
      var dd = d; d = null;
      if (!dd.axis) return;
      if (Math.abs(dd.dx) >= 10 || Math.abs(dd.dy) >= 10) state.pgSwipedAt = Date.now();
      var s = pgv.slide;
      if (!s) return;
      var dt = Math.max(1, Date.now() - dd.t0);
      var delta = Math.abs(s.axis === 'x' ? dd.dx : dd.dy);
      var v = delta / dt;                       /* px/ms */
      /* v447: الرأسي أسهل شوية من الأفقي (السحب لتحت/فوق = تقليب صفحة)، والأفقي زي ما هو */
      var goOn = s.axis === 'y' ? (delta > s.size * 0.09 || v > 0.25) : (delta > s.size * 0.16 || v > 0.35);
      pgSlideEnd(goOn);
    };
    stage.addEventListener('pointerup', finish);
    stage.addEventListener('pointercancel', function (e) { if (d) { var dd = d; d = null; if (dd.axis) pgSlideEnd(false); } });
    stage.addEventListener('pointerleave', function (e) { if (d && e.pointerType === 'mouse') finish(e); });
  }
  function renderPageView(n, dir) {
    var box = $('#pageview');
    if (!box) return;
    if (!pgv.built) pgBuild();
    n = Math.max(1, Math.min(604, n | 0 || 1));
    if (pgv.busy) return;
    state.page = n;
    write('lastImgPage', n);
    syncPageHead(n);
    syncBmkBtn();
    var A = $('#pgslotA'), B = $('#pgslotB');
    if (B) { B.style.transition = 'none'; B.style.transform = 'translate3d(0,0,0)'; B.style.visibility = 'hidden'; }
    if (A) { A.style.transition = 'none'; A.style.transform = 'translate3d(0,0,0)'; }
    pgv.n = n;
    pgShow(A, n);
    pgAttachMap(n);
    pgSavePos(n);
    pgPredfetch(n + 1); pgPredfetch(n - 1); pgPredfetch(n + 2);
    setTimeout(pgTrim, 800);
    var inp = $('#pg-input'); if (inp) inp.value = n;
  }
  /* ---------- العلامات المرجعية للمصحف ---------- */
  function bmkPages() {
    var a = read('bmkPages', []);
    if (!Array.isArray(a)) return [];
    return a.filter(function (x) { return x && x.p >= 1 && x.p <= 604; })
      .sort(function (x, y) { return x.p - y.p; });
  }
  function bmkWrite(a) {
    write('bmkPages', a.slice().sort(function (x, y) { return x.p - y.p; }));
    renderBmkSub();
    syncBmkBtn();
  }
  function isBmk(p) { return bmkPages().some(function (x) { return x.p === p; }); }
  function toggleBmk(p) {
    p = Math.max(1, Math.min(604, p | 0 || 1));
    var a = bmkPages(), i = -1;
    a.forEach(function (x, k) { if (x.p === p) i = k; });
    var added;
    if (i >= 0) { a.splice(i, 1); added = false; }
    else { a.push({ p: p, t: Date.now() }); added = true; }
    bmkWrite(a);
    return added;
  }
  /* صفحة الآية: آخر صفحة تبدأ عندها أو قبلها (s,a) في جدول صفحات المصحف */
  function pageOfAyah(s, a) {
    var P = (state.index && state.index.pages) || [];
    var best = 1;
    P.forEach(function (x) { if (x.s < s || (x.s === s && x.a <= a)) best = x.p; });
    return best;
  }
  /* الصفحة اللي المستخدم واقف عليها دلوقتي — صور أو نص */
  function bmkCurPage() {
    if (state.settings.viewer === 'image') return state.page || read('lastImgPage', 1) || 1;
    if (state.surah) {
      var a = (state.last && state.last.s === state.surah.n) ? (state.last.a || 1) : 1;
      return pageOfAyah(state.surah.n, a);
    }
    return read('lastImgPage', 1) || 1;
  }
  function bmkLabel(p) {
    var jz = juzOfPage(p), sn = surahName(p);
    var parts = [];
    if (sn) parts.push('سورة ' + sn);
    if (jz) parts.push('الجزء ' + ar(jz));
    return parts.join(' · ');
  }
  function renderBmkSub() {
    var el = $('#bmk-sub');
    if (!el) return;
    var n = bmkPages().length;
    el.textContent = n ? (ar(n) + (n === 1 ? ' صفحة محفوظة' : ' صفحات محفوظة') + ' — اضغط للفتح والانتقال')
      : 'الصفحات المحفوظة — تحفظ وترجع لأي صفحة';
  }
  /* أيقونة العلامة في الشريط العلوي: تظهر في القراءة فقط، وبتتعلّم على الصفحة الحالية */
  function syncBmkBtn() {
    var b = $('#btn-bmk');
    if (!b) return;
    var p = bmkCurPage();
    var on = isBmk(p);
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.title = on ? ('إزالة العلامة من صفحة ' + ar(p)) : ('علامة مرجعية على صفحة ' + ar(p));
    b.setAttribute('aria-label', b.title);
  }
  function openBookmarks() {
    if (!state.index) return;
    var cur = bmkCurPage(), on = isBmk(cur), list = bmkPages();
    var html = '<h3>العلامات المرجعية</h3>' +
      '<div class="section-sub">علامة على صفحة من المصحف: تحفظها وترجع لها في أي وقت، وتشيل اللي مش محتاجه.</div>' +
      '<button class="bmk-save' + (on ? ' on' : '') + '" id="bmk-save" type="button">' +
      '<span class="bmk-star">' + (on ? '★' : '☆') + '</span>' +
      '<span class="bmk-save-t"><b>' + (on ? 'الصفحة دي محفوظة — اضغط للإزالة' : 'احفظ الصفحة اللي أنا فيها') + '</b>' +
      '<span>صفحة ' + ar(cur) + (bmkLabel(cur) ? ' · ' + esc(bmkLabel(cur)) : '') + '</span></span>' +
      '</button>';
    if (!list.length) {
      html += '<div class="about">مفيش صفحات محفوظة لسه. اضغط الزر اللي فوق تحفظ الصفحة اللي أنت فيها.</div>';
    }
    list.forEach(function (it) {
      html += '<div class="my-az-row"><button class="row" type="button" data-bmk="' + it.p + '">' +
        '<span class="row-t"><b>صفحة ' + ar(it.p) + '</b><span>' + esc(bmkLabel(it.p)) + '</span></span>' +
        '<span class="row-c">‹</span></button>' +
        '<button class="mini-btn danger" type="button" data-bmk-del="' + it.p + '" aria-label="حذف صفحة ' + ar(it.p) + '">حذف</button></div>';
    });
    if (list.length) html += '<div class="dua-src">العلامة محفوظة على الجهاز ده لوحده، وباقية بعد ما تقفل التطبيق.</div>';
    openSheet(html);
    var sv = $('#sheet-body #bmk-save');
    if (sv) sv.addEventListener('click', function () { toggleBmk(cur); openBookmarks(); });
    $$('#sheet-body [data-bmk]').forEach(function (b) {
      b.addEventListener('click', function () {
        var pg = +b.dataset.bmk;
        closeSheet();
        setTimeout(function () { tbGoPage(pg); }, 160);
      });
    });
    $$('#sheet-body [data-bmk-del]').forEach(function (b) {
      b.addEventListener('click', function () { toggleBmk(+b.dataset.bmkDel); openBookmarks(); });
    });
  }

  /* مزامنة العنوان العلوي مع صفحة الصور المعروضة */

  /* ---------- «فيها وجهان»: مواضع جواز الترقيق والتفخيم ---------- */
  /* المواضع من درس «جواز الوجهين في الراء» (hafs.io) — أمثلته: فِرْق، مِصْر، الْقِطْر، يَسْر، فَأَسْرِ */
  var FACEYN = null;
  function faceynMap() {
    if (FACEYN) return FACEYN;
    FACEYN = {};
    (state.faceyn || []).forEach(function (x) { FACEYN[x.s + ':' + x.a + ':' + x.w] = x.k; });
    return FACEYN;
  }
  function faceynOf(sn, an, wi) {
    var m = faceynMap();
    return m[sn + ':' + an + ':' + wi] || '';
  }
  var FACEYN_DOC = {
    'فرق': { t: 'فِرْقٍ', d: 'الراء ساكنة قبلها كسرة أصلية، وبعدها في الكلمة حرف استعلاء مكسور (الطاء في «كَٱلطَّوْدِ») — فاجتمع سبب الترقيق وسبب التفخيم.', p: 'الترقيق أولى وصلاً، والتفخيم أولى وقفًا؛ ومن رقّق وصلاً استوى له الوجهان وقفًا إلا إن وقف بالروم فيتعيّن الترقيق.' },
    'مصر': { t: 'مِصْرَ', d: 'الراء بعد كسرة، والكلمة ليست فيها حروف استعلاء تمنع الترقيق، فاجتمع السببان.', p: 'التفخيم أولى فيها.' },
    'قطر': { t: 'ٱلْقِطْرِ', d: 'الراء مكسورة وصلاً بعد طاء ساكنة قبلها كسرة، ففيها سببان.', p: 'الترقيق أولى فيها.' },
    'يسر': { t: 'يَسْرِ', d: 'الراء ساكنة لأجل الوقف قبلها ساكن ليس من حروف العلة ولا الاستعلاء وقبله فتح، وهي مكسورة في الوصل.', p: 'الترقيق أولى.' },
    'اسر': { t: 'فَأَسْرِ', d: 'الراء ساكنة لأجل الوقف قبلها ساكن ليس من حروف العلة ولا الاستعلاء وقبله فتح، وهي مكسورة في الوصل.', p: 'الترقيق أولى.' }
  };
  /* ---------- طبقة الكلمات فوق صور الصفحات: ضغطة على الكلمة تفتح معناها وحكمها ---------- */
  /* نعيد استخدام نفس منطق بناء الكلمة في وضع النص (buildAyah) عشان الأحكام تطلع متطابقة */
  function wordRuleKeys(a, sn, wi) {
    var was = state.settings.tajweed;
    state.settings.tajweed = true;
    var el;
    try { el = buildAyah(a, sn); } finally { state.settings.tajweed = was; }
    var ws = el.querySelectorAll('.word');
    var w = ws[wi];
    if (!w) return { tj: [], tjn: '' };
    return { tj: (w.dataset.tj || '').split(' ').filter(Boolean), tjn: w.dataset.tjn || '' };
  }
  /* خطاف تدقيق: أحكام كلمة من رقم السورة والآية وترتيب الكلمة (0-based) */
  window.__wr = function (sn, an, wi) {
    return surahData(sn).then(function (d) {
      var ay = (d.ayahs || []).filter(function (x) { return x.n === an; })[0];
      if (!ay) return 'no-ayah';
      var k = wordRuleKeys(ay, sn, wi);
      return JSON.stringify({ word: (ay.t || '').split(' ')[wi], tj: k.tj, tjn: k.tjn ? 'yes' : '' });
    });
  };
  function attachPageMap(n, img, wrap) {
    if (!img || !wrap) return;
    var layer = document.createElement('div');
    layer.className = 'pgmap';
    wrap.appendChild(layer);
    var boxes = null;
    var draw = function () {
      if (!boxes) return;
      var iw = img.naturalWidth, ih = img.naturalHeight;
      if (!iw || !ih) return;
      var wr = wrap.getBoundingClientRect(), ir = img.getBoundingClientRect();
      if (!ir.width || !ir.height) return;
      var sc = Math.min(ir.width / iw, ir.height / ih);
      var offX = (ir.width - iw * sc) / 2, offY = (ir.height - ih * sc) / 2;
      layer.style.left = Math.round(ir.left - wr.left) + 'px';
      layer.style.top = Math.round(ir.top - wr.top) + 'px';
      layer.style.width = Math.round(ir.width) + 'px';
      layer.style.height = Math.round(ir.height) + 'px';
      var html = '';
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        if (!b || !b[0]) continue;                      /* 0 = علامة زخرفية مش كلمة */
        html += '<button class="pgtap" data-s="' + b[0] + '" data-a="' + b[1] + '" data-w="' + b[2] + '"' +
          ' style="left:' + (offX + b[3] * sc).toFixed(1) + 'px;top:' + (offY + b[4] * sc).toFixed(1) +
          'px;width:' + (b[5] * sc).toFixed(1) + 'px;height:' + (b[6] * sc).toFixed(1) + 'px"' +
          ' aria-label="كلمة ' + b[2] + ' من الآية ' + b[1] + '"></button>';
      }
      layer.innerHTML = html;
    };
    dfetch('data/pg/' + n + '.json').then(function (r) { return r.json(); }).then(function (d) {
      boxes = d; draw();
    }).catch(function () { });
    if (img.complete) setTimeout(draw, 30); else img.addEventListener('load', draw);
    /* الصورة بتتحمّل من الكاش بعد لحظة، ومقاسها بيتغيّر — نعيد الرسم مع كل تغيّر مقاس */
    if (window.ResizeObserver) { try { new ResizeObserver(function () { draw(); }).observe(img); } catch (e) { } }
    [150, 500, 1200, 2400].forEach(function (ms) { setTimeout(draw, ms); });
    window.addEventListener('resize', function () { fitQuizRun(); });
    window.addEventListener('resize', function () { setTimeout(draw, 120); });
    window.addEventListener('orientationchange', function () { setTimeout(draw, 250); });
    layer.addEventListener('click', function (e) {
      var t = e.target.closest('.pgtap');
      if (!t) return;
      if (Date.now() - (state.pgSwipedAt || 0) < 350) return;   /* كان سحب تقليب مش ضغطة */
      var sn = +t.dataset.s, an = +t.dataset.a, wi = +t.dataset.w - 1;
      surahData(sn).then(function (d) {
        var ay = (d.ayahs || []).filter(function (x) { return x.n === an; })[0];
        if (!ay) return;
        var k = wordRuleKeys(ay, sn, wi);
        openWord(sn, an, wi, k.tj, k.tjn);
      });
    });
  }

  /* ---------- عنوان الشريط العلوي: الجزء يمين، الصفحة وسط، السورة شمال ---------- */
  function setTopbarMushaf(jz, pg, names) {
    var t = $('#topbar-title'); if (!t) return;
    var label = names || '';
    /* القاعدة المتفق عليها: اسم سورة أول آية في الصفحة فقط (مش اسمين) */
    if (label.indexOf(' · ') > 0) label = label.split(' · ')[0];
    var key = (jz || '') + '|' + (pg || '') + '|' + label;
    if (t.dataset.k === key) return;
    t.dataset.k = key;
    t.classList.add('tb-mushaf');
    t.innerHTML =
      '<button class="tb-juz" data-tbp="juz" aria-label="اختيار الجزء">' + (jz ? 'الجزء ' + ar(jz) : '') + '</button>' +
      '<button class="tb-surah" data-tbp="surah" aria-label="اختيار السورة">' + (label ? 'سورة ' + esc(label) : '') + '</button>' +
      '<button class="tb-pg" data-tbp="page" aria-label="اختيار الصفحة">' + (pg ? 'صفحة ' + ar(pg) : '') + '</button>';
    $$('#topbar-title [data-tbp]').forEach(function (b) {
      b.addEventListener('click', function () { openTbPicker(b.dataset.tbp); });
    });
  }

  /* ---------- قوايم الشريط العلوي: الجزء / السورة / الصفحة ---------- */
  function tbGoPage(pg) {
    pg = Math.max(1, Math.min(604, pg | 0));
    if (state.settings.viewer === 'image') { openPageViewer(pg); }
    else {
      var pi = pageInfo(pg);
      if (pi) openSurah(pi.s, pi.a);
    }
    setTimeout(function () { syncReadHead(); }, 200);
  }
  function openTbPicker(kind) {
    if (!state.index) return;
    var curJuz = juzOfPage(state.page || state.headPage || (state.surah ? state.surah.page || 1 : 1));
    var curPage = state.page || state.headPage || 1;
    var curPageForS = state.page || state.headPage || (state.surah ? state.surah.page || 1 : 1);
    var piS = pageInfo(curPageForS);
    var curSurah = (piS && piS.s) ? piS.s : (state.surah ? state.surah.n : null);
    var html = '';
    if (kind === 'juz') {
      html = '<h3>الأجزاء</h3><div class="section-sub">30 جزءًا · اختر الجزء للانتقال لأول صفحة فيه</div><div class="tb-list">';
      state.index.juz.slice().sort(function (x, y) { return x.n - y.n; }).forEach(function (j) {
        html += '<button class="tb-row' + (j.n === curJuz ? ' on' : '') + '" data-jump="' + j.page + '">' +
          '<span class="tb-row-t">الجزء ' + ar(j.n) + '</span>' +
          '<span class="tb-row-s">يبدأ من صفحة ' + ar(j.page) + ' · سورة ' + esc((state.index.surahs[j.s - 1] || {}).name || '') + '</span></button>';
      });
      html += '</div>';
    } else if (kind === 'surah') {
      html = '<h3>السور</h3><div class="section-sub">114 سورة · اختر السورة للانتقال لأولها</div><div class="tb-list">';
      state.index.surahs.forEach(function (s) {
        html += '<button class="tb-row' + (s.n === curSurah ? ' on' : '') + '" data-surah="' + s.n + '">' +
          '<span class="tb-row-t">' + ar(s.n) + '. سورة ' + esc(s.name) + '</span>' +
          '<span class="tb-row-s">تبدأ في صفحة ' + ar(s.page) + '</span></button>';
      });
      html += '</div>';
    } else {
      html = '<h3>الصفحة</h3><div class="section-sub">أدخل رقم صفحة من 1 إلى 604</div>' +
        '<div class="tb-pgwrap"><input id="tb-pgin" type="number" min="1" max="604" inputmode="numeric" value="' + ar(curPage) + '">' +
        '<button class="btn-primary" id="tb-pggo">انتقال</button></div>' +
        '<input id="tb-pgrange" class="tb-range" type="range" min="1" max="604" value="' + curPage + '">' +
        '<div class="tb-rangeinfo"><span>1</span><span id="tb-pglabel">صفحة ' + ar(curPage) + '</span><span>604</span></div>';
    }
    openSheet(html);
    $$('#sheet-body .tb-row').forEach(function (r) {
      r.addEventListener('click', function () {
        if (r.dataset.surah) { closeSheet(); openSurah(+r.dataset.surah); }
        else { closeSheet(); tbGoPage(+r.dataset.jump); }
        setTimeout(function () { syncReadHead(); }, 300);
      });
    });
    if (kind === 'page') {
      var inp = $('#tb-pgin'), rng = $('#tb-pgrange'), lab = $('#tb-pglabel');
      var apply = function (v) {
        v = Math.max(1, Math.min(604, +v || 1));
        closeSheet(); tbGoPage(v);
        setTimeout(function () { syncReadHead(); }, 300);
      };
      if (rng) rng.addEventListener('input', function () { if (lab) lab.textContent = 'صفحة ' + ar(rng.value); if (inp) inp.value = rng.value; });
      if (rng) rng.addEventListener('change', function () { apply(rng.value); });
      var gb = $('#tb-pggo');
      if (gb) gb.addEventListener('click', function () {
        var v = +inp.value;
        if (!(v >= 1 && v <= 604)) { inp.value = curPage; inp.classList.add('bad'); setTimeout(function () { inp.classList.remove('bad'); }, 700); return; }
        apply(v);
      });
    }
  }
  function clearTopbarMushaf() {
    var t = $('#topbar-title'); if (!t) return;
    if (!t.classList.contains('tb-mushaf')) return;
    t.classList.remove('tb-mushaf'); t.dataset.k = '';
    t.textContent = 'الذكر الحكيم';
  }
  function syncPageHead(n) {
    if (!state.index) return;
    var pn = pageSurahNames(n), jz = juzOfPage(n), sn = surahName(n);
    setTopbarMushaf(jz, n, pn.length ? pn.join(' · ') : sn);
    var hdName = $('#read-surah-name'), hdMeta = $('#read-surah-meta');
    if (hdName) hdName.textContent = pn.length ? ('سورة ' + pn.join(' · ')) : (sn ? 'سورة ' + sn : '');
    if (hdMeta) hdMeta.textContent = (jz ? 'الجزء ' + ar(jz) : '');
  }

  /* خطاف تدقيق: يعرض نص الهامش لصفحة معيّنة بدون تنقّل (يُستخدم في اختبار المطابقة) */
  /* خطاف اختبار آلي: الانتقال لأي موضع بنفس دالة التطبيق */
  window.__nav = function (s, a) { openSurah(s, a || 1); };
  window.__navPos = function () {
    var as = $$('#mushaf .ayah'); var tb = document.querySelector('header');
    var t = tb ? tb.getBoundingClientRect().bottom : 0, first = null;
    for (var i = 0; i < as.length; i++) {
      var rs = as[i].getClientRects();
      var ft = rs.length ? rs[0].top : as[i].getBoundingClientRect().top;
      if (ft >= t - 2) { first = as[i]; break; }
    }
    if (!first) first = as[as.length - 1];
    return {
      title: ($('#topbar-title') || {}).innerText ? $('#topbar-title').innerText.replace(/\n/g, ' ') : '',
      surah: ($('#read-surah-name') || {}).textContent || '',
      meta: ($('#read-surah-meta') || {}).textContent || '',
      page: ($('#read-page-num') || {}).textContent || '',
      firstAyah: first ? +first.dataset.a : 0,
      bismillah: !!document.querySelector('.bismillah'),
      ayahs: as.length, y: Math.round(window.scrollY)
    };
  };
  window.__mh = function (n) { syncPageHead(n); var h = $('#read-head'); return h ? h.innerText.replace(/\n/g, ' | ') : ''; };
  window.__mhText = function () { syncReadHead(); var h = $('#read-head'); return h ? h.innerText.replace(/\n/g, ' | ') : ''; };

  function openPageViewer(n) {
    setView('read');
    document.body.classList.add('pgmode');
    var mv = $('#mushaf');
    if (mv) mv.hidden = true;
    var pv = $('#pageview');
    if (pv) pv.hidden = false;
    renderPageView(n || 1);
  }

  /* ---------- مخارج الحروف وصفاتها ---------- */
  var mjSel = { area: 'jawf', m: null, l: null };

  function openMakharij() {
    setView('makharij');
    if (state.makharij) { renderMakharij(); return; }
    $('#makharij-body').innerHTML = '<div class="about">جارٍ التحميل…</div>';
    dfetch('data/makharij.json').then(function (r) { return r.json(); }).then(function (d) {
      state.makharij = d;
      renderMakharij();
    }).catch(function () {
      $('#makharij-body').innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>';
    });
  }

  function mjPlay(s, a) {
    stopAudio();
    if (!audioEl) { audioEl = new Audio(); audioEl.preload = 'none'; }
    audioEl.src = ayahUrl(s, a);
    audioEl.play();
  }

  /* مواضع الحروف على التشريح — مقطع جانبي للرأس (الرسم من عندنا على اصطلاح كتب التجويد) */
  var MJ_LET_POS = {
    'ء': [218, 244], 'ه': [218, 228], 'ع': [216, 212], 'ح': [216, 196], 'غ': [216, 180], 'خ': [218, 166],
    'ق': [194, 174], 'ك': [182, 178], 'ج': [166, 170], 'ش': [152, 166], 'ي': [138, 172],
    'ض': [184, 192], 'ل': [124, 172], 'ن': [112, 168], 'ر': [104, 182],
    'ظ': [97, 148], 'ذ': [82, 148], 'ث': [67, 148],
    'ط': [97, 127], 'د': [82, 127], 'ت': [67, 127],
    'ص': [97, 169], 'ز': [82, 169], 'س': [67, 169],
    'ف': [58, 182], 'و': [34, 158], 'ب': [40, 140], 'م': [40, 176],
    'ا': [206, 148]
  };
  var MJ_TONGUE_POS = {
    'm05': [296, 66], 'm06': [272, 60], 'm07': [238, 54], 'm08': [252, 84], 'm09': [200, 58],
    'm10': [132, 74], 'm11': [152, 82], 'm12': [104, 58], 'm13': [112, 92], 'm14': [86, 72]
  };

  /* أشكال الأعضاء — تُستعمل للرسم وللنقر على الموضع */
  var MJ_SHAPE = {
    jawf: 'M58 146 C100 132 160 130 202 140 C210 152 208 164 196 171 C160 178 104 174 62 166 Z',
    khayshum: 'M66 126 C76 100 112 86 152 90 C186 93 200 106 196 118 C192 128 168 134 132 134 C100 134 72 133 66 126 Z',
    lisan: 'M64 176 C80 164 114 158 152 160 C190 162 214 170 220 184 C222 200 206 212 176 216 C136 222 96 214 76 200 C66 193 58 182 64 176 Z',
    halq: 'M206 136 C222 148 230 176 230 208 C230 236 224 258 218 270 C208 272 202 262 202 244 C202 214 202 172 204 140 Z',
    shafatan: 'M34 148 C44 140 58 142 64 154 C56 162 42 160 34 154 Z M34 170 C44 162 58 164 64 176 C54 186 40 182 34 176 Z'
  };

  function mjOrganSvg() {
    return '<defs>' +
      '<linearGradient id="mjG-skin" x1="0" y1="0" x2="0.3" y2="1"><stop class="g-skin-a" offset="0"/><stop class="g-skin-b" offset="1"/></linearGradient>' +
      '<radialGradient id="mjG-tongue" cx="0.42" cy="0.42" r="0.7"><stop class="g-ton-a" offset="0"/><stop class="g-ton-b" offset="1"/></radialGradient>' +
      '<radialGradient id="mjG-nasal" cx="0.45" cy="0.4" r="0.7"><stop class="g-nas-a" offset="0"/><stop class="g-nas-b" offset="1"/></radialGradient>' +
      '<linearGradient id="mjG-throat" x1="0" y1="0" x2="1" y2="0"><stop class="g-thr-a" offset="0"/><stop class="g-thr-b" offset="1"/></linearGradient>' +
      '<linearGradient id="mjG-palate" x1="0" y1="0" x2="0" y2="1"><stop class="g-pal-a" offset="0"/><stop class="g-pal-b" offset="1"/></linearGradient>' +
      '<radialGradient id="mjG-lip" cx="0.4" cy="0.35" r="0.75"><stop class="g-lip-a" offset="0"/><stop class="g-lip-b" offset="1"/></radialGradient>' +
      '</defs>' +
      '<g class="mj-an">' +
      /* الجلد والوجه — مقطع جانبي والوجه إلى اليسار */
      '<path class="mj-skin" d="M196 26 C150 26 112 34 96 58 C90 70 84 80 76 88 C62 100 44 112 36 122 C31 129 35 135 45 137 C51 138 55 140 57 144 C47 146 41 152 47 159 C53 163 59 164 62 165 C56 171 50 177 56 184 C62 191 70 193 72 199 C76 212 88 220 104 224 C118 228 128 230 132 234 L136 292 L300 292 L296 226 C294 178 290 120 268 74 C250 38 226 26 196 26 Z"/>' +
      /* تجويف الأنف */
      '<path class="mj-nasal" d="' + MJ_SHAPE.khayshum + '"/>' +
      '<path class="mj-line" d="M74 118 C104 102 148 98 184 108 M80 130 C110 133 150 133 180 124"/>' +
      /* الحنك الصلب والرخو واللهاة */
      '<path class="mj-palate" d="M58 142 C100 128 158 124 200 134 C210 136 214 143 212 150 C206 143 198 138 184 135 C146 129 100 133 62 145 Z"/>' +
      '<path class="mj-palate" d="M202 138 C214 144 218 158 213 172 C211 178 206 178 205 171 C203 158 200 148 198 143 Z"/>' +
      /* تجويف الفم */
      '<path class="mj-mouth" d="' + MJ_SHAPE.jawf + '"/>' +
      '<path class="mj-shade" d="M62 166 C104 174 160 178 196 171 C190 176 160 180 120 178 C96 177 74 173 62 166 Z"/>' +
      /* اللسان */
      '<path class="mj-tongue" d="' + MJ_SHAPE.lisan + '"/>' +
      '<path class="mj-tongue-line" d="M76 174 C84 190 96 204 112 214 M114 162 C120 180 130 196 146 210 M154 160 C160 174 168 188 178 204 M190 166 C196 178 200 190 202 202"/>' +
      /* الأسنان */
      '<path class="mj-teeth" d="M62 142 h8 v14 h-8 z M72 141 h8 v14 h-8 z M82 140 h8 v14 h-8 z M92 139 h8 v13 h-8 z"/>' +
      '<path class="mj-teeth" d="M62 158 h8 v14 h-8 z M72 159 h8 v14 h-8 z M82 160 h8 v14 h-8 z M92 161 h8 v13 h-8 z"/>' +
      /* الشفتان */
      '<path class="mj-lip" d="M34 148 C44 140 58 142 64 154 C56 162 42 160 34 154 Z"/>' +
      '<path class="mj-lip" d="M34 170 C44 162 58 164 64 176 C54 186 40 182 34 176 Z"/>' +
      /* البلعوم والحنجرة والقصبة */
      '<path class="mj-throat" d="' + MJ_SHAPE.halq + '"/>' +
      '<path class="mj-trachea" d="M204 274 L222 274 L224 292 L200 292 Z"/>' +
      '<path class="mj-line" d="M202 279 h21 M201 285 h22 M201 290 h22"/>' +
      '</g>';
  }

  function mjLettersSvg(d, sel) {
    var out = '<g class="mj-letters">';
    d.makharij.forEach(function (m) {
      m.letters.forEach(function (l) {
        var pos = MJ_LET_POS[l];
        if (!pos) return;
        var on = (sel.m === m.id) ? ' on' : '';
        var area = m.area;
        var tip = 'ظذثطدتصزس'.indexOf(l) >= 0;
        var rr = tip ? 5.5 : 6.6;
        out += '<g class="mj-let a-' + area + on + (tip ? ' mj-tip' : '') + '" data-m="' + m.id + '" data-l="' + l + '" role="button" tabindex="0">' +
          '<circle cx="' + pos[0] + '" cy="' + pos[1] + '" r="' + rr + '"/>' +
          '<text x="' + pos[0] + '" y="' + (pos[1] + (tip ? 2.7 : 3.1)) + '">' + l + '</text></g>';
      });
    });
    /* حرفا المد في الجوف */
    out += '<g class="mj-let a-jawf' + (sel.area === 'jawf' ? ' on' : '') + '" data-m="m01" role="button" tabindex="0">' +
      '<circle cx="206" cy="148" r="9.5"/><text x="206" y="151" style="font-size:6.6px">ا و ي</text></g>';
    /* الغنة في الخيشوم */
    out += '<g class="mj-let a-khayshum' + (sel.area === 'khayshum' ? ' on' : '') + '" data-m="m17" role="button" tabindex="0">' +
      '<circle cx="128" cy="108" r="9.5"/><text x="128" y="111" style="font-size:7px">ن م</text></g>';
    out += '</g>';
    return out;
  }

  function mjSvg(d, sel) {
    var html = '<svg class="mj-svg" viewBox="8 10 322 284" role="img" aria-label="مقطع جانبي لآلة النطق وعليه مخارج الحروف">';
    html += mjOrganSvg();
    d.areas.forEach(function (a) {
      html += '<path class="mj-area' + (sel.area === a.id ? ' on' : '') + '" data-area="' + a.id +
        '" d="' + MJ_SHAPE[a.id] + '" role="button" tabindex="0" aria-label="' + esc(a.name) + '"/>';
    });
    html += mjLettersSvg(d, sel);
    html += '<g class="mj-labels">' +
      '<text x="170" y="74">الخيشوم</text>' +
      '<text x="256" y="196">الحلق</text>' +
      '<text x="100" y="250">اللسان</text>' +
      '<text x="22" y="202">الشفتان</text>' +
      '</g>' +
      '<g class="mj-lead"><path d="M118 246 C126 228 136 210 146 200"/><path d="M30 196 C34 190 38 184 42 178"/><path d="M168 78 C160 86 150 94 140 100"/></g>';
    html += '</svg>';
    return html;
  }

  function mjTongueSvg(d, sel) {
    var html = '<svg class="mj-svg mj-svg-tongue" viewBox="14 18 306 118" role="img" aria-label="مخارج اللسان العشرة">';
    html += '<path class="mj-tongue-shape" d="M24 74 C60 44 150 34 236 44 C276 49 300 60 306 74 C300 90 274 100 236 104 C150 112 60 104 24 84 Z"/>';
    html += '<path class="mj-tongue-line" d="M80 46 C84 66 88 86 96 102 M140 38 C142 60 146 84 152 106 M200 42 C202 62 206 84 212 100"/>';
    var i = 0;
    d.makharij.forEach(function (m) {
      if (m.area !== 'lisan') return;
      i++;
      var p = MJ_TONGUE_POS[m.id] || [0, 0];
      var on = (sel.m === m.id) ? ' on' : '';
      html += '<g class="mj-tdot' + on + '" data-m="' + m.id + '" role="button" tabindex="0">' +
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8"/>' +
        '<text x="' + p[0] + '" y="' + (p[1] + 3) + '">' + ar(i) + '</text></g>';
    });
    html += '<text class="mj-panel-cap" x="168" y="126">مخارج اللسان</text>';
    html += '</svg>';
    return html;
  }

  /* شيت مستقل لكل حرف ولكل رقم مخرج */
  function mjRefLine() {
    return 'المصدر: «المقدمة الجزرية» لابن الجزري وشرحها، و«التمهيد» و«النشر» له — باب مخارج الحروف.';
  }
  function mjLetterSheet(letter) {
    var d = state.makharij;
    var L = d && d.letters[letter];
    if (!L) return;
    var mk = d.makharij.filter(function (m) { return m.id === L.m; })[0] || { title: '', desc: '', bayt: null, area: '' };
    var area = d.areas.filter(function (a) { return a.id === mk.area; })[0];
    var sur = state.index && state.index.surahs[L.ex.s - 1];
    var html = '<div class="sheet-head"><h3>حرف ' + esc(L.name) + '</h3>' +
      '<button class="drawer-x" id="mj-x" aria-label="إغلاق">×</button></div>';
    html += '<div class="mj-card">' +
      '<div class="mj-card-head"><span class="mj-big">' + L.l + '</span>' +
      '<div><div class="mj-card-title">' + esc(L.name) + '</div>' +
      '<div class="mj-card-sub">' + esc(area ? area.name + ' — ' + mk.title : mk.title) + '</div></div></div>' +
      '<div class="tj-line"><b>المخرج:</b> ' + esc(mk.desc) + '</div>' +
      '<div class="tj-line"><b>صفته:</b> ' + L.sifat.map(function (x) { return esc(x); }).join('، ') + '</div>' +
      '<div class="mj-ex"><div class="mj-ex-head"><span>مثال من القرآن</span>' +
      '<button class="mj-play" id="mj-play" aria-label="اسمع المثال">▶</button></div>' +
      '<div class="mushaf mj-ex-text">' + esc(L.ex.text) + '</div>' +
      '<div class="mj-ex-ref">' + (sur ? 'سورة ' + esc(sur.name) + ' — آية ' + ar(L.ex.a) : 'آية ' + ar(L.ex.a)) + '</div></div>';
    if (L.mist && L.mist.length) {
      html += '<div class="mj-mist"><div class="mj-mist-title">الأخطاء الشائعة</div><ul>' +
        L.mist.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>';
    }
    if (mk.bayt) {
      html += '<div class="mj-bayt"><span>الجزرية، بيت ' + ar(mk.bayt.n) + '</span><p>' +
        esc(mk.bayt.s) + ' &nbsp;…&nbsp; ' + esc(mk.bayt.a) + '</p></div>';
    }
    html += '<div class="dua-src">' + esc(mjRefLine()) + '</div></div>';
    openSheet(html);
    var x = $('#mj-x');
    if (x) x.addEventListener('click', closeSheet);
    var pb = $('#mj-play');
    if (pb) pb.addEventListener('click', function () { mjPlay(L.ex.s, L.ex.a); });
  }
  function mjMakhrajSheet(id) {
    var d = state.makharij;
    var mk = d && d.makharij.filter(function (m) { return m.id === id; })[0];
    if (!mk) return;
    var area = d.areas.filter(function (a) { return a.id === mk.area; })[0];
    var n = d.makharij.filter(function (m) { return m.area === mk.area; }).map(function (m) { return m.id; }).indexOf(mk.id) + 1;
    var html = '<div class="sheet-head"><h3>' + esc(mk.title) + '</h3>' +
      '<button class="drawer-x" id="mj-x" aria-label="إغلاق">×</button></div>' +
      '<div class="section-sub">' + esc(area ? area.name + ' — ' + area.sub : '') + '</div>' +
      '<div class="mj-card"><div class="mj-card-head"><span class="mj-no mj-no-big">' + ar(n) + '</span>' +
      '<div><div class="mj-card-title">' + esc(mk.title) + '</div>' +
      '<div class="mj-card-sub">' + (mk.letters.length === 1 ? 'حرف واحد' : (mk.letters.length === 2 ? 'حرفان' : (mk.letters.length <= 10 ? ar(mk.letters.length) + ' حروف' : ar(mk.letters.length) + ' حرفًا'))) + '</div></div></div>' +
      '<div class="tj-line"><b>المخرج:</b> ' + esc(mk.desc) + '</div>' +
      '<div class="mj-label">حروف هذا المخرج — اضغط على حرف للتفصيل</div><div class="chips mj-letters" id="mj-sheet-letters">' +
      mk.letters.map(function (l) { return '<button class="mj-lbtn" data-l="' + l + '">' + l + '</button>'; }).join('') + '</div>';
    if (mk.bayt) {
      html += '<div class="mj-bayt"><span>الجزرية، بيت ' + ar(mk.bayt.n) + '</span><p>' +
        esc(mk.bayt.s) + ' &nbsp;…&nbsp; ' + esc(mk.bayt.a) + '</p></div>';
    }
    html += '<div class="dua-src">' + esc(mjRefLine()) + '</div></div>';
    openSheet(html);
    var x = $('#mj-x');
    if (x) x.addEventListener('click', closeSheet);
    $$('#mj-sheet-letters .mj-lbtn').forEach(function (b) {
      b.addEventListener('click', function () { mjLetterSheet(b.dataset.l); });
    });
  }


  /* ---------- عرض اختياري: لوحة المخارج الملوّنة (v310) ---------- */
  function mjPlateKey(lbl) {
    return lbl.replace(/\s+/g, ' ').trim().split(' ').sort().join(' ');
  }
  function mjPlateMatch(d, lbl) {
    var want = mjPlateKey(lbl);
    var hit = null;
    d.makharij.forEach(function (m) {
      if (mjPlateKey(m.letters.join(' ')) === want) hit = m;
    });
    return hit;
  }
  function mjPlateHtml(d, sel) {
    var pts = (state.plateLetters && state.plateLetters.letters) || [];
    var out = '<div class="mj-plate-wrap"><svg class="mj-plate" viewBox="0 0 900 1430" role="img" aria-label="لوحة مخارج الحروف">' +
      '<image href="img/makharij-plate.svg" x="0" y="0" width="900" height="1430"/>' +
      '<g class="mj-hots">';
    pts.forEach(function (p, i) {
      var m = mjPlateMatch(d, p.l);
      var on = m && sel.m === m.id ? ' on' : '';
      out += '<g class="mj-hot' + on + '" data-hot="' + i + '" data-m="' + (m ? m.id : '') + '" role="button" tabindex="0">' +
        '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (p.r + 9) + '" class="mj-hot-hit"/>' +
        '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + p.r + '" class="mj-hot-dot"/>' +
        '</g>';
    });
    out += '</g></svg></div>';
    out += '<div class="mj-legend">اضغط على نقطة على اللوحة أو اختر مخرجًا من القائمة تحتها.</div>';
    return out;
  }
  function mjBindPlate(d) {
    if (!state.plateLetters) {
      dfetch('data/plate-letters.json').then(function (r) { return r.json(); }).then(function (x) {
        state.plateLetters = x; renderMakharij();
      }).catch(function () { });
    }
    $$('#makharij-body .mj-hot').forEach(function (g) {
      g.addEventListener('click', function () {
        var m = g.dataset.m;
        if (!m) return;
        mjSel.m = m; mjSel.l = null; mjSel.area = (d.makharij.filter(function (x) { return x.id === m; })[0] || {}).area || mjSel.area;
        renderMakharij();
      });
    });
  }
  function renderMakharij() {
    var d = state.makharij, box = $('#makharij-body');
    var area = d.areas.filter(function (a) { return a.id === mjSel.area; })[0] || d.areas[0];
    var list = d.makharij.filter(function (m) { return m.area === area.id; });
    var selM = list.filter(function (m) { return m.id === mjSel.m; })[0] || null;
    var selL = mjSel.l ? d.letters[mjSel.l] : null;

    var html = '<div class="home-hero" style="padding:4px 0 10px"><div class="hero-orn">۞</div>' +
      '<h1>مخارج الحروف وصفاتها</h1><p>سبعة عشر مخرجًا في خمسة مواضع، على مذهب ابن الجزري</p></div>';

    html += '<div class="index-tabs mj-mode" id="mj-mode">' +
      '<button class="seg' + (mjSel.mode === 'plate' ? '' : ' on') + '" data-mode="draw">الرسم التفاعلي</button>' +
      '<button class="seg' + (mjSel.mode === 'plate' ? ' on' : '') + '" data-mode="plate">لوحة المخارج الملوّنة</button></div>';

    if (mjSel.mode === 'plate') {
      html += mjPlateHtml(d, mjSel);
      html += '<div class="mj-list mj-list-all">';
      d.makharij.forEach(function (m, i) {
        html += '<button class="mj-row' + (selM && selM.id === m.id ? ' on' : '') + '" data-m="' + m.id + '">' +
          '<span class="mj-no">' + ar(i + 1) + '</span>' +
          '<span class="mj-row-main"><span class="mj-row-title">' + esc(m.title) + '</span>' +
          '<span class="mj-row-letters">' + m.letters.map(function (l) { return '<b>' + l + '</b>'; }).join(' ') +
          ' <i class="mj-row-area">' + esc((d.areas.filter(function (a) { return a.id === m.area; })[0] || {}).name || '') + '</i></span></span>' +
          '</button>';
      });
      html += '</div>';
      if (selM) {
        html += '<div class="mj-desc"><b>' + esc(selM.title) + '</b><p>' + esc(selM.desc) + '</p>' +
          '<div class="mj-bayt"><span>الجزرية، بيت ' + ar(selM.bayt.n) + '</span><p>' + esc(selM.bayt.s) + ' &nbsp;…&nbsp; ' + esc(selM.bayt.a) + '</p></div></div>';
      }
      html += '<div class="dua-src">اللوحة من رسمنا على اصطلاح كتب التجويد، والنقاط مواضع مخارج الحروف عليها. اضغط على أي نقطة أو على مخرج من القائمة يتحدد موضعه.</div>';
      box.innerHTML = html;
      mjBindPlate(d);
      return;
    }

    html += '<div class="chips mj-tabs" id="mj-areas">';
    d.areas.forEach(function (a) {
      html += '<button class="chip' + (a.id === area.id ? ' active' : '') + '" data-area="' + a.id + '">' +
        esc(a.name) + '</button>';
    });
    html += '</div>';

    html += '<div class="mj-stage">' + mjSvg(d, mjSel) + '</div>' +
      '<button class="ghost-btn" id="btn-plate" style="margin:2px 0 10px">اللوحة الملوّنة كصفحة كاملة</button>';
    html += '<div class="mj-ghunna">الغنّة لا تكون إلا في حرفَي النون والميم — مخرجها الخيشوم</div>';
    html += '<div class="mj-stage-cap">' + esc(area.name) + ' — ' + esc(area.sub) + '</div>';
    html += '<div class="mj-panel">' + mjTongueSvg(d, mjSel) + '</div>';

    html += '<div class="mj-list">';
    list.forEach(function (m, i) {
      html += '<button class="mj-row' + (selM && selM.id === m.id ? ' on' : '') + '" data-m="' + m.id + '">' +
        '<span class="mj-no">' + ar(i + 1) + '</span>' +
        '<span class="mj-row-main"><span class="mj-row-title">' + esc(m.title) + '</span>' +
        '<span class="mj-row-letters">' + m.letters.map(function (l) { return '<b>' + l + '</b>'; }).join(' ') + '</span></span>' +
        '</button>';
    });
    html += '</div>';

    if (selM) {
      html += '<div class="mj-desc"><b>' + esc(selM.title) + '</b><p>' + esc(selM.desc) + '</p>' +
        '<div class="mj-bayt"><span>الجزرية، بيت ' + ar(selM.bayt.n) + '</span><p>' + esc(selM.bayt.s) + ' &nbsp;…&nbsp; ' + esc(selM.bayt.a) + '</p></div></div>';
      html += '<div class="mj-label">حروف هذا المخرج — اختر حرفًا</div><div class="chips mj-letters">';
      selM.letters.forEach(function (l) {
        html += '<button class="mj-lbtn' + (mjSel.l === l ? ' on' : '') + '" data-l="' + l + '">' + l + '</button>';
      });
      html += '</div>';
    }

    if (selL) {
      var mk = d.makharij.filter(function (m) { return m.id === selL.m; })[0];
      var sur = state.index.surahs[selL.ex.s - 1];
      html += '<div class="mj-card">' +
        '<div class="mj-card-head"><span class="mj-big">' + selL.l + '</span>' +
        '<div><div class="mj-card-title">' + esc(selL.name) + '</div>' +
        '<div class="mj-card-sub">' + esc(mk.title) + '</div></div></div>' +
        '<div class="mj-sifat">' + selL.sifat.map(function (s) { return '<span class="mj-sifa">' + esc(s) + '</span>'; }).join('') + '</div>' +
        '<div class="mj-ex"><div class="mj-ex-head"><span>مثال من القرآن</span>' +
        '<button class="mj-play" id="mj-play" aria-label="اسمع المثال">▶</button></div>' +
        '<div class="mushaf mj-ex-text">' + esc(selL.ex.text) + '</div>' +
        '<div class="mj-ex-ref">سورة ' + esc(sur.name) + ' — آية ' + ar(selL.ex.a) + '</div></div>';
      if (selL.mist.length) {
        html += '<div class="mj-mist"><div class="mj-mist-title">الأخطاء الشائعة</div><ul>' +
          selL.mist.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>';
      }
      html += '</div>';
    }

    html += '<div class="mj-label">صفات الحروف وأضدادها</div><div class="mj-sifat-list">';
    [
      ['همس', 'فحثه شخص سكت', 'جهر', 'ما بقي من الحروف', 20],
      ['شدة', 'أجد قط بكت', 'توسط', 'لن عمر — وما بقي رخو', 20],
      ['استعلاء', 'خص ضغط قظ', 'استفال', 'ما بقي من الحروف', 21],
      ['إطباق', 'صاد ضاد طاء ظاء', 'انفتاح', 'ما بقي من الحروف', 22],
      ['إذلاق', 'فر من لب', 'إصمات', 'ما بقي من الحروف', 22]
    ].forEach(function (r) {
      html += '<div class="mj-sifa-row"><span class="mj-sifa-name">' + r[0] + '</span>' +
        '<span class="mj-sifa-letters">' + r[1] + '</span>' +
        '<span class="mj-sifa-name alt">' + r[2] + '</span>' +
        '<span class="mj-sifa-letters">' + r[3] + '</span></div>';
    });
    html += '</div>';
    html += '<div class="mj-label">صفات لا ضد لها</div><div class="mj-nonopp">' +
      [['صفير', 'ص س ز'], ['قلقلة', 'ق ط ب ج د'], ['لين', 'و ي'], ['انحراف', 'ل ر'], ['تكرير', 'ر'],
       ['تفشٍّ', 'ش'], ['استطالة', 'ض'], ['غنّة', 'ن م']].map(function (x) {
        return '<span class="mj-nonopp-item"><b>' + x[0] + '</b>' + x[1] + '</span>';
      }).join('') + '</div>';

    html += '<div class="dua-src">' + esc(d.source) + '</div>';
    box.innerHTML = html;

    $$('#mj-mode .seg').forEach(function (b) {
      b.addEventListener('click', function () {
        mjSel.mode = b.dataset.mode;
        renderMakharij();
      });
    });
    $$('#mj-areas .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        mjSel = { area: b.dataset.area, m: null, l: null, mode: mjSel.mode };
        renderMakharij();
      });
    });
    $$('.mj-area').forEach(function (p) {
      p.addEventListener('click', function () {
        mjSel = { area: p.dataset.area, m: null, l: null, mode: mjSel.mode };
        renderMakharij();
      });
    });
    /* الضغط على حرف أو رقم مخرج بيفتح شيت مستقل بالتفصيل */
    $$('.mj-let').forEach(function (g) {
      g.addEventListener('click', function (e) {
        e.stopPropagation();
        if (g.dataset.l) { mjLetterSheet(g.dataset.l); return; }
        mjMakhrajSheet(g.dataset.m);
      });
    });
    $$('.mj-tdot').forEach(function (g) {
      g.addEventListener('click', function (e) {
        e.stopPropagation();
        mjMakhrajSheet(g.dataset.m);
      });
    });
    $$('.mj-row').forEach(function (b) {
      b.addEventListener('click', function () {
        mjSel.m = b.dataset.m; mjSel.l = null;
        renderMakharij();
      });
    });
    $$('.mj-lbtn').forEach(function (b) {
      b.addEventListener('click', function () { mjLetterSheet(b.dataset.l); });
    });
    var pb = $('#mj-play');
    if (pb) pb.addEventListener('click', function () { mjPlay(selL.ex.s, selL.ex.a); });
    window.scrollTo(0, 0);
  }

  /* ---------- azkar ---------- */
  function renderAzkarCats() {
    var box = $('#azkar-cats');
    if (!box || !state.azkar) return;
    box.innerHTML = '';
    var b = document.createElement('button');
    b.className = 'chip active';
    b.textContent = 'كل أبواب حصن المسلم (' + ar(state.azkar.categories.length) + ')';
    b.addEventListener('click', openAzkarIndex);
    box.appendChild(b);
    ['أذكار الصباح والمساء', 'أذكار النوم', 'أذكار الاستيقاظ من النوم', 'الأذكار بعد السلام من الصلاة'].forEach(function (name) {
      var i = state.azkar.categories.findIndex(function (c) { return c.name === name; });
      if (i < 0) return;
      var s = document.createElement('button');
      s.className = 'chip';
      s.textContent = name.replace('أذكار ', '').replace('الأذكار بعد السلام من الصلاة', 'بعد الصلاة');
      s.addEventListener('click', function () { openAzkarCat(i); });
      box.appendChild(s);
    });
  }

  function openAzkar() {
    setView('azkar');
    renderMyBar();
    renderFavBar();
    if (state.azkar) renderAzkarList('');
    else {
      $('#az-list').innerHTML = '<div class="about">جارٍ التحميل…</div>';
      dfetch('data/azkar.json').then(function (r) { return r.json(); }).then(function (d) {
        state.azkar = d; renderAzkarList(''); renderAzkarCats();
      }).catch(function () { $('#az-list').innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>'; });
    }
  }

  function renderAzkarList(q) {
    var box = $('#az-list');
    box.innerHTML = '';
    if (!state.azkar) return;
    state.azkar.categories.forEach(function (c, i) {
      if (q && c.name.indexOf(q) < 0) return;
      var b = document.createElement('button');
      b.className = 'row';
      b.innerHTML = '<span class="name" style="font-weight:500">' + esc(c.name) + '</span>' +
        '<span class="meta">' + ar(c.items.length) + ' ذكر</span>';
      b.addEventListener('click', function () { openAzkarCat(i); });
      box.appendChild(b);
    });
    if (!box.children.length) box.innerHTML = '<div class="row" style="justify-content:center;color:var(--muted)">مفيش باب بالاسم ده</div>';
  }

  function openAzkarIndex() {
    var html = '<h3>فهرس الأذكار</h3>' +
      '<button class="btn-line" id="az-add" type="button" style="margin-bottom:10px">+ إضافة ذكر من عندي</button>' +
      '<div class="hint" style="margin-bottom:10px">الذكر اللي بتضيفه بيتحفظ في «أذكاري» لوحده، ومش من حصن المسلم.</div>' +
      '<input id="az-search" type="search" placeholder="ابحث في الأبواب" style="width:100%;padding:11px 14px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-family:inherit;font-size:15px">' +
      '<div id="az-list" style="margin-top:12px"></div>' +
      '<div class="dua-src">«حصن المسلم من أذكار الكتاب والسنة» — د. سعيد بن علي بن وهف القحطاني.</div>';
    openSheet(html);
    function paint(q) {
      var box = $('#az-list');
      box.innerHTML = '';
      state.azkar.categories.forEach(function (c, i) {
        if (q && c.name.indexOf(q) < 0) return;
        var b = document.createElement('button');
        b.className = 'row';
        b.innerHTML = '<span class="name" style="font-weight:400">' + esc(c.name) + '</span><span class="meta">' + ar(c.items.length) + '</span>';
        b.addEventListener('click', function () { openAzkarCat(i); });
        box.appendChild(b);
      });
      if (!box.children.length) box.innerHTML = '<div class="about">مفيش باب بالاسم ده.</div>';
    }
    paint('');
    $('#az-search').addEventListener('input', function (e) { paint(e.target.value.trim()); });
    var azAdd = $('#az-add');
    if (azAdd) azAdd.addEventListener('click', function () { openMyForm(-1); });
  }

  function azkarReset() {
    var t = todayKey();
    if (state.azkarCounts.date !== t) {
      state.azkarCounts = { date: t, counts: {} };
      write('azkarCounts', state.azkarCounts);
    }
  }

  function openAzkarCat(i) {
    var cat = state.azkar.categories[i];
    azkarReset();
    var html = '<h3>' + esc(cat.name) + '</h3>' +
      '<div class="section-sub">' + ar(cat.items.length) + ' ذكر — دوس على أي ذكر يفتح في صفحة لوحده والعدّاد تحته.</div>';
    cat.items.forEach(function (it, j) {
      var key = i + ':' + j;
      var done = state.azkarCounts.counts[key] || 0;
      var snip = it.text.length > 64 ? it.text.slice(0, 64) + '…' : it.text;
      html += '<div class="my-az-row"><button class="row az-row" type="button" data-j="' + j + '">' +
        '<span class="name az-snip">' + esc(snip) + '</span>' +
        '<span class="meta">' + (done >= it.count ? 'تم ✓' : ar(j + 1) + ' من ' + ar(cat.items.length)) + '</span></button>' +
        starBtnHtml(i + ':' + j) + '</div>';
    });
    html += '<div class="dua-src">المصدر: «حصن المسلم من أذكار الكتاب والسنة» — د. سعيد بن علي بن وهف القحطاني.</div>';
    openSheet(html);
    $$('#sheet-body .az-row').forEach(function (b) {
      b.addEventListener('click', function () {
        var j = +b.dataset.j;
        closeSheet();
        setTimeout(function () { openDhikr(i, j); }, 180);
      });
    });
    $$('#sheet-body [data-star]').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var on = toggleStar(b.dataset.star);
        b.textContent = on ? '★' : '☆';
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  }

  /* ---------- صفحة الذكر الواحد ---------- */
  function myAdhkar() { var l = read('myAdhkar', []); return Array.isArray(l) ? l : []; }
  function saveMyAdhkar(l) { write('myAdhkar', l); renderMyBar(); }
  function myCounts() { var o = read('myCounts', {}); return o && typeof o === 'object' ? o : {}; }

  function openDhikr(i, j) {
    if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
    state.dhikr = { cat: i, idx: j, mine: false };
    setView('dhikr');
    renderDhikr();
  }
  function openMyDhikr(idx) {
    if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
    state.dhikr = { mine: true, idx: idx };
    setView('dhikr');
    renderDhikr();
  }

  var autoAdvanceTimer = null;
  var dhikrPinching = false;

  function dhikrFs() {
    var v = +state.settings.dhikrFs;
    return (v >= 15 && v <= 32) ? v : 19;
  }
  function applyDhikrFs(v) {
    if (typeof v === 'number') { state.settings.dhikrFs = v; write('settings', state.settings); }
    var fs = dhikrFs();
    var t = $('#dh-text'); if (t) t.style.fontSize = fs + 'px';
    var r = $('#dh-fs'); if (r && +r.value !== fs) r.value = fs;
    var lab = $('#dh-fs-val'); if (lab) lab.textContent = fs;
  }

  /* v496: خلفيات صفحة الذكر — اختيارية ومحفوظة (ورق/كحلى/زمردى/ليل) */
  var DH_BGS = ['paper', 'navy', 'emerald', 'ink'];
  function dhikrBg() {
    var v = state.settings.dhikrBg;
    return DH_BGS.indexOf(v) >= 0 ? v : 'paper';
  }
  function applyDhikrBg(v) {
    if (typeof v === 'string') {
      if (DH_BGS.indexOf(v) < 0) v = 'paper';
      state.settings.dhikrBg = v;
      write('settings', state.settings);
    }
    var bg = dhikrBg();
    if (bg === 'paper') document.body.removeAttribute('data-dhbg');
    else document.body.setAttribute('data-dhbg', bg);
    var bar = $('#dh-bgs');
    if (bar) {
      $$('.dh-bg-sw', bar).forEach(function (b) {
        var sel = b.dataset.dhbg === bg;
        b.classList.toggle('sel', sel);
        b.setAttribute('aria-pressed', sel ? 'true' : 'false');
      });
    }
  }

  /* v491: صياغة عدد المرات بالعربي: مرة واحدة / مرتان / 7 مرات / 100 مرة */
  function timesWord(n) {
    if (n === 1) return 'مرة واحدة';
    if (n === 2) return 'مرتان';
    if (n >= 3 && n <= 10) return ar(n) + ' مرات';
    return ar(n) + ' مرة';
  }

  function dhikrEntry() {
    var d = state.dhikr;
    if (!d) return null;
    if (d.mine) {
      var list = myAdhkar(), it = list[d.idx];
      if (!it) return null;
      return { mine: true, item: it, text: it.text, count: it.count, key: 'my:' + it.id, title: 'أذكاري', total: list.length };
    }
    var cat = state.azkar && state.azkar.categories[d.cat];
    if (!cat) return null;
    var it2 = cat.items[d.idx];
    if (!it2) return null;
    return { mine: false, item: it2, text: it2.text, count: it2.count, key: d.cat + ':' + d.idx, title: cat.name, total: cat.items.length };
  }

  function dhikrDone(e) {
    if (e.mine) return myCounts()[e.item.id] || 0;
    azkarReset();
    return state.azkarCounts.counts[e.key] || 0;
  }
  function dhikrSetDone(e, n) {
    if (e.mine) { var o = myCounts(); o[e.item.id] = n; write('myCounts', o); return; }
    azkarReset();
    state.azkarCounts.counts[e.key] = n;
    write('azkarCounts', state.azkarCounts);
  }

  function renderDhikr() {
    var e = dhikrEntry();
    if (!e) return;
    var done = dhikrDone(e);
    $('#dh-cat').textContent = e.mine ? 'أذكاري' : e.title;
    $('#dh-pos').textContent = 'الذكر ' + (state.dhikr.idx + 1) + ' من ' + e.total;
    var dtEl = $('#dh-text');
    if (dtEl) {
      if (e.item && e.item.parts && e.item.parts.length) {
        /* v418: كل سورة في الذكر تبقى بلوك مستقل: اسم السورة + البسملة + النص */
        dtEl.innerHTML = e.item.parts.map(function (p) {
          if (p.k === 'surah') {
            return '<div class="dh-surah"><div class="dh-surah-h">سورة ' + esc(p.name) + '</div>' +
              (p.basmala ? '<div class="dh-basmala">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</div>' : '') +
              '<div class="dh-surah-t">' + esc(p.t) + '</div></div>';
          }
          return '<div class="dh-part-t">' + esc(p.t) + '</div>';
        }).join('');
      } else {
        dtEl.textContent = e.text;
      }
    }
    /* v491: سطر العدد منفصل عن نص الذكر، والتاريخ فوق الصفحة */
    var repEl = $('#dh-rep');
    if (repEl) {
      var repTxt = (e.item && e.item.rep) ? e.item.rep : '';
      if (repTxt) {
        repEl.hidden = false;
        repEl.innerHTML = '<span class="dh-rep-k">التكرار</span><span class="dh-rep-t">' + esc(repTxt) + '</span>';
      } else { repEl.hidden = true; repEl.innerHTML = ''; }
    }
    renderDateHosts();
    if (e.mine) {
      $('#dh-ref').innerHTML = '<span class="dh-mine">إضافة شخصية — مش من حصن المسلم</span>' +
        '<span>' + (e.count ? 'العدد: ' + ar(e.count) : 'عدّاد مفتوح') + '</span>';
    } else {
      $('#dh-ref').innerHTML = '<span class="dh-ref-cat">' + esc(e.title) + '</span>' +
        '<span class="dh-ref-n">' + (e.count ? '' : 'عدّاد مفتوح') + '</span>';
    }
    /* v491: شريط تقدّم رفيع — باين من غير ما يزعّق */
    var prog = $('#dh-prog');
    if (prog) {
      if (e.count) {
        prog.hidden = false;
        var pct = Math.max(0, Math.min(100, (done / e.count) * 100));
        prog.firstChild.style.width = pct + '%';
        prog.classList.toggle('done', done >= e.count);
      } else { prog.hidden = true; }
    }
    var src = $('#dh-src'); if (src) src.hidden = e.mine;
    var box = $('#dh-counter');
    if (state.settings.counter === false) { box.hidden = true; }
    else {
      box.hidden = false;
      var btn = $('#dh-count');
      if (!e.count) {
        btn.textContent = ar(done); btn.classList.toggle('on', done > 0);
        $('#dh-count-cap').textContent = 'عدّاد مفتوح — دوس في أي مكان على الصفحة';
      } else if (done >= e.count) {
        btn.textContent = '✓'; btn.classList.add('on');
        $('#dh-count-cap').textContent = 'تم ✓';
      } else {
        btn.textContent = ar(e.count - done); btn.classList.remove('on');
        $('#dh-count-cap').textContent = 'باقي ' + ar(e.count - done);
      }
    }
    var sb = $('#dh-star');
    if (sb) {
      var on = isStarred(e.key);
      sb.textContent = on ? '★' : '☆';
      sb.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    /* v418: زراير السابق/التالي اتشالت — نتحقق من وجودها قبل ضبط الحالة */
    /* v419: درع التقدّم جنب عدّاد الذكر */
    (function () {
      var fill = document.getElementById('dh-shield-fill'), wrap = document.getElementById('dh-shield');
      if (!fill || !wrap) return;
      var frac = e.total ? (state.dhikr.idx + 1) / e.total : 0;
      var H = 26.8, h = Math.max(0.8, Math.min(H, frac * H));
      fill.setAttribute('y', (28 - h).toFixed(2));
      fill.setAttribute('height', h.toFixed(2));
      wrap.classList.toggle('done', frac >= 0.999);
      wrap.setAttribute('title', 'التقدّم: ' + (state.dhikr.idx + 1) + ' من ' + e.total);
    })();
    var pvBtn = $('#dh-prev'), nxBtn = $('#dh-next');
    if (pvBtn) pvBtn.disabled = state.dhikr.idx === 0;
    if (nxBtn) nxBtn.disabled = state.dhikr.idx >= e.total - 1;
    applyDhikrFs();
    applyDhikrBg();
  }

  function bumpDhikr() {
    var e = dhikrEntry();
    if (!e) return;
    /* v516: حماية من أى مسار مكرر — الضغطة الواحدة ما تزيدش أكتر من واحد */
    var tnow = Date.now();
    if (state._lastBump && tnow - state._lastBump < 70) return;
    state._lastBump = tnow;
    var done = dhikrDone(e);
    if (e.count && done >= e.count) return;
    dhikrSetDone(e, done + 1);
    renderDhikr();
    var btn = $('#dh-count');
    if (btn) { btn.classList.remove('pulse'); void btn.offsetWidth; btn.classList.add('pulse'); }
    var card = $('#dh-card');
    if (card) { card.classList.remove('tapped'); void card.offsetWidth; card.classList.add('tapped'); }
    /* خلص الذكر؟ نقلب على اللي بعده — إلا لو العدّاد مفتوح أو إحنا في آخر ذكر */
    if (e.count && done + 1 >= e.count && state.dhikr.idx < e.total - 1) {
      if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = setTimeout(function () { autoAdvanceTimer = null; dhikrStep(1); }, 800);
    }
  }

  function dhikrStep(step) {
    if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
    var e = dhikrEntry();
    if (!e) return;
    var j = state.dhikr.idx + step;
    if (j < 0 || j >= e.total) return;
    state.dhikr.idx = j;
    renderDhikr();
    window.scrollTo(0, 0);
  }

  /* ---------- المفضلة (النجمة) ---------- */
  function azStars() { var o = read('azStars', {}); return o && typeof o === 'object' ? o : {}; }
  function isStarred(k) { return !!azStars()[k]; }
  function toggleStar(k) {
    var o = azStars();
    if (o[k]) delete o[k]; else o[k] = 1;
    write('azStars', o);
    renderFavBar();
    return !!o[k];
  }
  function starBtnHtml(k) {
    return '<button class="star-btn" type="button" data-star="' + esc(k) + '" aria-pressed="' + (isStarred(k) ? 'true' : 'false') + '">' + (isStarred(k) ? '★' : '☆') + '</button>';
  }
  function entryFor(key) {
    if (key.indexOf('my:') === 0) {
      var id = key.slice(3);
      var list = myAdhkar();
      var idx = list.findIndex(function (x) { return x.id === id; });
      if (idx < 0) return null;
      return { mine: true, idx: idx, text: list[idx].text, count: list[idx].count, key: key, title: 'أذكاري' };
    }
    var p = key.split(':'), ci = +p[0], ji = +p[1];
    var cat = state.azkar && state.azkar.categories[ci];
    if (!cat || !cat.items[ji]) return null;
    return { mine: false, cat: ci, idx: ji, text: cat.items[ji].text, count: cat.items[ji].count, key: key, title: cat.name };
  }
  function renderFavBar() {
    var b = $('#btn-fav');
    if (!b) return;
    var n = Object.keys(azStars()).filter(function (k) { return !!entryFor(k); }).length;
    b.hidden = n === 0;
    b.textContent = '★ المفضلة (' + n + ')';
  }
  function openFavList() {
    var keys = Object.keys(azStars());
    var html = '<h3>المفضلة</h3><div class="section-sub">الأذكار اللي علّمتها بنجمة — ومعاها الباب اللي جت منه، والعدّاد زي ما هو.</div>';
    var shown = 0;
    keys.forEach(function (k) {
      var e = entryFor(k);
      if (!e) return;
      shown++;
      var done = dhikrDone(e);
      var snip = e.text.length > 60 ? e.text.slice(0, 60) + '…' : e.text;
      html += '<div class="my-az-row"><button class="row az-row" type="button" data-fav="' + esc(k) + '">' +
        '<span class="name az-snip">' + esc(snip) + '</span>' +
        '<span class="meta">' + esc(e.mine ? 'أذكاري' : e.title) + (e.count ? ' · ' + (done >= e.count ? 'تم ✓' : ar(done) + ' من ' + ar(e.count)) : ' · ' + ar(done) + ' مفتوح') + '</span></button>' +
        '<button class="mini-btn" type="button" data-unstar="' + esc(k) + '">★</button></div>';
    });
    if (!shown) html += '<div class="about">مفيش أذكار معلّمة. دوس النجمة جنب أي ذكر.</div>';
    html += '<div class="dua-src">المصدر للأذكار المأخوذة من الكتاب: «حصن المسلم من أذكار الكتاب والسنة» — د. سعيد بن علي بن وهف القحطاني.</div>';
    openSheet(html);
    $$('#sheet-body [data-fav]').forEach(function (b) {
      b.addEventListener('click', function () {
        var e = entryFor(b.dataset.fav);
        if (!e) return;
        closeSheet();
        setTimeout(function () { if (e.mine) openMyDhikr(e.idx); else openDhikr(e.cat, e.idx); }, 180);
      });
    });
    $$('#sheet-body [data-unstar]').forEach(function (b) {
      b.addEventListener('click', function () {
        toggleStar(b.dataset.unstar);
        if (state.dhikr) renderDhikr();
        openFavList();
      });
    });
  }

  /* أذكاري: قائمة خاصة + إضافة/تعديل/حذف */
  function renderMyBar() {
    renderFavBar();
    var b = $('#btn-my-azkar');
    if (!b) return;
    b.textContent = 'أذكاري (' + myAdhkar().length + ')';
    b.classList.toggle('active', myAdhkar().length > 0);
  }

  function openMyList() {
    var list = myAdhkar();
    var html = '<h3>أذكاري</h3><div class="section-sub">أذكار كتبتها بنفسك — مش من حصن المسلم، والعدّاد بتاعها مستقل ومش بيتصفّر كل يوم.</div>';
    if (!list.length) html += '<div class="about">لسه مفيش أذكار. دوس «إضافة ذكر».</div>';
    list.forEach(function (it, idx) {
      var done = myCounts()[it.id] || 0;
      html += '<div class="my-az-row"><button class="row az-row" type="button" data-open="' + idx + '">' +
        '<span class="name az-snip">' + esc(it.text.length > 60 ? it.text.slice(0, 60) + '…' : it.text) + '</span>' +
        '<span class="meta">' + (it.count ? (done >= it.count ? 'تم ✓' : ar(done) + ' من ' + ar(it.count)) : ar(done) + ' · مفتوح') + '</span></button>' +
        starBtnHtml('my:' + it.id) + '</div>';
    });
    html += '<div class="hint" style="margin-top:10px">الإضافة من فهرس الأذكار: «+ إضافة ذكر من عندي». وللحذف: ضغطة طويلة على الذكر.</div>';
    openSheet(html);
    $$('#sheet-body [data-open]').forEach(function (b) {
      b.addEventListener('click', function () { var i = +b.dataset.open; closeSheet(); setTimeout(function () { openMyDhikr(i); }, 180); });
    });
    $$('#sheet-body [data-star]').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var on = toggleStar(b.dataset.star);
        b.textContent = on ? '★' : '☆';
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
    $$('#sheet-body [data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openMyForm(+b.dataset.edit); });
    });
    /* حذف بدون زر ظاهر: ضغطة طويلة على الصف */
    $$('#sheet-body [data-open]').forEach(function (b) {
      var t = null, moved = false, sx = 0, sy = 0;
      var start = function (e) {
        var pt = e.touches ? e.touches[0] : e;
        sx = pt.clientX; sy = pt.clientY; moved = false;
        t = setTimeout(function () {
          t = null;
          if (moved) return;
          var i = +b.dataset.open;
          var l = myAdhkar();
          var id = l[i] && l[i].id;
          if (!id) return;
          if (!confirm('أحذف الذكر ده؟')) return;
          l.splice(i, 1);
          saveMyAdhkar(l);
          var o = myCounts(); delete o[id]; write('myCounts', o);
          openMyList();
        }, 650);
      };
      var cancel = function () { if (t) { clearTimeout(t); t = null; } };
      b.addEventListener('pointerdown', start);
      b.addEventListener('pointermove', function (e) {
        if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) { moved = true; cancel(); }
      });
      b.addEventListener('pointerup', cancel);
      b.addEventListener('pointercancel', cancel);
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
  }

  function openMyForm(idx) {
    var list = myAdhkar();
    var cur = idx >= 0 ? list[idx] : null;
    var html = '<h3>' + (cur ? 'تعديل ذكر' : 'إضافة ذكر') + '</h3>' +
      '<div class="setting-block"><h4>نص الذكر</h4>' +
      '<textarea id="my-text" rows="5" style="width:100%;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-family:inherit;font-size:15px;line-height:1.9">' + esc(cur ? cur.text : '') + '</textarea></div>' +
      '<div class="setting-block"><h4>العدد</h4>' +
      '<input id="my-count" type="number" min="0" inputmode="numeric" placeholder="سيبه فاضي لعدّاد مفتوح" value="' + (cur && cur.count ? cur.count : '') + '" style="width:100%;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-family:inherit;font-size:15px">' +
      '<div class="hint">لو سيبت العدد فاضي، العدّاد بيزود من غير سقف.</div></div>' +
      '<div class="hint">ده ذكر من عندك، مش من كتاب — وبيظهر في «أذكاري» لوحده.</div>' +
      '<div class="close-row"><button class="btn-line" id="my-save" type="button">حفظ</button></div>';
    openSheet(html);
    $('#my-save').addEventListener('click', function () {
      var text = ($('#my-text').value || '').trim();
      if (!text) { $('#my-text').focus(); return; }
      var c = parseInt($('#my-count').value, 10);
      var count = isNaN(c) || c <= 0 ? null : c;
      var l = myAdhkar();
      if (cur) { l[idx] = { id: cur.id, text: text, count: count, updated: Date.now() }; }
      else { l.push({ id: 'm' + Date.now().toString(36), text: text, count: count, created: Date.now() }); }
      saveMyAdhkar(l);
      closeSheet();
      renderMyBar();
      openMyList();
    });
  }

  /* ---------- du'as ---------- */
  var KHATM_DUA = [
    'اللهم ارحمني بالقرآن وأجعله لي إمامًا ونورًا وهدى ورحمة.',
    'اللهم ذكرني منه ما نسيت وعلمني منه ما جهلت وارزقني تلاوته آناء الليل وأطراف النهار واجعله لي حجة يا رب العالمين.',
    'اللهم أصلح لي ديني الذي هو عصمة أمري، وأصلح لي دنياي التي فيها معاشي، وأصلح لي آخرتي التي فيها معادي، وأجعل الحياة زيادة لي في كل خير وأجعل الموت راحة لي من كل شر.',
    'اللهم اجعل خير عمري آخره وخير عملي خواتمه وخير أيامي يوم ألقاك فيه.',
    'اللهم إني أسألك عيشة هنية وميتة سوية ومردًا غير مخز ولا فاضح.',
    'اللهم إني أسألك خير المسألة وخير الدعاء وخير النجاح وخير العلم وخير العمل وخير الثواب وخير الحياة وخير الممات وثبتني وثقل موازيني وحقق إيماني وارفع درجتي وتقبل صلاتي واغفر خطيئاتي وأسألك العلا من الجنة.',
    'اللهم إني أسألك موجبات رحمتك وعزائم مغفرتك والسلامة من كل إثم والغنيمة من كل بر والفوز بالجنة والنجاة من النار.',
    'اللهم أحسن عاقبتنا في الأمور كلها، وأجرنا من خزي الدنيا وعذاب الآخرة.',
    'اللهم اقسم لنا من خشيتك ما تحول به بيننا وبين معصيتك ومن طاعتك ما تبلغنا بها جنتك ومن اليقين ما تهون به علينا مصائب الدنيا ومتعنا بأسماعنا وأبصارنا وقوتنا ما أحييتنا واجعله الوارث منا واجعل ثأرنا على من ظلمنا وانصرنا على من عادانا ولا تجعل مصيبتنا في ديننا ولا تجعل الدنيا أكبر همنا ولا مبلغ علمنا ولا تسلط علينا من لا يرحمنا.',
    'اللهم لا تدع لنا ذنبا إلا غفرته ولا هما إلا فرجته ولا دينا إلا قضيته ولا حاجة من حوائج الدنيا والآخرة إلا قضيتها يا أرحم الراحمين.',
    'ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار، وصلى الله على سيدنا ونبينا محمد وعلى آله وأصحابه الأخيار وسلم تسليما كثيرا.'
  ];

  function openKhatmDua() {
    var html = '<h3>دعاء ختم القرآن</h3><div class="dua-khatm">';
    KHATM_DUA.forEach(function (t) { html += '<p>' + esc(t) + '</p>'; });
    html += '</div><div class="dua-src">الدعاء المتداول عند ختم القرآن، بنصّه كما نُشر في المواقع المصرية (دار الهلال ومصراوي). ' +
      'ولم يثبت عن النبي ﷺ دعاء مخصوص للختم، لكن السلف استحبّوا الدعاء عنده؛ كان أنس بن مالك رضي الله عنه إذا أراد الختم جمع أهله ودعا.</div>';
    openSheet(html);
  }

  /* أبواب الصحيحين في البيانات بالإنجليزي — نعرض العربي بس، وأي باب مش معروف ميتعرضش */
  var HAD_SECTIONS = {
    'revelation': 'الوحي',
    'belief': 'الإيمان',
    "virtues of the qur'an": 'فضائل القرآن',
    'the book of faith': 'كتاب الإيمان',
    'the book of purification': 'كتاب الطهارة',
    'the book of zakat': 'كتاب الزكاة',
    'the book pertaining to the remembrance of allah, supplication, repentance and seeking forgiveness': 'كتاب الذكر والدعاء والتوبة والاستغفار',
    'the book of prayers': 'كتاب الصلاة',
    'the book of fasting': 'كتاب الصوم',
    'the book of marriage': 'كتاب النكاح',
    'the book of virtues': 'كتاب الفضائل',
    'the book of knowledge': 'كتاب العلم',
    'the book of janaiz': 'كتاب الجنائز',
    'the book of pilgrimage': 'كتاب الحج',
    'the book of jihad and expedition': 'كتاب الجهاد والسير',
    'the book of drinks': 'كتاب الأشربة',
    'the book of manumission': 'كتاب العتق',
    'the book of sales': 'كتاب البيوع',
    'the book of wasaya': 'كتاب الوصايا',
    'the book of gifts': 'كتاب الهبة',
    'the book of witnesses': 'كتاب الشهادات',
    'the book of peacemaking': 'كتاب الصلح',
    'the book of conditions': 'كتاب الشروط',
    'the book of wasiyya': 'كتاب الوصية',
    'the book of oaths': 'كتاب الأيمان',
    'the book of shares of inheritance': 'كتاب الفرائض',
    'the book of prescribed punishments': 'كتاب الحدود',
    'the book of jihad': 'كتاب الجهاد',
    'the book of commentary on the quran': 'كتاب التفسير',
    'the book of repentance': 'كتاب التوبة',
    'the book of the merits of the companions': 'كتاب فضائل الصحابة',
    'the book of the virtues of the prophet': 'كتاب فضائل النبي ﷺ',
    'the book of destiny': 'كتاب القدر',
    'the book of paradise': 'كتاب الجنة',
    'the book of tribulations': 'كتاب الفتن',
    'the book of zuhd': 'كتاب الزهد',
    'the book of dreams': 'كتاب الرؤيا'
  };
  function hadSectionAr(s) {
    if (!s) return '';
    var k = String(s).trim().toLowerCase();
    if (/[\u0600-\u06FF]/.test(k)) return s;   /* عربي أصلًا */
    return HAD_SECTIONS[k] || '';
  }
  /* نص الحديث للعرض: أقواس عربية «» بدل اللاتينية، ومنع وقوع علامة الترقيم في سطر لوحدها */
  function hadText(t) {
    var s = String(t || '');
    var open = true;
    s = s.replace(/"/g, function () { open = !open; return open ? '»' : '«'; });
    s = s.replace(/\s+([.،؛:!?])/g, '\u00A0$1');
    return s;
  }
  function hadithItems(q) {
    var d = state.hadith;
    if (!d) return [];
    var nq = normAr(q || '');
    if (!nq) return d.items;
    return d.items.filter(function (it) {
      return normAr(it.text || '').indexOf(nq) >= 0 ||
        normAr(it.book || '').indexOf(nq) >= 0 ||
        normAr(it.section || '').indexOf(nq) >= 0 ||
        String(it.number) === (q || '').trim();
    });
  }
  function renderHadithList(q) {
    var box = $('#had-list'); if (!box) return;
    var items = hadithItems(q);
    if (!items.length) {
      box.innerHTML = '<div class="about" style="text-align:center;padding:18px 8px">مفيش حديث فيه «' + esc(q) + '». جرّب كلمة تانية.</div>';
      return;
    }
    var html = '<div class="qir-meta">' + ar(items.length) + ' حديث</div>';
    items.slice(0, 60).forEach(function (it, i) {
      html += '<div class="dua-item had-hit" data-h="' + items.indexOf(it) + '" role="button" tabindex="0">' +
        '<div class="ztext" style="font-size:15.5px">' + esc(hadText(it.text)) + '</div>' +
        '<div class="dref"><span>' + esc(it.book) + ' · حديث ' + ar(it.number) + (hadSectionAr(it.section) ? ' · ' + esc(hadSectionAr(it.section)) : '') + '</span></div></div>';
    });
    if (items.length > 60) html += '<div class="qir-meta">بيان أول ' + ar(60) + ' من ' + ar(items.length) + ' — ضيّق البحث</div>';
    box.innerHTML = html;
    $$('#had-list .had-hit').forEach(function (el) {
      el.addEventListener('click', function () {
        var it = items[+el.dataset.h];
        if (it) openHadithOne(it);
      });
    });
  }
  function openHadithOne(it) {
    openSheet('<h3>حديث ' + ar(it.number) + '</h3>' +
      '<div class="section-sub">' + esc(it.book) + (hadSectionAr(it.section) ? ' · ' + esc(hadSectionAr(it.section)) : '') + '</div>' +
      '<div class="ztext" style="font-size:17px;line-height:2.1;margin-top:8px">' + esc(hadText(it.text)) + '</div>' +
      '<div class="dua-src">المصدر: بيانات أحاديث عربية مفتوحة (رخصة ملك عام) — ' + esc(it.book) + '، رقم ' + ar(it.number) + ' كما في المجموعة.</div>');
  }
  function openHadith() {
    var d = state.hadith;
    if (!d) {
      openSheet('<h3>الأحاديث</h3><p class="about">جارٍ التحميل…</p>');
      Promise.all([dfetch('data/hadith.json').then(function (r) { return r.json(); }),
        dfetch('data/hadith-extra.json?v=179').then(function (r) { return r.json(); }).catch(function () { return { items: [] }; })
      ]).then(function (rs) {
        var dd = rs[0]; dd.items = dd.items.concat(rs[1].items || []);
        state.hadith = dd; openHadith();
      }).catch(function () { openSheet('<h3>الأحاديث</h3><p class="about">محتاجة إنترنت أول مرة.</p>'); });
      return;
    }
    openSheet('<h3>أحاديث نبوية</h3><div class="section-sub">' + ar(d.items.length) +
      ' حديثًا: الصحيحان والأربعون النووية والقدسية، بالنص ورقم الحديث</div>' +
      '<div class="had-tabs"><button class="htab" id="had-books">فهرس الصحيحين — باب باب</button></div>' +
      '<div class="search-wrap"><input id="had-search" type="search" placeholder="ابحث في نص الحديث" autocomplete="off"></div>' +
      '<button id="had-general-search" class="ghost-btn" style="width:100%;margin:2px 0 12px">بحث في التفسير والأحاديث</button>' +
      '<div id="had-list"></div>' +
      '<div class="dua-src">المصدر: بيانات أحاديث عربية مفتوحة (رخصة ملك عام) — نسختا البخاري ومسلم بالعربية، والأرقام أرقام المجموعة نفسها. النص منسوخ كما هو دون تغيير.</div>');
    renderHadithList('');
    var inp = $('#had-search');
    if (inp) inp.addEventListener('input', function () { renderHadithList(inp.value); });
    var hb = $('#had-books');
    if (hb) hb.addEventListener('click', function () { openHadBooks('bukhari'); });
    var gs = $('#had-general-search');
    if (gs) gs.addEventListener('click', openGeneralSearch);
  }


  /* ================= فهرس الصحيحين: تحميل الكتاب كامل مرة واحدة، تخزين محلي، وتصفح باب-باب ================= */
  var HAD_BOOKS = null, HAD_DB = null, HAD_CTRL = null;
  var HAD_SIZE = { bukhari: '9 ميجا', muslim: '8 ميجا' };
  var HAD_TITLE = { bukhari: 'صحيح البخاري', muslim: 'صحيح مسلم' };
  function hadDB() {
    if (HAD_DB) return HAD_DB;
    HAD_DB = new Promise(function (res, rej) {
      var r = indexedDB.open('mushaf-hadith', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('books'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return HAD_DB;
  }
  function hadGet(k) {
    return hadDB().then(function (db) {
      return new Promise(function (res) {
        var q = db.transaction('books', 'readonly').objectStore('books').get(k);
        q.onsuccess = function () { res(q.result || null); };
        q.onerror = function () { res(null); };
      });
    }).catch(function () { return null; });
  }
  function hadPut(k, v) {
    return hadDB().then(function (db) {
      return new Promise(function (res, rej) {
        var q = db.transaction('books', 'readwrite').objectStore('books').put(v, k);
        q.onsuccess = function () { res(true); };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  function hadBookName(which, n) {
    if (!HAD_BOOKS) return '';
    var row = (HAD_BOOKS[which] || []).filter(function (x) { return String(x.n) === String(n); })[0];
    return row ? row.ar : '';
  }
  function openHadBooks(which) {
    if (!HAD_BOOKS) {
      openSheet('<h3>فهرس الصحيحين</h3><p class="about">جارٍ التحميل…</p>');
      dfetch('data/hadith-books.json?v=185').then(function (r) { return r.json(); }).then(function (d) {
        HAD_BOOKS = d; openHadBooks(which);
      }).catch(function () { openSheet('<h3>فهرس الصحيحين</h3><p class="about">محتاج إنترنت أول مرة.</p>'); });
      return;
    }
    var tabs = '<div class="had-tabs">' +
      '<button class="htab' + (which === 'bukhari' ? ' on' : '') + '" data-b="bukhari">صحيح البخاري</button>' +
      '<button class="htab' + (which === 'muslim' ? ' on' : '') + '" data-b="muslim">صحيح مسلم</button></div>';
    openSheet('<h3>فهرس الصحيحين</h3>' + tabs + '<div id="hb-state"><p class="about">جارٍ الفحص…</p></div>');
    $$('#sheet-body .htab').forEach(function (b) {
      b.addEventListener('click', function () { openHadBooks(b.dataset.b); });
    });
    hadGet(which).then(function (rec) {
      var box = $('#hb-state'); if (!box) return;
      if (!rec || !rec.items) {
        box.innerHTML = '<div class="hb-dl">' +
          '<div class="hb-dl-t">تحميل ' + HAD_TITLE[which] + ' كامل</div>' +
          '<div class="hb-dl-s">' + ar((HAD_BOOKS[which] || []).length) + ' كتابًا · حجم التحميل ' + HAD_SIZE[which] + ' · يتحمّل مرة واحدة ويتحفظ على الجهاز ويشتغل بلا إنترنت بعد كده</div>' +
          '<button class="btn-primary" id="hb-start">تحميل الآن</button>' +
          '<div class="hb-note">التحميل بيستهلك بيانات الإنترنت مرة واحدة بس.</div></div>';
        $('#hb-start').addEventListener('click', function () { dlHadBook(which); });
        return;
      }
      var list = HAD_BOOKS[which] || [];
      var html = '<div class="section-sub">' + ar(list.length) + ' كتابًا · محمّل على الجهاز ويعمل بلا إنترنت</div><div id="hb-list">';
      list.forEach(function (b) {
        html += '<div class="dua-item hb-row" data-n="' + b.n + '" role="button" tabindex="0">' +
          '<div class="ztext" style="font-size:15px">' + esc(b.ar) + '</div>' +
          '<div class="dref"><span>الأحاديث ' + ar(b.from) + '–' + ar(b.to) + '</span></div></div>';
      });
      html += '</div>';
      box.innerHTML = html;
      $$('#hb-list .hb-row').forEach(function (row) {
        row.addEventListener('click', function () { openHadChapter(which, row.dataset.n); });
      });
    });
  }
  function dlHadBook(which) {
    var box = $('#hb-state'); if (!box) return;
    box.innerHTML = '<div class="hb-dl"><div class="hb-dl-t">جارٍ تحميل ' + HAD_TITLE[which] + '</div>' +
      '<div class="hb-bar"><span id="hb-fill"></span></div>' +
      '<div class="hb-dl-s" id="hb-pct">0%</div>' +
      '<button class="htab" id="hb-cancel">إلغاء التحميل</button></div>';
    HAD_CTRL = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    $('#hb-cancel').addEventListener('click', function () {
      if (HAD_CTRL) HAD_CTRL.abort();
      openHadBooks(which);
    });
    var url = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-' + which + '.min.json';
    var opt = HAD_CTRL ? { signal: HAD_CTRL.signal } : {};
    dfetch(url, opt).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      var total = +(r.headers.get('content-length') || 0), got = 0, chunks = [];
      if (!r.body || !r.body.getReader) return r.text();
      var reader = r.body.getReader();
      function pump() {
        return reader.read().then(function (x) {
          if (x.done) return;
          got += x.value.length;
          if (total) {
            var pct = Math.min(99, Math.round(got * 100 / total));
            var f = $('#hb-fill'), p2 = $('#hb-pct');
            if (f) f.style.width = pct + '%';
            if (p2) p2.textContent = pct + '%';
          }
          chunks.push(x.value);
          return pump();
        });
      }
      return pump().then(function () {
        var all = new Uint8Array(got), off = 0;
        chunks.forEach(function (c) { all.set(c, off); off += c.length; });
        return new TextDecoder('utf-8').decode(all);
      });
    }).then(function (txt) {
      var d = JSON.parse(txt);
      var items = (d.hadiths || []).map(function (h) {
        var b = (h.reference && h.reference.book) || 0;
        return { n: h.hadithnumber, b: b, t: h.text };
      });
      return hadPut(which, { items: items, at: Date.now() });
    }).then(function () {
      openHadBooks(which);
    }).catch(function (e) {
      if (e && e.name === 'AbortError') return;
      var b2 = $('#hb-state');
      if (b2) b2.innerHTML = '<div class="hb-dl"><div class="hb-dl-t">التحميل ما كملش</div>' +
        '<div class="hb-dl-s">اتأكد من الاتصال وجرّب تاني. مفيش حاجة اتخزنت ناقصة.</div>' +
        '<button class="btn-primary" id="hb-retry">إعادة المحاولة</button></div>';
      var rt = $('#hb-retry');
      if (rt) rt.addEventListener('click', function () { dlHadBook(which); });
    });
  }
  function openHadChapter(which, n) {
    hadGet(which).then(function (rec) {
      if (!rec || !rec.items) { openHadBooks(which); return; }
      var items = rec.items.filter(function (x) { return String(x.b) === String(n); });
      var name = hadBookName(which, n) || (HAD_TITLE[which] + ' — كتاب ' + ar(n));
      var html = '<h3>' + esc(name) + '</h3>' +
        '<div class="section-sub">' + HAD_TITLE[which] + ' · ' + ar(items.length) + ' حديثًا</div>' +
        '<div class="had-tabs"><button class="htab" id="hb-back">رجوع للفهرس</button></div>';
      if (!items.length) html += '<p class="about">مفيش أحاديث في الكتاب ده في النسخة المحمّلة.</p>';
      items.forEach(function (it) {
        html += '<div class="dua-item"><div class="ztext" style="font-size:15.5px">' + esc(hadText(it.t)) + '</div>' +
          '<div class="dref"><span>' + HAD_TITLE[which] + ' · حديث ' + ar(it.n) + '</span></div></div>';
      });
      html += '<div class="dua-src">المصدر: بيانات أحاديث عربية مفتوحة (رخصة ملك عام) — ' + HAD_TITLE[which] + '، الترقيم كما في المجموعة.</div>';
      openSheet(html);
      var bk = $('#hb-back'); if (bk) bk.addEventListener('click', function () { openHadBooks(which); });
    });
  }

  function openDuas() {
    var d = state.duas;
    if (!d) {
      /* v513: الشيت كان بيقول «محتاجة إنترنت» وهو لسه ما حمّلش البيانات أصلًا */
      openSheet('<h3>أدعية القرآن</h3><p class="about">بيت حمّل الأدعية…</p>');
      dfetch('data/duas.json').then(function (r) { return r.json(); }).then(function (x) {
        state.duas = x; openDuas();
      }).catch(function () {
        var b = $('#sheet-body');
        if (b) b.innerHTML = '<h3>أدعية القرآن</h3><p class="about">محتاجة إنترنت أول مرة.</p>';
      });
      return;
    }
    var html = '<h3>أدعية القرآن</h3><div class="section-sub">' + d.items.length + ' دعاءً · ' +
      'المصدر: موضوع «الأدعية الواردة في القرآن الكريم» — الموسوعة القرآنية</div>';
    d.items.forEach(function (it) {
      html += '<div class="dua-item"><div class="dtext">' + esc(it.text) + '</div>' +
        '<div class="dref"><span>سورة ' + esc(it.surah) + ' · آية ' + ar(it.a) + '</span>' +
        '<button class="dgo" data-s="' + it.s + '" data-a="' + it.a + '">افتح في المصحف</button></div></div>';
    });
    openSheet(html);
    $$('#sheet-body .dgo').forEach(function (b) {
      b.addEventListener('click', function () {
        closeSheet();
        setTimeout(function () { openSurah(+b.dataset.s, +b.dataset.a); }, 180);
      });
    });
  }

  /* ---------- last read ---------- */
  var saveTimer = null;
  /* أثناء فتح التطبيق ما نسجّلش موضع: التمرير الآلي للاستكمال كان بيكتب موضع غلط */
  var bootQuiet = true;
  function trackLastRead() {
    if (bootQuiet) return;
    if (state.view !== 'read' || !state.surah) return;
    var ayahs = $$('#mushaf .ayah');
    if (!ayahs.length) return;
    var tb = $('#topbar').getBoundingClientRect();
    /* لو الشريط مش ثابت لأي سبب، الخط المرجعي يبقى أعلى الشاشة */
    var top = Math.max(tb.bottom, 0) + 8;
    var best = ayahs[0];
    for (var i = 0; i < ayahs.length; i++) {
      var r = ayahs[i].getBoundingClientRect();
      if (r.bottom > top + 40) { best = ayahs[i]; break; }
    }
    var n = +best.dataset.a;
    if (state.activeKhatma) { savePos(state.surah.n, n); return; }
    if (!state.last || state.last.s !== state.surah.n || state.last.a !== n) {
      state.last = { s: state.surah.n, a: n };
      write('last', state.last);
      renderResume();
    }
  }

  /* ---------- wiring ---------- */
  function wire() {
    $('#player-stop').addEventListener('click', stopAudio);
    /* v480: بطاقة الكلمة والأحكام بتشتغل في وضعي القراءة — التمرير (#mushaf) وتقليب الصفحات (#page-body).
       قبل كده كانت متوصّلة على #mushaf بس، فلمس الكلمة في وضع الصفحات مكانش بيعمل حاجة. */
    function wireReadTaps(host) {
      if (!host || host.dataset.tapsWired) return;
      host.dataset.tapsWired = '1';
      /* ضغطة طويلة على كلمة ملوّنة = معنى الكلمة (الضغطة العادية = الحكم التجويدى فقط) */
      var t = null, sx = 0, sy = 0, longDone = false;
      host.addEventListener('pointerdown', function (e) {
        var w = e.target.closest ? e.target.closest('.word') : null;
        if (!w) return;
        sx = e.clientX; sy = e.clientY; longDone = false;
        t = setTimeout(function () {
          t = null; longDone = true;
          if (w.dataset.tj) openTajweedRule(w);
        }, 650);
      });
      host.addEventListener('pointermove', function (e) {
        if (!t) return;
        if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) { clearTimeout(t); t = null; }
      });
      var cancel = function () { if (t) { clearTimeout(t); t = null; } };
      host.addEventListener('pointerup', cancel);
      host.addEventListener('pointercancel', cancel);
      host.addEventListener('click', function (e) {
        var num = e.target.closest('.ayah-num');
        if (num) { var nw = num.closest('.ayah'); openAyahActions(nw && nw.dataset.s ? +nw.dataset.s : null, +num.dataset.a); return; }
        var rm = e.target.closest('.rub-mark');
        if (rm && state.qmap) {
          var qq = state.quarters.filter(function (x) { return x.n === +rm.dataset.rub; })[0];
          if (qq) { openRubInfo(qq); return; }
        }
        var sj = e.target.closest('.sajda-mark');
        if (sj) {
          var aw = sj.closest('.word');
          var ac = sj.closest('.ayah');
          openSajda(state.surah ? state.surah.n : 0, ac ? +ac.dataset.a : (aw ? +aw.dataset.a : 0));
          return;
        }
        var w = e.target.closest('.word');
        if (!w) return;
        /* ضغطة = شاشة الكلمة (معناها + حكمها لو عليها حكم)، ضغطة مطوّلة = شرح الحكم التفصيلي */
        openWord(+w.dataset.s, +w.dataset.a, +w.dataset.w, (w.dataset.tj || '').split(' ').filter(Boolean), w.dataset.tjn || '');
      });
      host.addEventListener('click', function (e) {
        var b = e.target.closest('[data-end]');
        if (!b) return;
        if (b.dataset.end === 'dua') openKhatmDua();
        else openKhatma();
      });
    }
    wireReadTaps($('#mushaf'));
    wireReadTaps($('#page-body'));
    on('#btn-dua-khatm', openKhatmDua);
    on('#btn-duas', openDuas);
    on('#btn-daily', openDaily);
    on('#btn-ramadan', openRamadan);
    on('#btn-ayart-back', function () { setView('home'); });
    $$('#ayart-bgs [data-abg]').forEach(function (b) {
      b.addEventListener('click', function () {
        AYART.bg = b.dataset.abg;
        $$('#ayart-bgs [data-abg]').forEach(function (x) { x.classList.toggle('active', x === b); });
        ayartRedraw();
      });
    });
    $$('#ayart-colors [data-acol]').forEach(function (b) {
      b.addEventListener('click', function () {
        AYART.color = b.dataset.acol;
        $$('#ayart-colors [data-acol]').forEach(function (x) { x.classList.toggle('sel', x === b); });
        ayartRedraw();
      });
    });
    $$('#ayart-pos [data-apos]').forEach(function (b) {
      b.addEventListener('click', function () {
        AYART.pos = b.dataset.apos;
        $$('#ayart-pos [data-apos]').forEach(function (x) { x.classList.toggle('active', x === b); });
        ayartRedraw();
      });
    });
    (function () {
      var r = $('#ayart-size');
      if (r) r.addEventListener('input', function () {
        AYART.size = +r.value;
        var v = $('#ayart-size-v'); if (v) v.textContent = ar(AYART.size);
        ayartRedraw();
      });
      var f = $('#ayart-file');
      if (f) f.addEventListener('change', function () {
        var file = f.files && f.files[0];
        if (!file) return;
        var fr = new FileReader();
        fr.onload = function () {
          var im = new Image();
          im.onload = function () { AYART.img = im; AYART.bg = 'img'; $$('#ayart-bgs [data-abg]').forEach(function (x) { x.classList.toggle('active', x.dataset.abg === 'img'); }); ayartRedraw(); };
          im.src = fr.result;
        };
        fr.readAsDataURL(file);
      });
      var sv = $('#ayart-save'); if (sv) sv.addEventListener('click', ayartSave);
      /* v499: جدولة بطاقات الآية */
      (function () {
        var save = function () { aycardSync(); aycardSchedule(); };
        var on = $('#aycard-on');
        if (on) on.addEventListener('change', function () {
          var c = aycardCfg();
          c.on = !!on.checked;
          if (c.on && 'Notification' in window && Notification.permission === 'default') {
            try { Notification.requestPermission(); } catch (e) { }
          }
          if (c.on) c.last = 0;
          aycardSave(c); save();
        });
        $$('#aycard-mode [data-cmode]').forEach(function (x) {
          x.addEventListener('click', function () { var c = aycardCfg(); c.mode = x.dataset.cmode; aycardSave(c); save(); });
        });
        $$('#aycard-hours-tabs [data-chours]').forEach(function (x) {
          x.addEventListener('click', function () { var c = aycardCfg(); c.hours = +x.dataset.chours; aycardSave(c); save(); });
        });
        $$('#aycard-scope [data-cscope]').forEach(function (x) {
          x.addEventListener('click', function () { var c = aycardCfg(); c.scope = x.dataset.cscope; c.ptr = { s: +c.s1 || 1, a: +c.a1 || 1 }; aycardSave(c); save(); });
        });
        var tm = $('#aycard-time');
        if (tm) tm.addEventListener('change', function () { var c = aycardCfg(); c.time = tm.value || '07:30'; aycardSave(c); save(); });
        [['#aycard-s1', 's1'], ['#aycard-s1b', 's1'], ['#aycard-s2', 's2'], ['#aycard-a1', 'a1'], ['#aycard-a2', 'a2']].forEach(function (pair) {
          var el = $(pair[0]);
          if (!el) return;
          el.addEventListener('change', function () {
            var c = aycardCfg();
            c[pair[1]] = Math.max(1, +el.value || 1);
            if (pair[1] === 's1' || pair[1] === 'a1') c.ptr = { s: +c.s1 || 1, a: +c.a1 || 1 };
            aycardSave(c); save();
          });
        });
        var pv = $('#aycard-preview');
        if (pv) pv.addEventListener('click', function () { aycardFire(); });
        aycardSync();
        if (aycardCfg().on) aycardSchedule();
      })();
      var sh = $('#ayart-share'); if (sh) sh.addEventListener('click', ayartShare);
    })();
    on('#btn-rmd-back', function () { setView('home'); });
    $$('#rmd-tabs [data-rtab]').forEach(function (b) { b.addEventListener('click', function () { rmdTab(b.dataset.rtab); }); });
    try { rmdHomeSub(); } catch (e) { }
    on('#btn-hadith', openHadith);
    on('#btn-mutun', function () { openMutun(); });
    on('#btn-waqf', openWaqf);
    on('#btn-go-tajweed', function () { setView('tajweed'); });
    on('#btn-tj-back', function () { setView('home'); });
    on('#btn-tj-settings', openSettings);
    on('#btn-tj-legend2', openTajweedLegend);

    on('#btn-tj-rules', openRulesDoc);
    on('#btn-sources-all', openSources);
    on('#btn-umrah', openUmrah);
    on('#btn-umrah-back', function () { setView('home'); });
    on('#btn-src-back', function () { setView('home'); });
    on('#btn-sahaba-back', function () { setView('home'); });
    on('#btn-makharij', openMakharij);
    var mjBody = $('#makharij-body');
    if (mjBody) mjBody.addEventListener('click', function (e) { if (e.target.closest('#btn-plate')) openPlate(); });
    on('#btn-bookmarks', openBookmarks);
    on('#btn-bmk', function () {
      var p = bmkCurPage();
      toggleBmk(p);
    });
    on('#btn-ghazawat', openGhazawat);
    on('#btn-sahaba', openSahaba);
    on('#btn-futuhat', openFutuhat);
    on('#btn-qurra', openQurra);
    on('#btn-anbiya', openAnbiya);
    on('#btn-quiz', function () { openQuiz(); });
    on('#btn-qiraat', function () { openQiraat(); });
    on('#btn-khatmas', openKhatmas);
    on('#btn-go-index', openIndex);
    on('#btn-go-khatma', openKhatma);
    on('#btn-go-azkar', openAzkar);
    on('#dh-count', function () { bumpDhikr(); });
    /* v516: اتشال هاندلر click بتاع v491 — كان بيعدّ مع pointerup في الضغطة الواحدة (عدّ ٢) */
    on('#dh-prev', function () { dhikrStep(-1); });
    /* v418: شريط الخط بقى أيقونة Aa — بيفتح popover ويقفل بالضغط برّه */
    (function () {
      var b = $('#dh-fs-btn'), pop = $('#dh-fs-pop');
      if (!b || !pop) return;
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var open = pop.hidden;
        pop.hidden = !open;
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', function (ev) {
        if (pop.hidden) return;
        if (pop.contains(ev.target) || b.contains(ev.target)) return;
        pop.hidden = true;
        b.setAttribute('aria-expanded', 'false');
      });
    })();
    /* v496: زر ✦ لخلفيات صفحة الذكر — بار فيه ٤ خلفيات، والاختيار يتحفظ */
    (function () {
      var b = $('#dh-bg-btn'), bar = $('#dh-bgs'), fsBtn = $('#dh-fs-btn'), fsPop = $('#dh-fs-pop');
      if (!b || !bar) return;
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var open = bar.hidden;
        bar.hidden = !open;
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open && fsPop) { fsPop.hidden = true; if (fsBtn) fsBtn.setAttribute('aria-expanded', 'false'); }
      });
      bar.addEventListener('click', function (ev) {
        var sw = ev.target && ev.target.closest ? ev.target.closest('.dh-bg-sw') : null;
        if (!sw) return;
        ev.stopPropagation();
        applyDhikrBg(sw.dataset.dhbg);
      });
      document.addEventListener('click', function (ev) {
        if (bar.hidden) return;
        if (bar.contains(ev.target) || b.contains(ev.target)) return;
        bar.hidden = true;
        b.setAttribute('aria-expanded', 'false');
      });
    })();
    on('#dh-next', function () { dhikrStep(1); });
    on('#dh-list', function () { if (state.dhikr && state.dhikr.mine) openMyList(); else if (state.dhikr) openAzkarCat(state.dhikr.cat); });
    on('#dh-cat', function () { if (state.dhikr && state.dhikr.mine) openMyList(); else if (state.dhikr) openAzkarCat(state.dhikr.cat); });
    on('#btn-my-azkar', openMyList);
    (function () {
      var rng = $('#dh-fs');
      if (rng) rng.addEventListener('input', function (e) { applyDhikrFs(+e.target.value); });
      var host = $('#view-dhikr');
      if (!host) return;
      var d0 = 0, fs0 = 0;
      host.addEventListener('touchstart', function (e) {
        if (e.touches.length === 2) {
          dhikrPinching = true; d0 = touchDist(e.touches) || 1; fs0 = dhikrFs();
        }
      }, { passive: true });
      host.addEventListener('touchmove', function (e) {
        if (dhikrPinching && e.touches.length === 2) {
          var d = touchDist(e.touches);
          var v = Math.round(fs0 * (d / d0));
          applyDhikrFs(Math.max(15, Math.min(32, v)));
        }
      }, { passive: true });
      host.addEventListener('touchend', function (e) {
        if (dhikrPinching && e.touches.length === 0) setTimeout(function () { dhikrPinching = false; }, 250);
      }, { passive: true });
    })();
    on('#btn-add-dhikr', function () { openMyForm(-1); });
    on('#btn-fav', openFavList);
    /* v522: خانة التاريخ — ضغطة تفتح الرزنامة جوه نفس الخانة، وأزرار التنقّل بتغيّر الشهر */
    function calCardTap(ev, inCal) {
      if (state.calSwiped) { state.calSwiped = false; return; }
      var nb = ev.target && ev.target.closest ? ev.target.closest('[data-cal-nav]') : null;
      if (nb) {
        ev.preventDefault(); ev.stopPropagation();
        state.dhCalMonth = (state.dhCalMonth || 0) + parseInt(nb.getAttribute('data-cal-nav'), 10);
        renderDateHosts();
        return;
      }
      var day = ev.target && ev.target.closest ? ev.target.closest('[data-cal-day]') : null;
      if (day) {
        state.calSel = day.getAttribute('data-cal-day');
        state.calForm = false;
        renderDateHosts();
        return;
      }
      if (ev.target.closest('[data-cal-add]')) {
        state.calForm = true;
        renderDateHosts();
        var inp = $('#cal-title'); if (inp) { try { inp.focus(); } catch (e) { } }
        return;
      }
      if (ev.target.closest('[data-cal-cancel]')) { state.calForm = false; renderDateHosts(); return; }
      if (ev.target.closest('[data-cal-save]')) {
        var t = $('#cal-title');
        var title = t ? String(t.value || '').trim() : '';
        if (!title) { if (t) { try { t.focus(); } catch (e) { } } return; }
        var key = state.calSel || calKey(localNow());
        var arr = calEvents();
        arr.push({ id: 'ev' + Date.now().toString(36), t: title, d: key });
        calSaveList(arr);
        state.calForm = false;
        renderDateHosts();
        return;
      }
      var del = ev.target.closest('[data-cal-del]');
      if (del) {
        var id = del.getAttribute('data-cal-del');
        calSaveList(calEvents().filter(function (e) { return e.id !== id; }));
        renderDateHosts();
        return;
      }
      if (inCal) return;                 /* v528: قسم التقويم بيفضل مفتوح على طول */
      state.dhCalOpen = !state.dhCalOpen;
      if (!state.dhCalOpen) { state.dhCalMonth = 0; state.calSel = null; state.calForm = false; }
      renderDateHosts();
    }
    ['#dh-date', '#cal-date'].forEach(function (sel) {
      var cel = $(sel);
      if (!cel) return;
      var inCal = (sel === '#cal-date');
      cel.addEventListener('click', function (ev) { calCardTap(ev, inCal); });
    });
    document.addEventListener('keydown', function (ev) {
      var el = $('#dh-date');
      if (!el || !el.classList.contains('open')) return;
      if (document.activeElement !== el) return;
      if (ev.key === 'Escape') { state.dhCalOpen = false; state.dhCalMonth = 0; renderDhikrDate(el); }
    });
    on('#dh-star', function () {
      var e = dhikrEntry();
      if (!e) return;
      var on = toggleStar(e.key);
      var sb = $('#dh-star');
      sb.textContent = on ? '★' : '☆';
      sb.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    /* v524: سحب يمين/شمال جوه الرزنامة يغيّر الشهر — بنفس اتجاه سحب الأذكار */
    (function () {
      ['#dh-date', '#cal-date'].forEach(function (sel) {
        var cal = $(sel);
        if (!cal) return;
        var inCal = (sel === '#cal-date');
        var openNow = function () { return inCal || state.dhCalOpen; };
        var sx = 0, sy = 0, tracking = false;
        cal.addEventListener('touchstart', function (e) {
          if (!openNow() || !e.touches || e.touches.length !== 1) { tracking = false; return; }
          tracking = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
        }, { passive: true });
        cal.addEventListener('touchend', function (e) {
          if (!tracking || !openNow() || !e.changedTouches || !e.changedTouches.length) return;
          tracking = false;
          var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
          if (Math.abs(dx) < 55 || Math.abs(dy) > Math.abs(dx)) return;
          state.calSwiped = true;
          setTimeout(function () { state.calSwiped = false; }, 400);
          state.dhCalMonth = (state.dhCalMonth || 0) + (dx > 0 ? 1 : -1);
          renderDateHosts();
        }, { passive: true });
      });
    })();
    (function () {
      var host = $('#view-dhikr');
      var px = 0, py = 0, pt = 0, moved = false, scrolled = false, startInCal = false;
      window.addEventListener('scroll', function () {
        scrolled = true;
        setTimeout(function () { scrolled = false; }, 450);
      }, { passive: true });
      host.addEventListener('pointerdown', function (e) {
        px = e.clientX; py = e.clientY; pt = Date.now(); moved = false;
      }, true);
      host.addEventListener('pointermove', function (e) {
        if (Math.abs(e.clientX - px) > 10 || Math.abs(e.clientY - py) > 10) moved = true;
      }, true);
      host.addEventListener('pointerup', function (e) {
        if (moved || scrolled || (Date.now() - pt) > 600) return;           // سحب أو تمرير أو ضغطة طويلة
        var t = e.target;
        if (t && t.closest && t.closest('button, a, input, select, textarea, label, .dh-cal')) return;  // أزرار وروابط وخانة التاريخ
        var sel = window.getSelection ? window.getSelection() : null;
        if (sel && !sel.isCollapsed && String(sel).trim()) return;          // تحديد نص
        bumpDhikr();
      }, true);
      host.addEventListener('touchstart', function (e) {
        if (!e.touches || e.touches.length !== 1) return;
        startInCal = !!(e.target && e.target.closest && e.target.closest('.dh-cal'));
        px = e.touches[0].clientX; py = e.touches[0].clientY; moved = false;
      }, { passive: true });
      host.addEventListener('touchend', function (e) {
        if (dhikrPinching || startInCal) return;
        if (!e.changedTouches || !e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - px, dy = e.changedTouches[0].clientY - py;
        if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
        dhikrStep(dx > 0 ? 1 : -1);                                        // سحب لليمين = التالي، لليسار = السابق
      }, { passive: true });
    })();
    on('#btn-go-prayer', openPrayer);
    on('#btn-go-calendar', openCalendar);
    initHubOrder();
    on('#btn-go-search', openSearch);
    $('#un-search').addEventListener('input', function (e) {
      unState.q = e.target.value;
      clearTimeout(unState.timer);
      unState.timer = setTimeout(renderUnified, 260);
    });
    $$('#un-filters .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        unState.kind = b.dataset.k;
        $$('#un-filters .chip').forEach(function (x) { x.classList.toggle('active', x === b); });
        renderUnified();
      });
    });
    $$('[data-seal]').forEach(function (el) { el.innerHTML = sealCompact(22); });
    $('#overlay').addEventListener('click', closeSheet);
    $('#btn-settings').addEventListener('click', openSettings);
    var sh0 = $('#btn-settings-home');
    if (sh0) sh0.addEventListener('click', openSettings);
    var i2 = $('#btn-go-index2');
    if (i2) i2.addEventListener('click', function () { var b = $('#btn-go-index'); if (b) b.click(); });
    var tjBtn = $('#btn-tj');
    if (tjBtn) {
      tjBtn.classList.toggle('active', !!state.settings.tajweed);
      tjBtn.setAttribute('aria-pressed', state.settings.tajweed ? 'true' : 'false');
      tjBtn.addEventListener('click', function () { applyTajweed(!state.settings.tajweed); });
    }
    bindPinch();
    var bidx = $('#btn-index');
    if (bidx) bidx.addEventListener('click', openIndex);
    $('#btn-back').addEventListener('click', function () { setView('home'); });
    $('#resume-card').addEventListener('click', function () {
      if (state.last) openSurah(state.last.s, state.last.a);
    });
    on('#btn-prev-surah', function () { navStep(-1); });
    on('#btn-next-surah', function () { navStep(1); });

    $$('#index-tabs .seg').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#index-tabs .seg').forEach(function (x) { x.classList.toggle('active', x === b); });
        var tab = b.dataset.tab;
        $('#list-surah').hidden = tab !== 'surah';
        $('#list-juz').hidden = tab !== 'juz';
        if ($('#list-rub')) $('#list-rub').hidden = tab !== 'rub';
        if ($('#list-sajda')) $('#list-sajda').hidden = tab !== 'sajda';
        if ($('#list-page')) { $('#list-page').hidden = tab !== 'page'; if (tab === 'page') renderPages(); }
        $('#surah-search-wrap').hidden = tab !== 'surah';
        $('#page-jump').hidden = tab !== 'page';
        if (tab === 'sajda') loadSajda(renderSajda);
      });
    });
    var asT = null;
    $('#idx-search').addEventListener('input', function (e) {
      clearTimeout(asT);
      var v = e.target.value;
      asT = setTimeout(function () { idxSearch(v); }, 200);
    });
    $$('#mode-seg button').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.dataset.mode); });
    });
    /* السحب: لفوق (الأساسي) ولليمين = الصفحة التالية، ولتحت وللشمال = السابقة */
    var pb = $('#page-body');
    var t0 = null, swFired = false;
    var SW_UP = 24, SW_OTHER = 34, SW_V = 0.45;   /* لفوق أخفّ عتبة، وهو الأساسي */
    function swScrollable(dir) {
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      var max = Math.max(0, (document.documentElement.scrollHeight || 0) - window.innerHeight);
      return dir > 0 ? (y < max - 4) : (y > 4);
    }
    function swBusy() {
      if (pinchBusy()) return true;
      if (document.body.classList.contains('pinching')) return true;
      var sel = window.getSelection && window.getSelection();
      if (sel && String(sel).length) return true;
      return false;
    }
    /* قرار الاتجاه: المسافة والسرعة معًا.
       فوق/تحت: نقلة سريعة (flick) أو الصفحة واصلة آخرها = تقليب، وسحب بطيء = تمرير عادي.
       يمين/شمال: المسافة وحدها. */
    var dragging = false;
    function swDecide(dx, dy, v) {
      var adx = Math.abs(dx), ady = Math.abs(dy);
      var flick = v >= SW_V;
      if (ady >= adx) {
        if (dy <= -SW_UP && (flick || !swScrollable(1))) return 1;      /* فوق → التالية */
        if (dy >= SW_OTHER && (flick || !swScrollable(-1))) return -1;  /* تحت → السابقة */
        return 0;
      }
      if (dx >= SW_OTHER) return 1;    /* يمين → التالية */
      if (dx <= -SW_OTHER) return -1;  /* شمال → السابقة */
      return 0;
    }
    function swVel(dx, dy) {
      var dt = Math.max(1, (window.performance && performance.now ? performance.now() : Date.now()) - t0.t);
      return Math.sqrt(dx * dx + dy * dy) / dt;
    }
    /* السحب التفاعلي: الصفحة تتبع الإصبع وتستقر عند الإفلات */
    function pageAxis() { return state.settings.mode === 'vpage' ? 'y' : 'x'; }
    function dragReset(animate) {
      pb.style.transition = animate ? 'transform .18s ease-out' : 'none';
      pb.style.transform = '';
      if (animate) setTimeout(function () { pb.style.transition = ''; }, 200);
    }
    pb.addEventListener('touchstart', function (e) {
      if (e.touches.length > 1 || swBusy() || state.settings.mode === 'scroll') { t0 = null; return; }
      var t = e.changedTouches[0];
      t0 = { x: t.clientX, y: t.clientY, t: (window.performance && performance.now ? performance.now() : Date.now()) };
      swFired = false; dragging = false;
      pb.style.transition = 'none';
    }, { passive: true });
    pb.addEventListener('touchmove', function (e) {
      if (!t0 || swFired) return;
      if (e.touches.length > 1 || swBusy()) { t0 = null; dragging = false; dragReset(true); return; }
      var t = e.touches[0];
      var dx = t.clientX - t0.x, dy = t.clientY - t0.y;
      var ax = pageAxis();
      var d = ax === 'x' ? dx : dy;
      var cross = ax === 'x' ? dy : dx;
      if (!dragging && Math.abs(d) > 10 && Math.abs(d) > Math.abs(cross)) {
        dragging = true;
        if (e.cancelable) e.preventDefault();
      }
      if (dragging) {
        if (e.cancelable) e.preventDefault();
        var lim = (ax === 'x' ? pb.clientWidth : pb.clientHeight) || 300;
        var eased = d * (1 - Math.min(0.55, Math.abs(d) / (lim * 2.6)));
        pb.style.transform = ax === 'x' ? ('translateX(' + eased + 'px)') : ('translateY(' + eased + 'px)');
      }
    }, { passive: false });
    pb.addEventListener('touchend', function (e) {
      if (!t0 || swFired || swBusy()) { t0 = null; dragging = false; dragReset(true); return; }
      var t = e.changedTouches[0];
      var dx = t.clientX - t0.x, dy = t.clientY - t0.y;
      var ax = pageAxis();
      var d = ax === 'x' ? dx : dy;
      var lim = (ax === 'x' ? pb.clientWidth : pb.clientHeight) || 300;
      var fast = swVel(dx, dy) >= 0.35;
      var dir = 0;
      if (dragging && (Math.abs(d) > lim * 0.22 || (fast && Math.abs(d) > 24))) dir = d < 0 ? 1 : -1;
      t0 = null;
      if (dir) {
        swFired = true;
        pb.style.transition = 'transform .18s ease-out';
        var out = (ax === 'x' ? 'translateX(' : 'translateY(') + (dir > 0 ? -1 : 1) * (lim + 40) + 'px)';
        pb.style.transform = out;
        setTimeout(function () {
          turnPage(dir);
          pb.style.transition = 'none';
          pb.style.transform = '';
          setTimeout(function () { pb.style.transition = ''; }, 30);
        }, 180);
      } else {
        dragging = false;
        dragReset(true);
      }
    }, { passive: true });
    pb.addEventListener('click', function (e) {
      if (pinchBusy()) return;
      if (e.target.closest('.word') || e.target.closest('.ayah-num') || e.target.closest('.sajda-mark')) return;
      var r = pb.getBoundingClientRect();
      var x = e.clientX - r.left;
      if (!r.width) return;
      if (x < r.width * 0.22) turnPage(1);
      else if (x > r.width * 0.78) turnPage(-1);
    });
    $('#page-go').addEventListener('click', jumpToPage);
    $('#page-num').addEventListener('keydown', function (e) { if (e.key === 'Enter') jumpToPage(); });
    $('#az-search').addEventListener('input', function (e) { renderAzkarList(e.target.value.trim()); });

    var tabTj = $('#tab-tj');
    if (tabTj) {
      tabTj.addEventListener('click', function () { applyTajweed(!state.settings.tajweed); });
      tabTj.classList.toggle('on', !!state.settings.tajweed);
      tabTj.setAttribute('aria-pressed', state.settings.tajweed ? 'true' : 'false');
    }
    $$('#tabbar .tab').forEach(function (t) {
      if (t.id === 'tab-tj') return;
      t.addEventListener('click', function () {
        var go = t.dataset.go;
        if (go === 'home') { setView('home'); }
        else if (go === 'index') { openMushafTab(); }
        else if (go === 'fihris') { openIndex(); }
        else if (go === 'prayer') { openPrayer(); }
        else if (go === 'khatma') { openKhatma(); }
        else if (go === 'azkar') { openAzkar(); }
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

    try { history.replaceState({ v: 'home' }, ''); } catch (e) { }
    window.addEventListener('popstate', function (e) {
      if (state.ignorePop) { state.ignorePop = false; return; }
      /* الرجوع الأول يقفل الشيت/البطاقة المفتوحة، وبعدها يرجع للصفحة اللي قبلها */
      var shEl = $('#sheet');
      if (state.navBack && (!shEl || shEl.hidden)) {
        var nb0 = state.navBack;
        state.navBack = null;
        restoreSheetFrom(nb0);
        return;
      }
      if (shEl && !shEl.hidden && state.navBack) {
        var nb = state.navBack;
        state.navBack = null;
        state.ignorePop = false;
        restoreSheetFrom(nb);
        return;
      }
      if (shEl && !shEl.hidden) {
        /* v251: المتصفح بيرجّع تمرير الصفحة لموضع المدخل السابق عند الرجوع،
           فلازم نرجّع موضع القراءة بعد قفل الشيت ونمنع تسجيل «أول السورة» */
        var keepPos = resumePos();
        state.restoring = true;
        state.userScrolled = false;
        state.restoreGraceUntil = Date.now() + 2000;
        state.sheetPushed = false;
        closeSheet(true);
        histGuard = false;
        if (state.view === 'read' && keepPos) {
          [0, 60, 200, 500, 900].forEach(function (ms) {
            setTimeout(function () { applyRestoreOffset(keepPos); }, ms);
          });
          setTimeout(function () { endRestoring(); }, 1600);
        } else {
          endRestoring();
        }
        return;
      }
      histGuard = true;
      var v = (e.state && e.state.v) || 'home';
      if (v === 'quiz' && e.state && e.state.run && state.quizRun) {
        /* v256: رجوع من المصحف للسؤال — نفس السؤال ونفس الحالة (DOM لسه موجود) */
        setView('quiz');
        histGuard = false;
        return;
      }
      if (state.view === 'quiz' && state.quizRun) {
        /* v255: رجوع أثناء اختبار شغال → صفحة الأسئلة (خطوة جوّه التطبيق، مش خروج ولا مصحف) */
        state.quizRun = null;
        renderQuizHome();
        histGuard = false;
        return;
      }
      if (v === 'quiz' && state.view === 'quiz') {
        state.quizRun = null;
        renderQuizHome();
        histGuard = false;
        return;
      }
      if (v === 'home') { setView('home'); }
      else if (v === 'index') { openIndex(); }
      else if (v === 'read') {
        /* v233: زرار الرجوع في الأندرويد يرجع لنفس الآية اللي كان واقف عليها */
        var keep = resumePos();
        state.restoreUntil = Date.now() + 1500;
        setView('read');
        restoreTo(keep, 'زرار الرجوع');
      }
      else { setView(v); }
      histGuard = false;
    });

    /* أي تفاعل حقيقي من المستخدم ينهي وضع الاسترجاع (فما بعدها الحفظ شغال عادي) */
    ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach(function (evt) {
      window.addEventListener(evt, function () { endRestoring(); state.userScrolled = true; state.restoreGraceUntil = 0; }, { passive: true, capture: true });
    });
    /* أي لمس أو تمرير من المستخدم ينهي فترة الكتم */
    ['pointerdown', 'touchstart', 'wheel'].forEach(function (evt) {
      window.addEventListener(evt, function () { bootQuiet = false; }, { passive: true });
    });
    window.addEventListener('scroll', function () {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(trackLastRead, 350);
      if (state.settings.mode === 'scroll') updateScrollMeta();
    }, { passive: true });

    // dst segmented initial state
    $$('.dst-switch .seg').forEach(function (x) {
      var on = x.dataset.dst === state.settings.dst;
      x.classList.toggle('active', on);
    });
  }

  /* ---------- quiz ---------- */
  function openQuiz() {
    /* نتذكر الصفحة اللي كان فيها قبل الاختبار عشان الرجوع يرجّعله */
    if (state.view !== 'quiz') {
      var lastRead = state.last || read('last', null);
      state.quizBack = {
        s: (state.surah && state.surah.n) || (lastRead && lastRead.s) || 0,
        a: (lastRead && lastRead.s === ((state.surah && state.surah.n) || 0)) ? lastRead.a : 0,
        page: state.page || 0, v: state.view
      };
    }
    setView('quiz');
    if (state.quizRun) { renderQuestion(); return; }   /* اختبار شغال: نرجّعه لسؤاله */
    if (state.quiz) { renderQuizHome(); return; }
    $('#quiz-body').innerHTML = '<div class="about">جارٍ التحميل…</div>';
    dfetch('data/quiz.json').then(function (r) { return r.json(); }).then(function (d) {
      state.quiz = d;
      state.quizTypes = {};
      d.types.forEach(function (t) { state.quizTypes[t.id] = t; });
      /* أسئلة معاني الكلمات: ملف مستقل، بنضمه لنفس المحرّك */
      /* v351: أسئلة من بيانات بقية الأقسام */
      dfetch('data/quiz-sections.json').then(function (r) { return r.json(); }).then(function (sq) {
        if (sq && sq.questions && sq.questions.length) {
          state.quizGroups = sq.groups || [];
          d.types.push({ id: 'sec', name: 'أسئلة من الأقسام', prompt: 'اختر الإجابة الصحيحة' });
          state.quizTypes['sec'] = { id: 'sec', name: 'أسئلة من الأقسام', prompt: 'اختر الإجابة الصحيحة' };
          sq.questions.forEach(function (q) { d.questions.push(q); });
          d.count = d.questions.length;
          if (state.view === 'quiz' && !state.quizRun) renderQuizHome();
        }
      }).catch(function () { });
      dfetch('data/quiz-meaning.json').then(function (r) { return r.json(); }).then(function (mq) {
        if (mq && mq.types && mq.questions) {
          mq.types.forEach(function (t) { d.types.push(t); state.quizTypes[t.id] = t; });
          mq.questions.forEach(function (q) { d.questions.push(q); });
          d.count = d.questions.length;
          if (state.view === 'quiz' && !state.quizRun) renderQuizHome();
        }
      }).catch(function () { });
      renderQuizHome();
    }).catch(function () { $('#quiz-body').innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>'; });
  }

  function qzStem(s) {
    return esc(s).replace(/\u2003\u2003/g, '<span class="qz-gap" role="button" tabindex="0" aria-label="أظهر الإجابة"></span>');
  }

  /* فراغ مرقّم لكل كلمة محجوبة، كل واحد بكشفه لوحده */
  function qzStemBlank(q) {
    var parts = String(q.q).split('\u2003\u2003');
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      out.push(esc(parts[i]));
      if (i < parts.length - 1) {
        out.push('<span class="qz-gap" data-i="' + i + '" role="button" tabindex="0" aria-label="أظهر الكلمة ' + ar(i + 1) + '"></span>');
      }
    }
    return out.join('');
  }

  function quizPool() {
    var f = state.quizFilter;
    return state.quiz.questions.filter(function (q) {
      if (f.type && q.t !== f.type) return false;
      /* قسم «المصحف» = أسئلة المصحف والتفسير والمعاني (كل اللي مش من الأقسام) */
      if (f.grp === 'mushaf') { if (q.t === 'sec') return false; }
      else if (f.type === 'sec' && f.grp && q.grp !== f.grp) return false;
      if (f.j && q.j !== f.j) return false;
      if (f.s && q.s !== f.s) return false;
      return true;
    });
  }

  function qzFind(id) {
    var list = state.quiz.questions;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function renderQuizHome() {
    var d = state.quiz, f = state.quizFilter, box = $('#quiz-body');
    var st = state.quizStats, mis = state.quizMistakes, pool = quizPool();
    var mushafN = d.questions.filter(function (q) { return q.t !== 'sec'; }).length;
    var secN = d.questions.filter(function (q) { return q.t === 'sec'; }).length;
    var html = '<div class="home-hero" style="padding:6px 0 6px"><div class="hero-orn">؟</div><h1>اختبار الحفظ</h1>' +
      '<p>' + ar(d.count) + ' سؤالًا: ' + ar(mushafN) + ' من نص المصحف و' + ar(secN) + ' من بيانات الأقسام</p></div>';
    html += '<div class="qz-stats"><div><b>' + ar(st.right) + '</b><span>إجابات صحيحة</span></div>' +
      '<div><b>' + ar(st.wrong) + '</b><span>إجابات خاطئة</span></div>' +
      '<div><b>' + ar(mis.length) + '</b><span>في قائمة الأخطاء</span></div>' +
      '<div><b>' + ar(pool.length) + '</b><span>في هذا الاختيار</span></div></div>';

    html += '<div class="qz-label">نوع السؤال</div><div class="chips" id="qz-types">' +
      '<button class="chip' + (f.type ? '' : ' active') + '" data-t="">الكل</button>';
    d.types.forEach(function (t) {
      var n = d.questions.filter(function (q) {
        if (q.t !== t.id) return false;
        if (t.id === 'sec' && f.grp && f.grp !== 'mushaf') return q.grp === f.grp;
        return true;
      }).length;
      html += '<button class="chip' + (f.type === t.id ? ' active' : '') + '" data-t="' + t.id + '">' +
        esc(t.name) + ' · ' + ar(n) + '</button>';
    });
    html += '</div>';

    if (state.quizGroups && state.quizGroups.length) {
      var tot = state.quiz.questions.filter(function (q) { return q.t === 'sec'; }).length;
      html += '<div class="qz-label">القسم</div><div class="chips" id="qz-groups">' +
        '<button class="chip' + (!f.grp ? ' active' : '') + '" data-g="">كل الأقسام · ' + ar(d.count) + '</button>' +
        '<button class="chip' + (f.grp === 'mushaf' ? ' active' : '') + '" data-g="mushaf">المصحف · ' + ar(mushafN) + '</button>';
      state.quizGroups.forEach(function (g) {
        html += '<button class="chip' + (f.grp === g.id ? ' active' : '') + '" data-g="' + g.id + '">' +
          esc(g.name) + ' · ' + ar(g.count) + '</button>';
      });
      html += '</div>';
    }
    html += '<div class="qz-label">الجزء والسورة</div><div class="qz-sel"><select id="qz-juz"><option value="0">كل الأجزاء</option>';
    for (var j = 1; j <= 30; j++) html += '<option value="' + j + '"' + (f.j === j ? ' selected' : '') + '>الجزء ' + ar(j) + '</option>';
    html += '</select><select id="qz-surah"><option value="0">كل السور</option>';
    (state.index ? state.index.surahs : []).forEach(function (s) {
      html += '<option value="' + s.n + '"' + (f.s === s.n ? ' selected' : '') + '>' + esc(s.name) + '</option>';
    });
    html += '</select></div>';

    html += '<div class="qz-label">عدد الأسئلة في الجولة</div><div class="chips" id="qz-len">' +
      [10, 20, 50].map(function (n) {
        return '<button class="chip' + (f.n === n ? ' active' : '') + '" data-n="' + n + '">' + ar(n) + ' سؤال</button>';
      }).join('') + '</div>';
    html += '<button class="btn-line qz-start" id="qz-start"' + (pool.length ? '' : ' disabled') + '>ابدأ الاختبار' +
      (pool.length ? ' · ' + ar(Math.min(pool.length, f.n || 20)) + ' سؤال' : '') + '</button>';
    if (!pool.length) {
      html += '<div class="qz-empty">مفيش أسئلة بالاختيار ده. غيّر نوع السؤال أو القسم — أو اختار «الكل».</div>';
    }
    html += '<button class="btn-line qz-reset" id="qz-reset">تصفير الإحصاءات وقائمة الأخطاء</button>';
    if (mis.length) html += '<button class="btn-line qz-again" id="qz-mistakes">أعد الأسئلة الخاطئة · ' + ar(mis.length) + '</button>';
    html += '<div class="dua-src">' + esc(d.source) + '</div>';
    box.innerHTML = html;

    $$('#qz-types .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        state.quizFilter.type = b.dataset.t;
        /* أنواع المصحف تفضل جوه قسم «المصحف»؛ ولو القسم قسم بيانات نرجّعه لكل الأقسام */
        if (b.dataset.t === 'sec') { if (state.quizFilter.grp === 'mushaf') state.quizFilter.grp = ''; }
        else if (state.quizFilter.grp && state.quizFilter.grp !== 'mushaf') state.quizFilter.grp = 'mushaf';
        renderQuizHome();
      });
    });
    $$('#qz-len .chip').forEach(function (b) {
      b.addEventListener('click', function () { state.quizFilter.n = +b.dataset.n; renderQuizHome(); });
    });
    $$('#qz-groups .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        state.quizFilter.grp = b.dataset.g;
        if (b.dataset.g === 'mushaf') {
          if (state.quizFilter.type === 'sec') state.quizFilter.type = '';
        } else if (b.dataset.g) {
          state.quizFilter.type = 'sec';
        }
        renderQuizHome();
      });
    });
    $('#qz-juz').addEventListener('change', function (e) { state.quizFilter.j = +e.target.value; renderQuizHome(); });
    $('#qz-surah').addEventListener('change', function (e) { state.quizFilter.s = +e.target.value; renderQuizHome(); });
    $('#qz-start').addEventListener('click', function () { startQuiz(); });
    var mb = $('#qz-mistakes');
    if (mb) mb.addEventListener('click', function () { startQuiz(state.quizMistakes.slice()); });
    var rb = $('#qz-reset');
    if (rb) rb.addEventListener('click', function () {
      state.quizStats = { right: 0, wrong: 0 };
      state.quizMistakes = [];
      write('quizStats', state.quizStats);
      write('quizMistakes', state.quizMistakes);
      renderQuizHome();
    });
  }

  /* v351: لو الاختيار «كل الأقسام» نوزّع الأسئلة على الأقسام بالتبادل بدل ما تيجي من قسم واحد */
  function balancedSectionPool(cap) {
    var f = state.quizFilter;
    var all = quizPool().filter(function (q) { return q.t === 'sec'; });
    var by = {}, order = [];
    all.forEach(function (q) { var g = q.grp || 'other'; if (!by[g]) { by[g] = []; order.push(g); } by[g].push(q); });
    order.forEach(function (g) { shuffle(by[g]); });
    var out = [], i = 0;
    while (out.length < cap) {
      var added = 0;
      for (var k = 0; k < order.length; k++) {
        var arr = by[order[k]];
        if (arr[i]) { out.push(arr[i]); added++; if (out.length >= cap) break; }
      }
      if (!added) break;
      i++;
    }
    return out;
  }

  function startQuiz(ids) {
    var pool, balanced = false, cap = state.quizFilter.n || 20;
    if (ids) pool = ids.map(qzFind).filter(Boolean);
    else if ((!state.quizFilter.grp || state.quizFilter.grp === 'all') && state.quizFilter.type === 'sec') { pool = balancedSectionPool(cap); balanced = true; }
    else pool = quizPool().slice();
    if (!pool.length) {
      var eb = document.querySelector('.qz-empty');
      if (!eb) renderQuizHome();
      return;
    }
    /* الأسئلة الموزّعة على الأقسام بتفضل بترتيبها بالتبادل، عشان ما تيجيش كلها من قسم واحد ورا بعض */
    if (!balanced) { shuffle(pool); pool = pool.slice(0, cap); }
    state.quizRun = { items: pool, i: 0, right: 0, wrong: 0, answered: false, picked: -1 };
    try { history.pushState({ v: 'quiz', run: 1 }, ''); } catch (e) { }
    renderQuestion();
  }

  function fitQuizRun() {
    var r = document.querySelector('#view-quiz .qz-run');
    if (!r) return;
    var tb = $('#tabbar');
    if (!tb) return;
    var top = r.getBoundingClientRect().top;
    var h = Math.round(tb.getBoundingClientRect().top - top - 6);
    if (h > 200) r.style.height = h + 'px';
  }

  function renderQuestion() {
    var run = state.quizRun, q = run.items[run.i], box = $('#quiz-body');
    var t = state.quizTypes[q.t] || { name: '' };
    var blank = (q.t === 'blank');
    var gaps = blank ? ((q.o && q.o.length) || 1) : 0;
    var mushafOpt = (q.t === 'complete' || q.t === 'next' || q.t === 'first' || q.t === 'similar');
    run.revealed = [];
    for (var gi = 0; gi < gaps; gi++) run.revealed.push(false);
    run.answered = false;
    run.picked = -1;

    var pct = Math.round((run.i / run.items.length) * 100);
    var html = '<div class="qz-run">' +
      '<div class="qz-head">' +
        '<div class="qz-head-row"><button class="qz-back" id="qz-back" aria-label="رجوع">‹ رجوع</button><span class="qz-chip">' + esc(t.name) + '</span>' +
          '<span class="qz-count">سؤال <b>' + ar(run.i + 1) + '</b> من ' + ar(run.items.length) + '</span></div>' +
        '<div class="qz-bar"><i id="qz-bar-fill" style="width:' + pct + '%"></i></div>' +
        '<div class="qz-scoreline">' +
          '<span class="qz-pill ok"><b id="qz-p-right">' + ar(run.right) + '</b> صح</span>' +
          '<span class="qz-pill no"><b id="qz-p-wrong">' + ar(run.wrong) + '</b> غلط</span>' +
          (gaps > 1 ? '<span class="qz-gapcount" id="qz-gapcount">0 من ' + ar(gaps) + ' مكشوف</span>' : '') +
        '</div>' +
      '</div>' +
      '<div class="qz-frame">' +
        '<div class="qz-orn"><span></span><b>۞</b><span></span></div>' +
        '<div class="qz-ayah-wrap">' +
          (t.prompt ? '<div class="qz-hint">' + esc(t.prompt) + '</div>' : '') +
          '<div class="qz-ayah" id="qz-stem">' + (blank ? qzStemBlank(q) : qzStem(q.q)) + '</div>' +
          (blank ? '<div class="qz-ref-chip">سورة ' + esc(state.index.surahs[q.s - 1].name) +
            ' — آية ' + ar(q.a) + ' — الجزء ' + ar(q.j) + '</div>' : '') +
          (q.t === 'meaning' && state.index ? '<button class="qz-ref-chip qz-goto" id="qz-goto" data-s="' + q.s +
            '" data-a="' + q.a + '">سورة ' + esc(state.index.surahs[q.s - 1].name) +
            ' — آية ' + ar(q.a) + ' ‹ اعرضها في المصحف</button>' : '') +
        '</div>' +
        '<div id="qz-opts"' + (q.t === 'meaning' ? ' class="qz-opts-meaning"' : '') + '></div>' +
        (blank ? '<div class="qz-tip">اضغط على الفراغ لإظهار الكلمة</div>' : '') +
      '</div>' +
      '<div class="qz-actions" id="qz-after"></div>' +
    '</div>';
    box.innerHTML = html;
    /* v357: أسئلة الأقسام نص عادي مش آية — تبدأ من أعلى الكارت وبخط أوضح */
    if (q.t === 'sec') {
      var wrapEl = document.querySelector('#view-quiz .qz-ayah-wrap');
      if (wrapEl) wrapEl.classList.add('qz-sec');
    }
    /* v258: نص طويل → خط أصغر عشان السؤال كله يبان في الشاشة */
    var stemEl = $('#qz-stem');
    if (stemEl) {
      var L = (stemEl.textContent || '').replace(/\s+/g, ' ').trim().length;
      if (q.t === 'sec') stemEl.classList.add('prose');
      if (L > 150) stemEl.classList.add('qz-xlong');
      else if (L > 85) stemEl.classList.add('qz-long');
    }
    /* v258: نضبط ارتفاع صفحة السؤال على المساحة الحقيقية بين الشريط العلوي والشريط السفلي */
    setTimeout(fitQuizRun, 0);
    var goBtn = $('#qz-goto');
    if (goBtn) goBtn.addEventListener('click', function () {
      /* v256: نعرض الآية في المصحف — الرجوع بيرجع لنفس السؤال بنفس حالته */
      try { openSurah(+goBtn.dataset.s, +goBtn.dataset.a); } catch (e) { }
    });
    var qbBtn = $('#qz-back');
    if (qbBtn) qbBtn.addEventListener('click', function () {
      /* v254: الرجوع من السؤال يرجع لصفحة الأسئلة، مش لبره التطبيق */
      if (state.quizRun) { history.back(); return; }
      history.back();
    });

    if (blank) {
      $('#qz-after').innerHTML = '<button class="qz-reveal" id="qz-reveal">' +
        (gaps > 1 ? 'أظهر الإجابات' : 'أظهر الإجابة') + '</button>';
      $('#qz-reveal').addEventListener('click', revealAll);
      $$('#qz-stem .qz-gap').forEach(function (g) {
        g.addEventListener('click', function () { revealGap(+g.dataset.i); });
        g.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); revealGap(+g.dataset.i); }
        });
      });
    } else {
      var opts = '';
      q.o.forEach(function (o, i) {
        opts += '<button class="qz-opt' + (mushafOpt ? ' mushaf' : '') + '" data-i="' + i + '">' + qzStem(o) + '</button>';
      });
      $('#qz-opts').innerHTML = opts;
      $$('#qz-opts .qz-opt').forEach(function (b) {
        b.addEventListener('click', function () { answerQuiz(+b.dataset.i); });
      });
    }
    window.scrollTo(0, 0);
  }

  /* يكشف فراغًا واحدًا فقط، فيبقى باقي الآية غائبًا حتى يطلبه */
  function revealGap(i) {
    var run = state.quizRun;
    if (!run || run.answered || run.revealed[i]) return;
    var q = run.items[run.i];
    var gap = $('#qz-stem .qz-gap[data-i="' + i + '"]');
    if (!gap) return;
    var span = document.createElement('span');
    span.className = 'qz-ans';
    span.textContent = q.o[i];
    gap.parentNode.replaceChild(span, gap);
    run.revealed[i] = true;
    var done = 0;
    for (var k = 0; k < run.revealed.length; k++) if (run.revealed[k]) done++;
    var gc = $('#qz-gapcount');
    if (gc) gc.textContent = ar(done) + ' من ' + ar(run.revealed.length) + ' مكشوف';
    if (done === run.revealed.length) showBlankRef();
  }

  function revealAll() {
    var run = state.quizRun;
    if (!run) return;
    for (var i = 0; i < run.revealed.length; i++) revealGap(i);
  }

  function showBlankRef() {
    var run = state.quizRun, q = run.items[run.i];
    var sur = state.index.surahs[q.s - 1];
    var tip = document.querySelector('.qz-tip');
    if (tip) tip.style.display = 'none';
    $('#qz-after').innerHTML = '<div class="qz-grade"><button class="qz-grade-btn ok" id="qz-right">جبتها</button>' +
      '<button class="qz-grade-btn no" id="qz-wrong">غلطتها</button></div>';
    $('#qz-right').addEventListener('click', function () { gradeBlank(true); });
    $('#qz-wrong').addEventListener('click', function () { gradeBlank(false); });
  }

  function qzSyncHead(run) {
    var pr = $('#qz-p-right'), pw = $('#qz-p-wrong');
    if (pr) pr.textContent = ar(run.right);
    if (pw) pw.textContent = ar(run.wrong);
    var fill = $('#qz-bar-fill');
    if (fill) fill.style.width = Math.round(((run.i + 1) / run.items.length) * 100) + '%';
  }

  function gradeBlank(ok) {
    var run = state.quizRun;
    if (!run || run.answered) return;
    var q = run.items[run.i];
    run.answered = true;
    if (ok) {
      run.right++;
      state.quizStats.right++;
      var mi = state.quizMistakes.indexOf(q.id);
      if (mi >= 0) state.quizMistakes.splice(mi, 1);
    } else {
      run.wrong++;
      state.quizStats.wrong++;
      if (state.quizMistakes.indexOf(q.id) < 0) state.quizMistakes.push(q.id);
    }
    write('quizStats', state.quizStats);
    write('quizMistakes', state.quizMistakes);
    qzSyncHead(run);
    $('#qz-after').innerHTML = '<button class="qz-next" id="qz-next">' +
      (run.i + 1 < run.items.length ? 'السؤال التالي' : 'النتيجة') + '</button>' +
      (q.a ? '<button class="qz-open" id="qz-open">افتح الآية في المصحف</button>' : '');
    run.answeredAt = Date.now();
    $('#qz-next').addEventListener('click', function () {
      if (Date.now() - (run.answeredAt || 0) < 650) return;
      if (run.i + 1 < run.items.length) { run.i++; renderQuestion(); } else { renderQuizEnd(); }
    });
    var ob = $('#qz-open');
    if (ob) ob.addEventListener('click', function () { openSurah(q.s, q.a); });
  }

  function answerQuiz(pick) {
    var run = state.quizRun;
    if (!run || run.answered) return;
    run.answered = true;
    var q = run.items[run.i], ok = (pick === q.c);
    run.picked = pick;
    run.answeredAt = Date.now();
    if (ok) {
      run.right++;
      state.quizStats.right++;
      var mi = state.quizMistakes.indexOf(q.id);
      if (mi >= 0) state.quizMistakes.splice(mi, 1);
    } else {
      run.wrong++;
      state.quizStats.wrong++;
      if (state.quizMistakes.indexOf(q.id) < 0) state.quizMistakes.push(q.id);
    }
    write('quizStats', state.quizStats);
    write('quizMistakes', state.quizMistakes);
    /* v230: كل الإجابات الغلط تتلوّن أحمر بعد الإجابة، والصح أخضر — ومن غير شطب */
    $$('#qz-opts .qz-opt').forEach(function (b) {
      var i = +b.dataset.i;
      b.disabled = true;
      if (i === q.c) b.classList.add('ok');
      else {
        b.classList.add('no');
        if (i === pick) b.classList.add('picked');
      }
    });
    var sur = (q.s && state.index && state.index.surahs) ? state.index.surahs[q.s - 1] : null;
    var ref = '';
    if (q.s && sur) {
      ref = (q.t === 'order' || q.t === 'count') ? ('الجزء ' + ar(q.j)) :
        ('سورة ' + esc(sur.name) + ' — آية ' + ar(q.a) + ' — الجزء ' + ar(q.j));
    } else if (q.grp) {
      var gname = '';
      (state.quizGroups || []).forEach(function (g) { if (g.id === q.grp) gname = g.name; });
      ref = gname ? ('قسم ' + esc(gname)) : '';
    }
    var after = '<div class="qz-ref">' + (ok ? 'إجابة صحيحة · ' : 'الإجابة الصحيحة بالأخضر · ') + ref + '</div>';
    if (q.t !== 'order' && q.t !== 'count' && q.a) {
      after += '<button class="btn-line qz-open" id="qz-open">افتح الآية في المصحف</button>';
    }
    after += '<button class="btn-line qz-next" id="qz-next">' + (run.i + 1 < run.items.length ? 'السؤال التالي' : 'النتيجة') + '</button>';
    qzSyncHead(run);
    $('#qz-after').innerHTML = after;
    var ob = $('#qz-open');
    if (ob) ob.addEventListener('click', function () { openSurah(q.s, q.a); });
    $('#qz-next').addEventListener('click', function () {
      /* v261: منع الانتقال بحركة تانية سريعة بعد الإجابة — لازم ضغطة «التالي» مقصودة */
      if (Date.now() - (run.answeredAt || 0) < 650) return;
      if (run.i + 1 < run.items.length) { run.i++; renderQuestion(); } else { renderQuizEnd(); }
    });
  }

  function renderQuizEnd() {
    var run = state.quizRun, box = $('#quiz-body');
    var total = run.items.length, pct = total ? Math.round((run.right / total) * 100) : 0;
    var mis = state.quizMistakes.map(qzFind).filter(Boolean);
    var html = '<div class="qz-run qz-end">' +
      '<div class="qz-ring" style="--p:' + pct + '"><div class="qz-ring-in"><b>' + ar(run.right) + '</b>' +
        '<span>من ' + ar(total) + '</span></div></div>' +
      '<div class="qz-end-title">خلصت الجولة</div>' +
      '<div class="qz-end-sub">' + ar(pct) + '% إجابة صحيحة</div>' +
      '<div class="qz-end-stats">' +
        '<div class="qz-stat ok"><b>' + ar(run.right) + '</b><span>صح</span></div>' +
        '<div class="qz-stat no"><b>' + ar(run.wrong) + '</b><span>غلط</span></div>' +
        '<div class="qz-stat"><b>' + ar(mis.length) + '</b><span>قائمة الأخطاء</span></div>' +
      '</div>';
    if (mis.length) {
      html += '<div class="qz-mis-wrap"><div class="qz-mis-title">اللي غلطت فيه</div><div class="qz-mis-list">';
      mis.slice(0, 6).forEach(function (q) {
        var sur = (q.s && state.index && state.index.surahs) ? state.index.surahs[q.s - 1] : null;
        var ref = (q.a && sur) ? ('سورة ' + esc(sur.name) + ' — آية ' + ar(q.a))
          : (q.grp ? esc(((state.quizGroups || []).filter(function (g) { return g.id === q.grp; })[0] || {}).name || 'قسم')
            : ('الجزء ' + ar(q.j)));
        html += '<div class="qz-mis"><span>' + ref + '</span><em>' + (q.grp ? 'من الأقسام' : 'الجزء ' + ar(q.j)) + '</em></div>';
      });
      if (mis.length > 6) html += '<div class="qz-mis-more">و' + ar(mis.length - 6) + ' كمان في القائمة</div>';
      html += '</div></div>';
    }
    html += '<div class="qz-end-actions">';
    if (mis.length) html += '<button class="qz-primary" id="qz-mistakes2">أعد الأسئلة الخاطئة · ' + ar(mis.length) + '</button>';
    html += '<button class="qz-ghost" id="qz-again-run">جولة جديدة</button>' +
      '<button class="qz-quiet" id="qz-home">رجوع للاختبار</button></div>' +
      '</div>';
    box.innerHTML = html;
    $('#qz-again-run').addEventListener('click', function () { startQuiz(); });
    var m2 = $('#qz-mistakes2');
    if (m2) m2.addEventListener('click', function () { startQuiz(state.quizMistakes.slice()); });
    $('#qz-home').addEventListener('click', function () { renderQuizHome(); });
    window.scrollTo(0, 0);
  }

  /* ---------- فهرس المصحف ---------- */
  /* تبويب المصحف: يرجّعه للصفحة اللي كان عليها، مش للفهرس */
  function resumePos() {
    /* لو فيه ختمة شغالة، موضعها هو آخر مكان وقف فيه — مش state.last القديم */
    var k = state.activeKhatma ? khatmaById(state.activeKhatma) : null;
    if (k && k.pos && k.pos.s) return { s: k.pos.s, a: k.pos.a || 1 };
    return state.last;
  }

  /* v250: نحفظ الموضع فورًا قبل ما التطبيق يتخفي أو يتقفل — من غير ما نعتمد على أحداث التمرير */
  function saveNow() {
    if (!state.index) return;
    /* v430: في وضع صفحات المصحف كنا بنرجع فورًا فمفيش أي حفظ عند الإخفاء/الخروج من الريكوتس */
    if (document.body.classList.contains('pgmode')) {
      pgSavePos(state.page || read('lastImgPage', 1) || 1);
      state.saveCount = (state.saveCount || 0) + 1;
      state.lastSaveSrc = 'حفظ عند الخروج/الإخفاء (صفحات)';
      state.lastSaveAt = new Date().toLocaleTimeString('ar-EG');
      return;
    }
    var vr = document.getElementById('view-read');
    if (!vr || vr.hidden) return;
    var ayahs = $$('#mushaf .ayah');
    if (!ayahs.length) return;
    var tb = document.querySelector('header#topbar') || document.querySelector('header');
    var top = (tb ? tb.getBoundingClientRect().bottom : 0) + 4;
    var cur = null;
    for (var i = 0; i < ayahs.length; i++) {
      if (ayahs[i].getBoundingClientRect().bottom > top) { cur = ayahs[i]; break; }
    }
    if (!cur) return;
    var a = +cur.dataset.a, sn = +cur.dataset.s;
    if (!a || !sn) return;
    savePos(sn, a, cur.dataset.p ? +cur.dataset.p : null);
    if (state.last) {
      state.last.off = Math.round(cur.getBoundingClientRect().top - 64);
      write('last', state.last);
    }
    state.saveCount = (state.saveCount || 0) + 1;
    state.lastSaveSrc = 'حفظ عند الخروج/الإخفاء';
    state.lastSaveAt = new Date().toLocaleTimeString('ar-EG');
  }

  /* v243: استرجاع موحّد — بيستخدمه تاب المصحف وزرار الرجوع وفتح التطبيق */
  function restoreTo(pos, src) {
    if (!pos || !pos.s) return;
    state.lastRestore = (src || '?') + ' · ' + new Date().toLocaleString('ar-EG');
    state.restoring = true;
    /* لازم نفتح شاشة القراءة الأول — كانت بتفضل على الرئيسية لو السورة متحمّلة قبل كده */
    state.skipScrollReset = true;
    setView('read');
    if (!state.surah || state.surah.n !== pos.s) openSurah(pos.s, pos.a || 1);
    else scrollToAyah(pos.a || 1, false);
    /* v369: تصحيح واحد قبل الرسم + تصحيح واحد لو الخط خلص متأخر — بدل ٩ تصحيحات على ٧ ثواني */
    requestAnimationFrame(function () { applyRestoreOffset(pos); });
    /* v430: تصحيحات متتابعة — قبل كده كان تصحيح واحد + واحد مع fonts.ready، وأي تخطيط بعدهم
       كان بيخلّي الموضع يرجع آية أو اتنين قبل اللي المستخدم وقف عليه */
    [260, 700, 1400, 2400].forEach(function (ms) {
      setTimeout(function () { if (!state.userScrolled) applyRestoreOffset(pos); }, ms);
    });
    /* v248: فترة سماح 12 ثانية بعد الاسترجاع (بتنتهي فورًا لو المستخدم لمس أو مرّر بنفسه) */
    state.userScrolled = false;
    state.restoreGraceUntil = Date.now() + 12000;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { if (!state.userScrolled) applyRestoreOffset(pos); });
    }
    /* الاسترجاع بينتهي بسرعة: مفيش سلسلة تصحيحات تستنى */
    setTimeout(function () { endRestoring(); }, 1200);
  }
  function applyRestoreOffset(pos) {
    /* v430: التصحيح بيفضل شغال لحد ما التخطيط يستقر (الخطوط بتتأخر) — بيتوقف بس لو المستخدم لمس/مرّر */
    if (state.userScrolled) return;
    var el = document.getElementById('a' + (pos.a || 1));
    if (!el) return;
    var want = (typeof pos.off === 'number') ? pos.off : 0;
    var y = Math.round(el.getBoundingClientRect().top + window.scrollY - headBottom() - want);
    if (Math.abs(window.scrollY - y) > 3) window.scrollTo(0, Math.max(0, y));
  }
  function endRestoring() { state.restoring = false; }

  function openMushafTab() {
    var pos = resumePos();
    state.restoreUntil = Date.now() + 1500;
    if (state.settings.viewer === 'image') { openPageViewer(read('lastImgPage', 1) || 1); return; }
    if (!pos || !pos.s) { openIndex(); return; }
    if (state.settings.mode === 'scroll') { restoreTo(pos, 'tab المصحف'); return; }
    var lp = read('lastPage', null);
    if (lp) { openPage(+lp); return; }
    openPageAt(pos.s, pos.a || 1);
  }

  function openIndex() {
    setView('index');
    if (!state.index) loadIndex();
    window.scrollTo(0, 0);
  }

  /* ---------- بحث شامل ---------- */
  var unState = { q: '', kind: 'all' };

  function openSearch() {
    setView('search');
    var inp = $('#un-search');
    if (inp) { inp.value = unState.q || ''; }
    renderUnified();
  }

  function unLoad() {
    var jobs = [];
    if (!state.hadith) jobs.push(Promise.all([dfetch('data/hadith.json').then(function (r) { return r.json(); }),
      dfetch('data/hadith-extra.json?v=179').then(function (r) { return r.json(); }).catch(function () { return { items: [] }; })
    ]).then(function (rs) { rs[0].items = rs[0].items.concat(rs[1].items || []); state.hadith = rs[0]; }));
    if (!state.duas) jobs.push(dfetch('data/duas.json').then(function (r) { return r.json(); }).then(function (d) { state.duas = d; }));
    if (!state.azkar) jobs.push(dfetch('data/azkar.json').then(function (r) { return r.json(); }).then(function (d) { state.azkar = d; }));
    if (!state.anbiya) jobs.push(dfetch('data/anbiya.json?v=366').then(function (r) { return r.json(); }).then(function (d) { state.anbiya = d; }));
    if (!state.qurra) jobs.push(dfetch('data/qurra.json?v=331').then(function (r) { return r.json(); }).then(function (d) { state.qurra = d; }));
    if (!state.futuhat) jobs.push(dfetch('data/futuhat.json?v=317').then(function (r) { return r.json(); }).then(function (d) { state.futuhat = d; }));
    if (!state.sahaba) jobs.push(dfetch('data/sahaba.json?v=304').then(function (r) { return r.json(); }).then(function (d) { state.sahaba = d; }));
    if (!state.ghazawat) jobs.push(dfetch('data/ghazawat.json?v=179').then(function (r) { return r.json(); }).then(function (d) { state.ghazawat = d; }));
    jobs.push(loadAyahIndex());
    return Promise.all(jobs);
  }

  function renderUnified() {
    var box = $('#un-results');
    var q = normAr(unState.q || '');
    if (q.length < 2) { box.innerHTML = '<div class="about">اكتب حرفين على الأقل — سورة أو آية أو حديث أو ذكر أو دعاء أو غزوة.</div>'; return; }
    box.innerHTML = '<div class="about">جارٍ البحث…</div>';
    unLoad().then(function () {
      var groups = [];
      var i, n;

      var sur = [];
      if (state.index) {
        state.index.surahs.forEach(function (s) {
          if (normAr(s.name).indexOf(q) >= 0 || String(s.n) === q) sur.push(s);
        });
      }
      if (sur.length) groups.push({ k: 'surah', name: 'سور', items: sur.slice(0, 6) });

      var ay = [];
      for (i = 0; i < state.ayahIndex.length && ay.length < 8; i++) {
        if (state.ayahIndex[i].n.indexOf(q) >= 0) ay.push(state.ayahIndex[i]);
      }
      if (ay.length) groups.push({ k: 'ayah', name: 'آيات', items: ay });

      var hd = [];
      (state.hadith ? state.hadith.items : []).forEach(function (it) {
        if (hd.length < 6 && normAr(it.text).indexOf(q) >= 0) hd.push(it);
      });
      if (hd.length) groups.push({ k: 'hadith', name: 'أحاديث', items: hd });

      var az = [];
      (state.azkar ? state.azkar.categories : []).forEach(function (c, ci) {
        c.items.forEach(function (it) {
          if (az.length < 8 && normAr(it.text || '').indexOf(q) >= 0) az.push({ ci: ci, cat: c.name, text: it.text });
        });
      });
      if (az.length) groups.push({ k: 'azkar', name: 'أذكار', items: az });

      var du = [];
      (state.duas ? state.duas.items : []).forEach(function (it) {
        if (du.length < 6 && normAr(it.text).indexOf(q) >= 0) du.push(it);
      });
      if (du.length) groups.push({ k: 'duas', name: 'أدعية', items: du });

      var gh = [];
      (state.ghazawat ? state.ghazawat.items : []).forEach(function (it) {
        var blob = normAr([it.name, it.hijri, it.greg, it.place, it.reason, it.numbers, it.outcome].join(' '));
        if (blob.indexOf(q) >= 0) gh.push(it);
      });
      if (gh.length) groups.push({ k: 'ghazawat', name: 'غزوات', items: gh.slice(0, 4) });

      var sb = [];
      (state.sahaba ? state.sahaba.items : []).forEach(function (it) {
        var blob = normAr([it.name, it.kunya, it.nasab, it.cat, it.roles, it.islam].join(' '));
        if (blob.indexOf(q) >= 0) sb.push(it);
      });
      if (sb.length) groups.push({ k: 'sahaba', name: 'الصحابة والتابعون', items: sb.slice(0, 6) });

      var ft = [];
      (state.futuhat ? state.futuhat.items : []).forEach(function (it) {
        var blob = normAr([it.name, it.short, it.hijri, it.place, it.caliph, it.leader, it.reason, it.outcome].join(' '));
        if (blob.indexOf(q) >= 0) ft.push(it);
      });
      if (ft.length) groups.push({ k: 'futuhat', name: 'فتوحات', items: ft.slice(0, 4) });

      var qr = [];
      (state.qurra ? state.qurra.items : []).forEach(function (it) {
        var blob = normAr([it.name, it.nasab, it.tabaqa, it.shuyukh, it.turuq].join(' '));
        if (blob.indexOf(q) >= 0) qr.push(it);
      });
      if (qr.length) groups.push({ k: 'qurra', name: 'قرّاء ورواة', items: qr.slice(0, 4) });

      var nb = [];
      (state.anbiya ? state.anbiya.items : []).forEach(function (it) {
        var blob = normAr([it.name, it.qawm, it.makan, it.mojiza].join(' '));
        if (blob.indexOf(q) >= 0) nb.push(it);
      });
      if (nb.length) groups.push({ k: 'anbiya', name: 'أنبياء', items: nb.slice(0, 4) });

      if (unState.kind !== 'all') groups = groups.filter(function (g) { return g.k === unState.kind; });
      if (!groups.length) { box.innerHTML = '<div class="about">مفيش نتيجة لـ«' + esc(unState.q) + '».</div>'; return; }

      var html = '';
      groups.forEach(function (g) {
        html += '<div class="un-group"><div class="un-h">' + g.name + ' <span>' + ar(g.items.length) + '</span></div>';
        g.items.forEach(function (it, idx) {
          if (g.k === 'surah') {
            html += '<button class="row un-row" data-k="surah" data-s="' + it.n + '">' +
              '<span class="num">' + ar(it.n) + '</span><span class="name">' + esc(it.name) + '</span>' +
              '<span class="meta">' + ar(it.ayahs) + ' آية · ص ' + ar(it.page) + '</span></button>';
          } else if (g.k === 'ayah') {
            html += '<button class="row un-row" data-k="ayah" data-s="' + it.s + '" data-a="' + it.a + '">' +
              '<span class="num">' + ar(it.s) + ':' + ar(it.a) + '</span>' +
              '<span class="name" style="font-weight:400">' + snippet(it.t, q) + '</span></button>';
          } else if (g.k === 'hadith') {
            html += '<button class="row un-row" data-k="hadith" data-i="' + idx + '">' +
              '<span class="name" style="font-weight:400">' + esc(it.text.slice(0, 110)) + '…</span>' +
              '<span class="meta">' + esc(it.book) + ' · ' + ar(it.number) + '</span></button>';
          } else if (g.k === 'azkar') {
            html += '<button class="row un-row" data-k="azkar" data-i="' + it.ci + '">' +
              '<span class="name" style="font-weight:400">' + esc(it.text.slice(0, 100)) + '…</span>' +
              '<span class="meta">' + esc(it.cat) + '</span></button>';
          } else if (g.k === 'duas') {
            html += '<button class="row un-row" data-k="duas" data-s="' + it.s + '" data-a="' + it.a + '">' +
              '<span class="name" style="font-weight:400">' + esc(it.text.slice(0, 100)) + '…</span>' +
              '<span class="meta">' + esc(it.surah) + ' · آية ' + ar(it.a) + '</span></button>';
          } else if (g.k === 'futuhat') {
            html += '<button class="row un-row" data-k="futuhat" data-f="' + esc(it.id) + '">' +
              '<span class="name" style="font-weight:400">' + esc(it.name) + '</span>' +
              '<span class="meta">' + esc(it.hijri) + '</span></button>';
          } else if (g.k === 'anbiya') {
            html += '<button class="row un-row" data-k="anbiya" data-nb="' + esc(it.id) + '">' +
              '<span class="name">' + esc(it.name) + '</span>' +
              '<span class="meta">' + esc(it.makan).slice(0, 28) + '</span></button>';
          } else if (g.k === 'qurra') {
            html += '<button class="row un-row" data-k="qurra" data-q="' + esc(it.id) + '">' +
              '<span class="name">' + esc(it.name) + '</span>' +
              '<span class="meta">ت ' + ar(it.dy) + 'هـ</span></button>';
          } else if (g.k === 'sahaba') {
            html += '<button class="row un-row" data-k="sahaba" data-s="' + esc(it.id) + '">' +
              '<span class="name">' + esc(it.name) + '</span>' +
              '<span class="meta">' + esc(it.cat) + '</span></button>';
          } else {
            html += '<button class="row un-row" data-k="ghazawat" data-i="' + idx + '">' +
              '<span class="name" style="font-weight:400">' + esc(it.name) + '</span>' +
              '<span class="meta">' + esc(it.hijri) + '</span></button>';
          }
        });
        html += '</div>';
      });
      box.innerHTML = html;
      $$('#un-results .un-row').forEach(function (b) {
        b.addEventListener('click', function () {
          var k = b.dataset.k;
          if (k === 'surah') openSurah(+b.dataset.s, 1);
          else if (k === 'ayah' || k === 'duas') openSurah(+b.dataset.s, +b.dataset.a);
          else if (k === 'azkar') openAzkarCat(+b.dataset.i);
          else if (k === 'hadith') { closeSheet(); openHadith(); }
          else if (k === 'futuhat') { goFatih(b.dataset.f); }
          else if (k === 'anbiya') {
            var nx = (state.anbiya.items || []).filter(function (z) { return z.id === b.dataset.nb; })[0];
            if (nx) { setView('anbiya'); renderAnbiya(); openNabi(nx); }
          }
          else if (k === 'qurra') {
            var qx = (state.qurra.items || []).filter(function (z) { return z.id === b.dataset.q; })[0];
            if (qx) { setView('qurra'); renderQurra(); openQari(qx); }
          }
          else if (k === 'sahaba') { goSahabi(b.dataset.s); }
          else {
            var nbG = rememberSheet() || { view: state.view, html: null };
            closeSheet(true);
            state.navBack = nbG;
            try { history.pushState({ sec: 1 }, ''); } catch (e) { }
            setView('ghazawat');
            if (state.ghazawat) renderGhazawat();
            else dfetch('data/ghazawat.json?v=179').then(function (r) { return r.json(); }).then(function (d) { state.ghazawat = d; renderGhazawat(); });
          }
        });
      });
    }).catch(function () { box.innerHTML = '<div class="about">محتاج إنترنت أول مرة.</div>'; });
  }

  /* ---------- khatmas ---------- */
  function khatmaTotal(k) { return k.unit === 'page' ? 604 : 30; }
  function khatmaPerDay(k) { return Math.max(1, Math.ceil(khatmaTotal(k) / Math.max(1, +k.days || 30))); }
  function khatmaDay(k) {
    var st = new Date(k.start + 'T00:00:00');
    var t = new Date();
    var d = Math.floor((new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime() - st.getTime()) / 86400000) + 1;
    return Math.max(1, d);
  }
  function khatmaExpected(k) { return Math.min(khatmaTotal(k), khatmaDay(k) * khatmaPerDay(k)); }
  function khatmaSave() { write('khatmas', state.khatmas); write('activeKhatma', state.activeKhatma); }
  function khatmaById(id) {
    return state.khatmas.filter(function (k) { return k.id === id; })[0] || null;
  }
  function savePos(s, a, page) {
    var k = state.activeKhatma ? khatmaById(state.activeKhatma) : null;
    if (k) {
      k.pos = { s: s, a: a };
      if (page) k.page = page;
      khatmaSave();
      return;
    }
    state.last = { s: s, a: a, p: page || (state.page || null) };
    write('last', state.last);
  }
  function setMode2(m) {
    state.settings.mode = m;
    write('settings', state.settings);
    applyModeUI(m);
  }
  function khatmaOpen(k) {
    state.activeKhatma = k.id;
    khatmaSave();
    closeSheet();
    var total = khatmaTotal(k);
    var u = Math.min(Math.max(1, k.done + 1), total);
    if (k.unit === 'page') {
      setMode2('scroll');
      var pg = state.index.pages[u - 1];
      if (pg) openSurah(pg.s, pg.a); else openSurah(1, 1);
    } else {
      setMode2('scroll');
      var j = state.index.juz[u - 1];
      openSurah(j.s, j.a);
    }
  }
  function khatmaLeave() {
    state.activeKhatma = null;
    khatmaSave();
    closeSheet();
    var pos = state.last || { s: 1, a: 1 };
    if (state.settings.mode === 'scroll') openSurah(pos.s, pos.a);
    else openPageAt(pos.s, pos.a);
  }
  function openKhatmas() {
    var html = '<h3>ختماتي</h3>';
    if (!state.khatmas.length) {
      html += '<p class="about">مفيش ختمة لسه. اعمل واحدة وسمّيها، وحدد الأيام والورد بالجزء أو بالصفحات.</p>';
    }
    state.khatmas.forEach(function (k) {
      var per = khatmaPerDay(k), total = khatmaTotal(k), exp = khatmaExpected(k);
      var late = k.done < exp;
      var unit = k.unit === 'page' ? 'صفحة' : 'جزء';
      html += '<div class="khatma-card"><h3>' + esc(k.name) +
        (state.activeKhatma === k.id ? ' <span class="kbadge">الحالية</span>' : '') + '</h3>' +
        '<div class="grow"><b>الورد اليومي:</b> ' + ar(per) + ' ' + unit + ' في اليوم · ' + ar(k.days) + ' يوم</div>' +
        '<div class="grow"><b>خلصت:</b> ' + ar(k.done) + ' من ' + ar(total) + ' ' + unit +
        ' · <b>فاضل:</b> ' + ar(Math.max(0, total - k.done)) + '</div>' +
        '<div class="grow">' + (late ? '<span class="klate">متأخر عن الجدول</span>' : '<span class="kok">ماشي في الجدول</span>') +
        ' <span class="muted">اليوم ' + ar(khatmaDay(k)) + ' من ' + ar(k.days) + '</span></div>' +
        '<button class="btn-primary" data-open="' + k.id + '">افتح ورد اليوم</button>' +
        '<button class="btn-line" data-done="' + k.id + '">خلّصت ورد النهاردة (+' + ar(per) + ')</button>' +
        '<div class="krow">' +
        (state.activeKhatma === k.id ? '<button class="btn-line" data-leave="1">خروج من الختمة</button>' : '') +
        '<button class="btn-line" data-del="' + k.id + '">حذف</button></div></div>';
    });
    html += '<div class="setting-block"><h4>ختمة جديدة</h4>' +
      '<input id="k-name" type="text" class="k-input" placeholder="اسم الختمة" autocomplete="off">' +
      '<div class="krow"><input id="k-days" type="number" min="1" max="365" value="30" class="k-input" style="max-width:120px">' +
      '<div class="chips" id="k-unit"><button class="chip active" data-u="juz">بالجزء</button>' +
      '<button class="chip" data-u="page">بالصفحات</button></div></div>' +
      '<button class="btn-line" id="k-add">أضف الختمة</button>' +
      '<div class="hint">كل ختمة بموضعها وبتقدمها لوحدها، والموضع محفوظ منفصل عن مكان قراءتك العادي.</div></div>';
    openSheet(html);
    var unit = 'juz';
    $$('#k-unit .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        unit = b.dataset.u;
        $$('#k-unit .chip').forEach(function (x) { x.classList.toggle('active', x === b); });
      });
    });
    $$('#sheet-body [data-open]').forEach(function (b) {
      b.addEventListener('click', function () { khatmaOpen(khatmaById(b.dataset.open)); });
    });
    $$('#sheet-body [data-done]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = khatmaById(b.dataset.done);
        if (!k) return;
        k.done = Math.min(khatmaTotal(k), k.done + khatmaPerDay(k));
        khatmaSave();
        openKhatmas();
      });
    });
    $$('#sheet-body [data-leave]').forEach(function (b) {
      b.addEventListener('click', khatmaLeave);
    });
    $$('#sheet-body [data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.khatmas = state.khatmas.filter(function (k) { return k.id !== b.dataset.del; });
        if (state.activeKhatma === b.dataset.del) state.activeKhatma = null;
        khatmaSave();
        openKhatmas();
      });
    });
    $('#k-add').addEventListener('click', function () {
      var name = ($('#k-name').value || '').trim() || ('ختمة ' + ar(state.khatmas.length + 1));
      var days = Math.max(1, Math.min(365, parseInt($('#k-days').value, 10) || 30));
      var d = new Date();
      state.khatmas.push({
        id: 'k' + Date.now(),
        name: name,
        start: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2),
        days: days,
        unit: unit,
        done: 0,
        pos: null
      });
      khatmaSave();
      openKhatmas();
    });
  }

  /* ---------- adhkar reminder ---------- */
  var adhkarTimer = null;

  function adhkarMinutes(v) {
    var parts = String(v || '').split(':');
    var h = parseInt(parts[0], 10), m = parseInt(parts[1], 10);
    if (isNaN(h) || isNaN(m)) return null;
    return h * 60 + m;
  }

  function scheduleAdhkar() {
    if (adhkarTimer) { clearTimeout(adhkarTimer); adhkarTimer = null; }
    if (!state.settings.adhkarReminder) return;
    var now = new Date();
    var best = null;
    [['remMorning', 'أذكار الصباح'], ['remEvening', 'أذكار المساء']].forEach(function (p) {
      var mins = adhkarMinutes(state.settings[p[0]]);
      if (mins === null) return;
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Math.floor(mins / 60), mins % 60, 0, 0);
      if (d.getTime() <= now.getTime() + 1000) d.setDate(d.getDate() + 1);
      if (!best || d < best.at) best = { at: d, label: p[1], key: p[0] };
    });
    if (!best) return;
    adhkarTimer = setTimeout(function () {
      var day = todayKey();
      if (read('adhkarNotif.' + best.key, '') !== day) {
        write('adhkarNotif.' + best.key, day);
        notifyAdhkar(best.label);
      }
      scheduleAdhkar();
    }, Math.min(best.at.getTime() - now.getTime(), 2147483000));
  }

  function notifyAdhkar(title) {
    var body = 'حان وقت ' + title + ' من حصن المسلم.';
    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification(title, { body: body, icon: 'icons/icon-192.png', tag: 'adhkar' }); return; } catch (e) { }
    }
    var bar = document.createElement('div');
    bar.className = 'rem-toast';
    bar.innerHTML = '<b>' + esc(title) + '</b><span>' + esc(body) + '</span><button type="button">افتح الأذكار</button>';
    document.body.appendChild(bar);
    bar.querySelector('button').addEventListener('click', function () { if (bar.parentNode) bar.remove(); openAzkar(); });
    setTimeout(function () { if (bar.parentNode) bar.remove(); }, 25000);
  }

  function adhkarCatchUp() {
    if (!state.settings.adhkarReminder) return;
    var now = new Date(), day = todayKey();
    var nowM = now.getHours() * 60 + now.getMinutes();
    [['remMorning', 'أذكار الصباح'], ['remEvening', 'أذكار المساء']].forEach(function (p) {
      var mins = adhkarMinutes(state.settings[p[0]]);
      if (mins === null) return;
      var diff = nowM - mins;
      if (diff >= 0 && diff < 180 && read('adhkarNotif.' + p[0], '') !== day) {
        write('adhkarNotif.' + p[0], day);
        setTimeout(function () { notifyAdhkar(p[1]); }, 1500);
      }
    });
  }

  /* ---------- تحديث ذاتي: نضمن إن أحدث نسخة توصل للجهاز من غير تدخل يدوي ---------- */
  /* v444: BUILD هو رقم الكود اللي شغال فعلاً على الجهاز — ده اللي بيتعرض في الشريط،
     مش رقم version.json (اللي بيبان دايماً جديد حتى لو الكود قديم). */
  var BUILD = 467;
  var APP_V = BUILD;
  function checkVersion() {
    dfetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.v || d.v <= BUILD) { state.updateReady = 0; paintVersion(); return; }
      state.updateReady = d.v;
      paintVersion();
    }).catch(function () { });
  }
  /* v427: التحديث بيتنزّل في الخلفية (السيرفس وركر بيجيب ملفات النسخة الجديدة وبيحفظها)
     وبيتطبق لوحده في الفتحة الجاية — مفيش reload أثناء القراءة، والكاش القديم بيفضل شغال لو النت قطع. */
  function paintVersion() {
    var n = document.getElementById('app-ver-n');
    if (n) n.textContent = APP_V;
    var t = document.getElementById('app-ver-t');
    if (t) t.textContent = state.updateReady
      ? ('الكود ' + BUILD + ' · الموقع ' + state.updateReady)
      : ('الإصدار ' + BUILD);
    var chip = document.getElementById('app-ver');
    if (chip) chip.classList.toggle('has-upd', !!state.updateReady);
  }

  /* ---------- boot ---------- */
  function boot() {
    applySettings();
    try { paintVersion(); } catch (e) { }
    applySilah();
    wireViewCards();
    wire();
    setView('home');
    bindWaqfOpts();
    window.__mushafBooted = true;
    var _sk = document.getElementById('boot-skel'); if (_sk && _sk.parentNode) _sk.parentNode.removeChild(_sk);
    try { history.replaceState({ v: 'home' }, ''); } catch (e) { }
    renderBmkSub();
    renderGenRows();
    dfetch('data/waqf.json').then(function (r) { return r.json(); }).then(function (d) { state.waqf = d; }).catch(function () { });
    dfetch('data/faceyn.json').then(function (r) { return r.json(); }).then(function (d) { state.faceyn = d; FACEYN = null; }).catch(function () { });
    loadIndex().then(function () {
      if (!state.index) return;
      if (state.last) renderResume();
      var params0 = new URLSearchParams(location.search);
      var rp = resumePos();
      if (rp && rp.s && !params0.get('s') && !params0.get('home')) {
        if (state.settings.viewer === 'image') openPageViewer(read('lastImgPage', 1) || 1);
        else if (state.settings.mode === 'scroll') restoreTo(rp, 'فتح التطبيق');
        else openPageAt(rp.s, rp.a || 1);
      }
      var q = new URLSearchParams(location.search);
      if (q.get('mode') && ['scroll', 'hpage', 'vpage'].indexOf(q.get('mode')) >= 0) {
        state.settings.mode = q.get('mode');
        applyModeUI(state.settings.mode);
      }
      if (q.get('s')) openSurah(+q.get('s'), q.get('a') ? +q.get('a') : null);
    });
    /* نفتح التسجيل بعد ما الاستكمال يستقر */
    setTimeout(function () { bootQuiet = false; }, 3000);
    if ('serviceWorker' in navigator) {
      /* v405: تحديث ذاتي من غير أي تدخل من المستخدم:
         - بنسأل المتصفح عن sw.js جديد كل ٥ دقايق طول ما التطبيق مفتوح، وكل ما يرجع للمقدمة.
         - لو سيرفس وركر جديد خد السيطرة (clients.claim) بنعمل reload مرة واحدة عشان الصفحة
           تبقى على الكود الجديد — من غير ما حد يمسح كاش أو يعيد التثبيت.
         - أول تثبيت (مفيش controller قبل كده) مش بنعمل فيه reload. */
      /* v427: سيرفس وركر جديد خد السيطرة = مفيش reload. الصفحة اللي مفتوحة بتكمل زي ما هي
         (الكاشات الثابتة مش بتتمسح)، والكود الجديد بيشتغل في الفتحة الجاية. */
      /* v444: لو سيرفس وركر جديد خد السيطرة والكود اللي شغال مش هو، نعمل reload مرة واحدة
         (مرة واحدة بس لكل فتحة). لو المستخدم واقف في شاشة القراءة مش بنقاطعه — التحديث بيتطبق
         في الفتحة الجاية، والشريط بيقول كده. */
      var _swHadCtrl = !!navigator.serviceWorker.controller;
      var _swReloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!_swHadCtrl || _swReloaded) return;
        _swReloaded = true;
        try {
          if (document.body.dataset.view === 'read') { checkVersion(); return; }
          location.reload();
        } catch (e) { }
      });
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        try { reg.update(); } catch (e) { }
        setInterval(function () {
          if (document.hidden) return;
          try { reg.update(); } catch (e) { }
        }, 5 * 60 * 1000);
      }).catch(function () { });
    }
    checkVersion();
    window.addEventListener('focus', function () { checkVersion(); });
    window.addEventListener('pageshow', function () { checkVersion(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { try { saveNow(); } catch (e) { } }
      else { checkVersion(); if (!state.index) loadIndex(); }
    });
    window.addEventListener('pagehide', function () { try { saveNow(); } catch (e) { } });
    /* نطلب تخزين دائم من المتصفح عشان الكاش ومواضع القراءة ما يتمسحوش تلقائيًا */
    try {
      if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persisted().then(function (yes) {
          if (!yes) navigator.storage.persist().catch(function () { });
        }).catch(function () { });
      }
    } catch (e) { }
    scheduleAdhkar();
    adhkarCatchUp();
    applyModeUI(state.settings.mode || 'scroll');
    // hidden shortcut: ?s=2&a=255&mode=hpage (handled after the index loads)
  }

  document.addEventListener('DOMContentLoaded', function () {
    try { boot(); } catch (e) { try { if (window.__mushafRecover) window.__mushafRecover(); } catch (x) { } }
    try { watchDigits(); } catch (e) { }
  });
  document.addEventListener('click', function (ev) {
    var sk = ev.target && ev.target.closest ? ev.target.closest('.sakt-mark, .sakt-badge') : null;
    if (sk) {
      ev.preventDefault(); ev.stopPropagation();
      var ay = sk.closest ? sk.closest('.ayah') : null;
      openSaktCard(ay ? +ay.dataset.s : (state.surah ? state.surah.n : 1), ay ? +ay.dataset.a : 1);
      return;
    }
    var b = ev.target && ev.target.closest ? ev.target.closest('[data-go-s]') : null;
    if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    var sn = +b.dataset.goS, an = +b.dataset.goA;
    try { closeSheet(); } catch (e) { }
    setView('read');
    openSurah(sn, an || 1);
  }, true);
})();
