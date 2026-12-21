import json,glob,os,collections
HALQ=set('ءأإؤئهعحغخ'); IKH=set('صذثكجشقسيزضظطفتد')
IDGH_GH=set('ينمو'); IDGH_WO=set('لر')
TANW=set('\u064B\u064C\u064D\u08F0\u08F1\u08F2')
SUK=set('\u0652\u06E1')
def is_mark(c):
    o=ord(c)
    return (0x064B<=o<=0x065F) or o==0x0670 or (0x06D6<=o<=0x06ED) or (0x08E3<=o<=0x08FF) or o in (0x0653,0x0654,0x0655)
CLS=['','ghunnah','ikhafa','ikhafa_shafawi','idgham_ghunnah','idgham_wo_ghunnah','idgham_shafawi','idgham_mutajanisayn','idgham_mutaqaribayn','iqlab','qalaqah','madda_normal','madda_permissible','madda_obligatory','madda_necessary','ham_wasl','laam_shamsiyah','slnt','izhar']
def chars_with_marks(t,st,en):
    out=[]; i=st
    while i<en:
        c=t[i]
        if is_mark(c): i+=1; continue
        j=i+1; mk=''
        while j<en and is_mark(t[j]): mk+=t[j]; j+=1
        out.append((c,mk)); i=j
    return out
def prev_letter(t,st):
    j=st-1; mk=''
    while j>=0 and (is_mark(t[j]) or t[j]==' '):
        if is_mark(t[j]) and t[j]!=' ': mk=t[j]+mk
        j-=1
    return (t[j] if j>=0 else ''), mk
bad=collections.Counter(); tot=collections.Counter(); ex=collections.defaultdict(list)
for f in sorted(glob.glob('data/s/*.json'), key=lambda p:int(os.path.basename(p).split('.')[0])):
    sn=int(os.path.basename(f).split('.')[0]); d=json.load(open(f))
    for a in d['ayahs']:
        t=a['t']
        for st,en,rid in a.get('tj',[]):
            k=CLS[rid] if rid<len(CLS) else '?'
            if k not in ('ikhafa','izhar','iqlab','idgham_ghunnah','idgham_wo_ghunnah'): continue
            tot[k]+=1
            ch=chars_with_marks(t,st,en)
            if not ch: bad[k]+=1; continue
            first,mk1=ch[0]
            gov_in = (first=='\u0646' and any(m in SUK for m in mk1)) or any(m in TANW for m in mk1)
            if gov_in:
                tgt = ch[1][0] if len(ch)>1 else ''
                if not tgt:
                    j=en
                    while j<len(t) and (is_mark(t[j]) or t[j]==' '): j+=1
                    tgt = t[j] if j<len(t) else ''
            else:
                g,gm = prev_letter(t,st)
                gov_in2 = (g=='\u0646' and any(m in SUK for m in gm)) or any(m in TANW for m in gm)
                if not gov_in2: bad[k+'(بلا حاكم)']+=1; continue
                tgt = first
            ok=True
            if k=='ikhafa': ok = tgt in IKH
            elif k=='izhar': ok = tgt in HALQ
            elif k=='iqlab': ok = tgt=='\u0628'
            elif k=='idgham_ghunnah': ok = tgt in IDGH_GH
            elif k=='idgham_wo_ghunnah': ok = tgt in IDGH_WO
            if not ok:
                bad[k]+=1
                if len(ex[k])<4: ex[k].append('%d:%d «%s»' % (sn,a['n'],tgt))
print('عدد:',dict(tot)); print('مخالف:',dict(bad))
for k,v in ex.items(): print(k,v)
