#!/usr/bin/env python3
"""Tạo phiên âm "kiểu tiếng Việt" (morning → mo-ninh) cho các từ tiếng Anh dùng khi LUYỆN NÓI.
Nguồn cách đọc: CMU Pronouncing Dictionary (giấy phép BSD, xem CREDITS.md), cài bằng: pip install cmudict
Chạy:  python3 tools/tao-phien-am-viet.py   → ghi js/data/doc-viet.js
Chỉ là cách đọc GẦN ĐÚNG để học sinh dễ bắt đầu; nghe mẫu mới là chuẩn. [CẦN GIÁO VIÊN TIẾNG ANH DUYỆT]
"""
import json, re, sys, pathlib
import cmudict

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ['js/lab-specs.js', 'js/teacher.js', 'js/speak-page.js', 'js/phrases.js', 'js/talk.js', 'js/data/glossary.js',
       'js/data/vocab-toan.js', 'js/prepost.js', 'js/lab-kit.js'] + [str(p.relative_to(ROOT)) for p in (ROOT / 'content/lessons').glob('*.json')]
EXTRA = 'good morning afternoon evening hello thank you please sorry yes no teacher student class lesson'

VOW = {'AA', 'AE', 'AH', 'AO', 'AW', 'AY', 'EH', 'ER', 'EY', 'IH', 'IY', 'OW', 'OY', 'UH', 'UW'}
LET = {'P': 'p', 'B': 'b', 'T': 't', 'D': 'đ', 'K': 'c', 'G': 'g', 'F': 'ph', 'V': 'v', 'TH': 'th', 'DH': 'đ', 'S': 'x', 'Z': 'd',
       'SH': 's', 'ZH': 'd', 'CH': 'ch', 'JH': 'gi', 'M': 'm', 'N': 'n', 'NG': 'ng', 'L': 'l', 'R': 'r', 'HH': 'h', 'W': 'u', 'Y': 'd'}
FINAL = {'P': 'p', 'B': 'p', 'T': 't', 'D': 't', 'K': 'c', 'G': 'c', 'M': 'm', 'N': 'n', 'NG': 'ng'}   # âm cuối tiếng Việt có
ONSET2 = {('S', x) for x in 'P T K M N L W F'.split()} | {(x, 'R') for x in 'P B T D K G F TH SH'.split()} | \
         {(x, 'L') for x in 'P B K G F S'.split()} | {(x, 'W') for x in 'T D K G S TH HH'.split()} | {(x, 'Y') for x in 'P B T D K G F V M N L HH'.split()}
ONSET3 = {('S', 'P', 'R'), ('S', 'T', 'R'), ('S', 'K', 'R'), ('S', 'P', 'L'), ('S', 'K', 'W'), ('S', 'P', 'Y'), ('S', 'K', 'Y')}

def legal(c):
    return len(c) <= 1 or (len(c) == 2 and tuple(c) in ONSET2) or (len(c) == 3 and tuple(c) in ONSET3)

def syllables(ph):
    ph = [re.sub(r'\d', '', p) for p in ph]
    vi = [i for i, p in enumerate(ph) if p in VOW]
    if not vi: return []
    syl = [{'on': ph[:vi[0]], 'v': ph[vi[0]], 'co': []}]
    for a, b in zip(vi, vi[1:]):
        mid = ph[a + 1:b]
        k = 0
        while not legal(mid[k:]): k += 1
        syl[-1]['co'] = mid[:k]
        on = mid[k:]
        if not on and syl[-1]['v'] == 'ER': on = ['R']           # current: cơ-rân-t
        syl.append({'on': on, 'v': ph[b], 'co': []})
    syl[-1]['co'] = ph[vi[-1] + 1:]
    return syl

def vowel(v, closed, glide):
    if v == 'UW' and glide == 'Y': return 'iu'
    if glide == 'W':
        return {'AA': 'oa', 'AO': 'oa', 'AH': 'oă', 'AE': 'oe', 'EH': 'oe', 'IH': 'uy', 'IY': 'uy', 'EY': 'uây', 'AY': 'oai', 'ER': 'uơ'}.get(v, 'u' + vowel(v, closed, None))
    if closed:
        return {'AA': 'a', 'AE': 'e', 'AH': 'â', 'AO': 'o', 'AW': 'ao', 'AY': 'ai', 'EH': 'e', 'ER': 'ơ', 'EY': 'ê', 'IH': 'i', 'IY': 'i', 'OW': 'ô', 'OY': 'oi', 'UH': 'u', 'UW': 'u'}[v]
    return {'AA': 'a', 'AE': 'e', 'AH': 'ơ', 'AO': 'o', 'AW': 'ao', 'AY': 'ai', 'EH': 'e', 'ER': 'ơ', 'EY': 'ây', 'IH': 'i', 'IY': 'i', 'OW': 'ô', 'OY': 'oi', 'UH': 'u', 'UW': 'u'}[v]

def onset_letter(c, nucleus):
    front = nucleus[:1] in ('i', 'e', 'ê', 'y')
    if c == 'K': return 'k' if front else 'c'
    if c == 'G': return 'gh' if front else 'g'
    if c == 'NG': return 'ngh' if front else 'ng'
    return LET[c]

def render(s):
    on, v, co = list(s['on']), s['v'], [c for c in s['co'] if c != 'R']   # bỏ âm r cuối: morning → mo-ninh
    glide = None
    if on and on[-1] in ('W', 'Y') and (len(on) > 1 or on[-1] == 'W' or v in ('UW', 'UH')):
        glide = on.pop()
        if glide == 'Y' and v not in ('UW', 'UH'): on.append('Y'); glide = None
    first = co[0] if co and (co[0] in FINAL or co[0] == 'L') else None
    nuc = vowel(v, bool(first), glide)
    front = nuc in ('i', 'ê', 'uy')
    pre, head = on[:-1], (on[-1] if on else None)
    out = [LET[c] for c in pre]
    if head == 'K' and glide == 'W': body, nuc = 'qu', nuc[1:] if nuc.startswith('u') else nuc[1:] if nuc[0] == 'o' else nuc
    elif head == 'Y': body = 'd'
    elif head: body = onset_letter(head, nuc)
    else: body = ''
    tail = ''
    if first:
        tail = 'n' if first == 'L' else FINAL[first]                  # voltage → vôn-tơ-gi (như "vôn")
        if front and first != 'L':
            tail = {'c': 'ch', 'ng': 'nh'}.get(tail, tail)
    rest = [LET[c] for c in co[1 if first else 0:]]
    return out + [body + nuc + tail] + rest

def viet(ph):
    parts = []
    for s in syllables(ph): parts += render(s)
    return '-'.join(p for p in parts if p)

def main():
    D = cmudict.dict()
    text = EXTRA + ' ' + ' '.join((ROOT / f).read_text(encoding='utf-8') for f in SRC if (ROOT / f).exists())
    for f in sorted((ROOT / 'js/data').glob('*.js')):                       # mọi thuật ngữ trong từ điển của bài: g('mirage', ...) / word: '...'
        t = f.read_text(encoding='utf-8')
        text += ' ' + ' '.join(re.findall(r"\bg\(\s*'([^']+)'", t) + re.findall(r"word:\s*'([^']+)'", t))
    words = sorted({w.lower().strip("'") for w in re.findall(r"[A-Za-z][A-Za-z']*", text)})
    out = {}
    for w in words:
        if len(w) < 1 or w not in D: continue
        v = viet(min(D[w], key=len) if w in ('current',) else D[w][0])
        if v: out[w] = v
    js = ('/* Cách đọc gần đúng kiểu tiếng Việt cho từ tiếng Anh khi luyện nói (morning → mo-ninh).\n'
          '   SINH TỰ ĐỘNG bằng tools/tao-phien-am-viet.py từ CMU Pronouncing Dictionary (BSD) — không sửa tay.\n'
          '   Chỉ để tham khảo, nghe mẫu mới là chuẩn. [CẦN GIÁO VIÊN TIẾNG ANH DUYỆT] */\n'
          'window.DOC_VIET = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    (ROOT / 'js/data/doc-viet.js').write_text(js, encoding='utf-8')
    print(len(out), 'từ,', len(js.encode()) // 1024, 'KB')
    for w in sys.argv[1:] or ['morning', 'current', 'student', 'school', 'quick', 'music', 'water', 'voltage', 'increases', 'resistance', 'reflection', 'the', 'understand', 'question', 'partner', 'density', 'speed', 'thank', 'you', 'pairs']:
        if w in D: print(' ', w, '→', viet(D[w][0]))

if __name__ == '__main__':
    main()
