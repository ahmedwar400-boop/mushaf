# -*- coding: utf-8 -*-
import json, glob, os, collections, sys

SUKUN = {'\u0652', '\u06E1'}
SHADDA = '\u0651'
GROUPS = ['أه', 'عح', 'غخ', 'ق', 'ك', 'جشي', 'ض', 'ل', 'ن', 'ر', 'تدط', 'صسز', 'ثذظ', 'ف', 'بمو', 'ا']
MAKH = {}
for i, ls in enumerate(GROUPS, 1):
    for l in ls: MAKH[l] = i
MAKH.update({'ء': 1, 'إ': 1, 'آ': 1, 'أ': 1, 'ٱ': 1, 'ؤ': 15, 'ئ': 6, 'ى': 6, 'ة': 10})
HEMS = set('تثحخفضشسكه')
SHID = set('أجدطقبكت')

def norm(c):
    return {'أ': 'ء', 'إ': 'ء', 'آ': 'ء', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه'}.get(c, c)

def is_mark(c):
    o = ord(c)
    if c in SUKUN or c == SHADDA: return True
    return (0x064B <= o <= 0x065F) or o == 0x0670 or (0x06D6 <= o <= 0x06ED) or (0x08E3 <= o <= 0x08FF) or o in (0x0653, 0x0654, 0x0655)

def letters(word):
    out = []; i = 0
    while i < len(word):
        c = word[i]
        if is_mark(c): i += 1; continue
        j = i + 1; mk = ''
        while j < len(word) and is_mark(word[j]):
            mk += word[j]; j += 1
        out.append((c, mk)); i = j
    return out

def kind(a, b):
    A, B = norm(a), norm(b)
    if A == B: return 'متماثلان'
    ma, mb = MAKH.get(A, 0), MAKH.get(B, 0)
    if not ma or not mb: return 'متباعدان'
    if ma == mb: return 'متجانسان'
    if abs(ma - mb) == 1: return 'متقاربان'
    if (A in HEMS) == (B in HEMS) and (A in SHID) == (B in SHID): return 'متقاربان'
    return 'متباعدان'

def boundary(w1, w2):
    A = letters(w1); B = letters(w2)
    if not A or not B: return None
    while len(A) > 1 and norm(A[-1][0]) == 'ا' and (A[-1][1] == '' or any(m in SUKUN for m in A[-1][1])):
        A.pop()
    if norm(B[0][0]) == 'ا' and len(B) > 1: B = B[1:]
    return A[-1], B[0]

HARAKA = set('\u064B\u064C\u064D\u064E\u064F\u0650')
def moving(mk):
    return any(m in HARAKA or m == SHADDA for m in mk)
def state_of(mk1, mk2):
    m1, m2 = moving(mk1), moving(mk2)
    if not m1 and m2: return 'صغير'
    if m1 and m2: return 'كبير'
    if m1 and not m2: return 'مطلق'
    return None


def scan():
    c = collections.Counter(); ex = collections.defaultdict(list); found = {}
    targets = {(2,256):'قَد',(43,39):'إِذ',(7,176):'يَلۡهَث',(4,113):'هَمَّت',(7,189):'أَثۡقَلَت',(11,42):'ٱرۡكَب',(23,93):'قُل',(26,63):'ٱضۡرِب'}
    for f in sorted(glob.glob('data/s/*.json'), key=lambda p: int(os.path.basename(p).split('.')[0])):
        sn = int(os.path.basename(f).split('.')[0]); d = json.load(open(f))
        for a in d['ayahs']:
            words = a['t'].split(' ')
            for w in words:
                ls = letters(w)
                for i in range(len(ls) - 1):
                    (a1, m1), (a2, m2) = ls[i], ls[i+1]
                    if moving(m1) and not moving(m2) and norm(a1) not in ('ا','و','ي'):
                        k = kind(a1, a2); c[k + '|مطلق'] += 1
                        if len(ex[k + '|مطلق']) < 5: ex[k + '|مطلق'].append('%d:%d %s' % (sn, a['n'], w))
            for wi in range(len(words) - 1):
                r = boundary(words[wi], words[wi+1])
                if not r: continue
                (la, m1), (fb, m2) = r
                st = state_of(m1, m2)
                if not st: continue
                if norm(la) in ('ا','و','ي'): continue
                if any(m in '\u064B\u064C\u064D\u08F0\u08F1\u08F2' for m in m1): continue
                if norm(la) == 'ن' and not moving(m1): continue
                k = kind(la, fb)
                c[k + '|' + st] += 1
                if len(ex[k + '|' + st]) < 5: ex[k + '|' + st].append('%d:%d %s %s' % (sn, a['n'], words[wi][-6:], words[wi+1][:6]))
                if (sn, a['n']) in targets and words[wi].startswith(targets[(sn, a['n'])][:2]):
                    found[(sn, a['n'])] = (k, st, words[wi][-6:], words[wi+1][:6])
    return c, ex, found

if __name__ == '__main__':
    c, ex, found = scan()
    print(json.dumps({k: c[k] for k in sorted(c)}, ensure_ascii=False))
    print('--- known ---')
    for k, v in found.items(): print(k, v)
    print('--- samples ---')
    for k in sorted(ex): print(k, ex[k][:3])
