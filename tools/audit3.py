import json,glob,os,collections
HALQ=set('ءأإؤئهعحغخ'); IKH=set('صذثكجشقسيزضظطفتد')
IDGH_GH=set('ينمو'); IDGH_WO=set('لر')
TANW=set('\u064B\u064C\u064D\u08F0\u08F1\u08F2')
HARAKA=set('\u064B\u064C\u064D\u064E\u064F\u0650')
SUK=set('\u0652\u06E1')
def is_mark(c):
    o=ord(c)
    return (0x064B<=o<=0x065F) or o==0x0670 or (0x06D6<=o<=0x06ED) or (0x08E3<=o<=0x08FF) or o in (0x0653,0x0654,0x0655)
CLS=['','ghunnah','ikhafa','ikhafa_shafawi','idgham_ghunnah','idgham_wo_ghunnah','idgham_shafawi','idgham_mutajanisayn','idgham_mutaqaribayn','iqlab','qalaqah','madda_normal','madda_permissible','madda_obligatory','madda_necessary','ham_wasl','laam_shamsiyah','slnt','izhar']
def cluster(t,st,en):
    out=[]; i=st
    while i<en:
        if is_mark(t[i]): i+=1; continue
        j=i+1; mk=''
        while j<en and is_mark(t[j]): mk+=t[j]; j+=1
        out.append((t[i],mk)); i=j
    return out
def prev_cluster(t,st):
    j=st-1; mk=''
    while j>=0 and (is_mark(t[j]) or t[j]==' '):
        if is_mark(t[j]): mk=t[j]+mk
        j-=1
    # لو الحرف اللي قبل الشريحة ألف ساكنة (تنوين + ألف)، الحاكم هو الحرف اللي قبلها
    if j>=0 and t[j] in ('\u0627','\u0649') and not any(m in HARAKA for m in mk):
        k=j-1; mk2=''
        while k>=0 and (is_mark(t[k]) or t[k]==' '):
            if is_mark(t[k]): mk2=t[k]+mk2
            k-=1
        if k>=0 and any(m in TANW for m in mk2): return (t[k],mk2)
    return (t[j],mk) if j>=0 else ('','')
def is_noon_sakin(c,mk): return c=='\u0646' and not any(m in HARAKA for m in mk)
def has_tanwin(mk): return any(m in TANW for m in mk)
def target_after(t,en):
    j=en
    while j<len(t) and (is_mark(t[j]) or t[j]==' '): j+=1
    while j<len(t) and t[j] in ('\u0627','\u0649'):
        k=j+1; mk=''
        while k<len(t) and is_mark(t[k]): mk+=t[k]; k+=1
        if any(m in HARAKA for m in mk): break
        j=k
        while j<len(t) and (is_mark(t[j]) or t[j]==' '): j+=1
    return t[j] if j<len(t) else ''
def ok_rule(k,tgt):
    if k=='ikhafa': return tgt in IKH
    if k=='izhar': return tgt in HALQ
    if k=='iqlab': return tgt=='\u0628'
    if k=='idgham_ghunnah': return tgt in IDGH_GH
    if k=='idgham_wo_ghunnah': return tgt in IDGH_WO
    return True
res=collections.Counter(); bad=collections.defaultdict(list)
for f in sorted(glob.glob('data/s/*.json'), key=lambda p:int(os.path.basename(p).split('.')[0])):
    sn=int(os.path.basename(f).split('.')[0]); d=json.load(open(f))
    for a in d['ayahs']:
        t=a['t']
        for st,en,rid in a.get('tj',[]):
            k=CLS[rid] if rid<len(CLS) else '?'
            if k not in ('ikhafa','izhar','iqlab','idgham_ghunnah','idgham_wo_ghunnah'): continue
            ch=cluster(t,st,en)
            if not ch: continue
            c0,m0=ch[0]
            if len(ch)==1:
                k2=en
                while k2<len(t) and is_mark(t[k2]): m0 += t[k2]; k2+=1
            vias=[]
            if '\u06E2' in t[st:en] or '\u06E2' in m0:
                res[k+':سليم']+=1; continue
            if is_noon_sakin(c0,m0) or has_tanwin(m0):
                if len(ch)>1:
                    c1,m1=ch[1]
                    tgt = target_after(t,en) if (c1 in ('\u0627','\u0649') and not any(x in HARAKA for x in m1)) else c1
                else:
                    tgt = target_after(t,en)
                if tgt: vias.append(('حاكم',tgt))
            # اصطلاح ب: الشريحة على المتأثر
            pc,pm = prev_cluster(t,st)
            near = t[max(0,st-6):st]
            if any(m in TANW for m in near):
                if not any(m in TANW for m in pm): pm = pm + ''.join(c for c in near if c in TANW)
            if '\u06E2' in pm: pm = pm + '\u064B'
            if pc and (is_noon_sakin(pc,pm) or has_tanwin(pm)):
                tgt2 = target_after(t,en) if (c0 in ('\u0627','\u0649') and not any(x in HARAKA for x in m0)) else c0
                vias.append(('متأثر',tgt2))
            good = any(ok_rule(k,tgt) for _,tgt in vias)
            if not vias:
                res[k+':بلا حاكم']+=1
                if len(bad[k+':بلا حاكم'])<8: bad[k+':بلا حاكم'].append('%d:%d «%s» …%s…'%(sn,a['n'],''.join(x[0]+x[1] for x in ch),t[max(0,st-8):en+8]))
            elif good: res[k+':سليم']+=1
            else:
                res[k+':مخالف']+=1
                if len(bad[k+':مخالف'])<6: bad[k+':مخالف'].append('%d:%d «%s» …%s…'%(sn,a['n'],''.join(x[0]+x[1] for x in ch),t[max(0,st-10):en+8]))
for k in sorted(res): print(k,res[k])
print('--- عيّنات المخالف')
for k,v in bad.items():
    print(k,v)
