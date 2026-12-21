import json,glob,os,collections
FAT,DAM,KAS='\u064E','\u064F','\u0650'
KHAN='\u0670'
HAMZ=set('ءأإؤئ')
def is_mark(c):
    o=ord(c)
    return (0x064B<=o<=0x065F) or o==0x0670 or (0x06D6<=o<=0x06ED) or (0x08E3<=o<=0x08FF) or o in (0x0653,0x0654,0x0655)
RID={'muttasil':13,'munfasil':12,'lazim':14}
cnt=collections.Counter(); added=collections.Counter(); files=0
for f in sorted(glob.glob('data/s/*.json'), key=lambda p:int(os.path.basename(p).split('.')[0])):
    d=json.load(open(f)); dirty=False
    for a in d['ayahs']:
        t=a['t']; words=t.split(' ')
        pos=0; spans=[]
        for w in words: spans.append((pos,pos+len(w))); pos+=len(w)+1
        tj=a.setdefault('tj',[])
        covered=set()
        for st,en,_ in tj:
            for x in range(st,en): covered.add(x)
        new=[]
        for wi,(ws,we) in enumerate(spans):
            for i in range(ws,we):
                ch=t[i]
                if ch==KHAN or ch=='\u0622': madd=True
                elif ch in ('\u0627','\u0648','\u064A'):
                    marks=''; j=i-1
                    while j>=ws and is_mark(t[j]): marks=t[j]+marks; j-=1
                    pb=t[j] if j>=ws else ''
                    madd=(ch=='\u0627' and FAT in marks and pb not in ('\u0648','\u064A')) or (ch=='\u0648' and DAM in marks) or (ch=='\u064A' and KAS in marks)
                else: madd=False
                if not madd: continue
                k=i+1
                while k<we and is_mark(t[k]): k+=1
                kind=None; end=i+1
                if k<we and t[k] in HAMZ: kind='muttasil'; end=k+1
                else:
                    if k<we:
                        mk=t[i+1:k]
                        if '\u0651' in mk or '\u0652' in mk or '\u06E1' in mk: kind='lazim'
                    if kind is None and all(is_mark(c) for c in t[i+1:we]) and wi+1<len(spans):
                        nw=t[spans[wi+1][0]:spans[wi+1][1]]
                        f2=next((c for c in nw if not is_mark(c)),'')
                        if f2 in HAMZ: kind='munfasil'
                if not kind: continue
                cnt[kind]+=1
                if any(x in covered for x in range(i,end)): continue
                new.append([i,end,RID[kind]]); added[kind]+=1
                for x in range(i,end): covered.add(x)
        if new:
            tj.extend(new); tj.sort(key=lambda r:(r[0],r[1])); a['tj']=tj; dirty=True
    if dirty:
        json.dump(d,open(f,'w'),ensure_ascii=False,separators=(',',':')); files+=1
print('found',dict(cnt)); print('added',dict(added)); print('files',files)
