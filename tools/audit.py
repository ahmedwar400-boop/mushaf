# تدقيق شرائح التجويد على قواعدها
import json,glob,os,collections,random
random.seed(7)
HALQ=set('ءأإؤئهعحغخ'); IKH=set('صذثكجشقسيزضظطفتد')
IDGH_GH=set('ينمو'); IDGH_WO=set('لر'); IQ=set('ب')
QLQ=set('قطبجد')
def is_mark(c):
    o=ord(c)
    return (0x064B<=o<=0x065F) or o==0x0670 or (0x06D6<=o<=0x06ED) or (0x08E3<=o<=0x08FF) or o in (0x0653,0x0654,0x0655)
CLS=['','ghunnah','ikhafa','ikhafa_shafawi','idgham_ghunnah','idgham_wo_ghunnah','idgham_shafawi','idgham_mutajanisayn','idgham_mutaqaribayn','iqlab','qalaqah','madda_normal','madda_permissible','madda_obligatory','madda_necessary','ham_wasl','laam_shamsiyah','slnt','izhar']
def next_letter(t,i):
    k=i+1
    while k<len(t) and (is_mark(t[k]) or t[k]==' '): k+=1
    return t[k] if k<len(t) else ''
bad=collections.Counter(); samples=collections.defaultdict(list); total=collections.Counter()
for f in sorted(glob.glob('data/s/*.json'), key=lambda p:int(os.path.basename(p).split('.')[0])):
    sn=int(os.path.basename(f).split('.')[0]); d=json.load(open(f))
    for a in d['ayahs']:
        t=a['t']
        for st,en,rid in a.get('tj',[]):
            k=CLS[rid] if rid<len(CLS) else '?'
            total[k]+=1
            seg=t[st:en]
            bases=[c for c in seg if not is_mark(c)]
            base=bases[0] if bases else ''
            # الحرف المتأثر: اللي جوه الشريحة بعد الحرف الحاكم، وإلا اللي بعد نهاية الشريحة
            nxt = bases[1] if len(bases)>1 else next_letter(t,en-1)
            ok=True
            if k=='ikhafa': ok = nxt in IKH
            elif k=='izhar': ok = nxt in HALQ
            elif k=='iqlab': ok = nxt in IQ
            elif k=='idgham_ghunnah': ok = nxt in IDGH_GH
            elif k=='idgham_wo_ghunnah': ok = nxt in IDGH_WO
            elif k=='qalaqah': ok = base in QLQ
            elif k=='ghunnah': ok = base in ('ن','م')
            if not ok: bad[k]+=1
            if len(samples[k])<400: samples[k].append((sn,a['n'],seg,nxt,ok))
print('إجمالي الشرائح:', dict(total))
print('مخالفة لقاعدتها:', dict(bad))
random.seed(3)
for k in ['izhar','ikhafa','iqlab','idgham_ghunnah','ghunnah','qalaqah']:
    s=[x for x in samples[k]]
    random.shuffle(s)
    print('---',k)
    for sn,an,seg,nxt,ok in s[:3]:
        print('   %d:%d  «%s» → التالي «%s»  %s' % (sn,an,seg,nxt,'سليم' if ok else 'مش سليم'))
