import json,glob,os,collections
HALQ=set('ءأإؤئهعحغخ')
HAMZ=set('ءأإؤئ')
FAT,DAM,KAS='\u064E','\u064F','\u0650'
TANW=set('\u064B\u064C\u064D\u08F0\u08F1\u08F2')
def is_mark(c):
    o=ord(c)
    return (0x064B<=o<=0x065F) or o==0x0670 or (0x06D6<=o<=0x06ED) or (0x08E3<=o<=0x08FF) or o in (0x0653,0x0654,0x0655)
SUK=set('\u0652\u06E1')
c=collections.Counter()
for f in sorted(glob.glob('data/s/*.json'), key=lambda p:int(os.path.basename(p).split('.')[0])):
    d=json.load(open(f)); dirty=False
    for a in d['ayahs']:
        t=a['t']; words=t.split(' '); pos=0; spans=[]
        for w in words: spans.append((pos,pos+len(w))); pos+=len(w)+1
        tj=a.setdefault('tj',[])
        cov=set()
        for st,en,_ in tj:
            for x in range(st,en): cov.add(x)
        new=[]
        for wi,(ws,we) in enumerate(spans):
            for i in range(ws,we):
                ch=t[i]
                if ch=='\u0646':
                    mk=''; j=i+1
                    while j<we and is_mark(t[j]): mk+=t[j]; j+=1
                    if any(m in SUK for m in mk):
                        k=j
                        while k<len(t) and (is_mark(t[k]) or t[k]==' '): k+=1
                        if k<len(t) and t[k] in HALQ and i not in cov:
                            new.append([i,i+1,18]); cov.add(i); c['izhar']+=1
                if ch in TANW and i not in cov:
                    k=i+1
                    while k<len(t) and (is_mark(t[k]) or t[k]==' '): k+=1
                    if k<len(t) and t[k] in HALQ:
                        new.append([i,i+1,18]); cov.add(i); c['izhar_tanw']+=1
                if ch in ('\u0627','\u0648','\u064A','\u0622'):
                    mk=''; j=i-1
                    while j>=ws and is_mark(t[j]): mk=t[j]+mk; j-=1
                    pb=t[j] if j>=ws else ''
                    if pb in HAMZ and i not in cov:
                        ismadd = (ch=='\u0622') or (ch=='\u0627' and FAT in mk and pb not in ('\u0648','\u064A')) or (ch=='\u0648' and DAM in mk) or (ch=='\u064A' and KAS in mk)
                        if ismadd:
                            new.append([i,i+1,11]); cov.add(i); c['badal']+=1
        if new:
            tj.extend(new); tj.sort(key=lambda r:(r[0],r[1])); a['tj']=tj; dirty=True
    if dirty:
        json.dump(d,open(f,'w'),ensure_ascii=False,separators=(',',':'))
print(dict(c))
