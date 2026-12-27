import json,re
SRC='data/azkar.json'
d=json.load(open(SRC,encoding='utf-8'))

def norm(s):
    s=re.sub(r'[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]','',s)
    return s.replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ى','ي').replace('ة','ه')
CUE=re.compile(r'(مره|مرتين|مرتان|مرات|مرارا|مائه|مئه|عشر|ثلاثين|اربعين|خمسين|سبعين)')
def has_cue(s): return bool(CUE.search(norm(s)))

NUMWORDS=[('احدى عشره',11),('اثنتي عشره',12),('مرتين',2),('مرتان',2),('مائه',100),('مئه',100),
          ('ثلاثين',30),('اربعين',40),('خمسين',50),('سبعين',70),
          ('عشرا',10),('عشر مرات',10),('عشر',10),('مره',1),('ثلاث',3),('اربع',4),('خمس',5),
          ('سبع',7),('ثمان',8),('تسع',9),('ست',6)]
def numof(s):
    n=norm(s)
    for w,v in NUMWORDS:
        if w in n: return v
    return None

# manual overrides: (cat,idx) -> dict(count=?, rep=?, strip_tail=literal, tail_re=regex)
OV={
 (0,8):  {'rep':'سَبْعَ مَرّاتٍ','count':7},
 (0,17): {'rep':'عشرَ مرَّاتٍ، أو مرَّةً واحدةً عندَ الكَسَلِ','count':10},
 (36,1): {'rep':'ثلاثَ مرَّاتٍ','count':3},
 (48,1): {'rep':'سبع مرات','count':7},
 (83,0): {'rep':'مِائَةُ مَرَّةٍ فِي الْمَجْلِسِ','count':100},
 (32,0): {'tail_re':r'\s*ثلاث.*$','count':3},
 (1,7):  {'count':1,'keep_body':True},
 (26,3): {'count':33,'keep_body':True},
 (30,0): {'count':1,'keep_body':True},
}

def strip_double_parens(t):
    return t.replace('((','').replace('))','')

def balance(t):
    depth=0; out=[]
    for ch in t:
        if ch=='(':
            depth+=1; out.append(ch)
        elif ch==')':
            if depth>0: depth-=1; out.append(ch)
            else: out.append('\x00')
        else: out.append(ch)
    t=''.join(out).replace('\x00','')
    while t.startswith('('):
        dep=0; bal=True
        for ch in t[1:]:
            if ch=='(': dep+=1
            elif ch==')':
                if dep==0: bal=False; break
                dep-=1
        if bal and dep>0: t=t[1:]
        else: break
    return t

def unwrap(t):
    t=t.strip()
    if not t.startswith('('): return t
    depth=0
    for i,ch in enumerate(t):
        if ch=='(': depth+=1
        elif ch==')':
            depth-=1
            if depth==0:
                if t[i+1:].strip(' .،')=='':
                    return t[1:i].strip()
                return t
    return t

def tidy(t):
    t=re.sub(r'\s+',' ',t).strip()
    t=re.sub(r'\s+([.,،؛:])',r'\1',t)
    t=re.sub(r'\s+\.$','.',t)
    return t.strip()

TAIL_GROUP=re.compile(r'(?:\s*[،,]?\s*(?:أَوْ|او|أو)\s*)?\s*\(([^()]{0,140})\)\s*[.]?\s*$')
def take_trailing_groups(t):
    reps=[]
    while True:
        m=TAIL_GROUP.search(t)
        if not m: break
        if not has_cue(m.group(1)): break
        reps.insert(0,m.group(1).strip())
        t=t[:m.start()]
    return t,reps

BARE=re.compile(r'\s*((?:ثلاث|عشر|مائة|مائه|سبع|اربع|خمس)[^.]{0,50}?مَرّ?اتٍ[^.]{0,50})\s*[.]?\s*$')
def take_bare(t):
    m=BARE.search(t)
    if m and has_cue(m.group(1)):
        return t[:m.start()], m.group(1).strip()
    return t,None

changed=[]
for ci,c in enumerate(d['categories']):
    for ii,it in enumerate(c.get('items') or []):
        orig=it.get('text',''); oc=it.get('count')
        t=strip_double_parens(orig)
        rep=None
        ov=OV.get((ci,ii))
        if ov and ov.get('tail_re'):
            m=re.search(ov['tail_re'],t,re.S)
            if not m: raise SystemExit('tail_re no match %d/%d'%(ci,ii))
            rep=re.sub(r'[\[\]]','',m.group(0)).strip(' .')
            t=t[:m.start()]
        elif ov and ov.get('strip_tail'):
            tail=ov['strip_tail']
            if not t.rstrip().endswith(tail.rstrip()):
                raise SystemExit('tail not found %d/%d'%(ci,ii))
            t=t.rstrip()[:-len(tail.rstrip())]
            rep=ov['rep']
        elif ov and ov.get('keep_body'):
            rep=None
        else:
            t,groups=take_trailing_groups(t)
            if groups: rep='، أو '.join(groups)
            else:
                t,bare=take_bare(t)
                if bare: rep=bare
            if ov and ov.get('rep'):
                rep=ov['rep']
        t=tidy(unwrap(balance(t)))
        it['text']=t
        if rep:
            it['rep']=tidy(rep)
        else:
            it.pop('rep',None)
        if ov and 'count' in ov:
            it['count']=ov['count']
        elif rep and numof(rep):
            it['count']=numof(rep)
        if 'parts' in it:
            np=[]
            for p in it['parts']:
                pt=tidy(balance(strip_double_parens(p.get('t',''))))
                if not pt: continue
                if it.get('rep') and pt.strip(' .')==tidy(it['rep']).strip(' .'): continue
                q=dict(p); q['t']=pt; np.append(q)
            it['parts']=np
        if it['text']!=orig or it.get('count')!=oc:
            changed.append((ci,ii,c['name'],oc,it.get('count'),it.get('rep',''),orig,it['text']))

print('items changed:',len(changed))
print('--- count / rep changes ---')
for r in changed:
    if r[3]!=r[4] or r[5]:
        print('C%03d I%03d [%s] count %s -> %s | rep=%r'%(r[0],r[1],r[2][:24],r[3],r[4],r[5]))
json.dump(d,open(SRC,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('written')
