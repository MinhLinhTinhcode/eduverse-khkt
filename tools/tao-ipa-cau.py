"""Sinh js/data/ipa-cau.js: phiên âm IPA (Anh – Anh, Anh – Mỹ) cho mọi từ có trong mục Luyện nói.
Nguồn: từ điển âm vị của Misaki / Kokoro (Apache-2.0), tệp lexicon-gb-en.txt và lexicon-us-en.txt.
Dùng: python3 tools/tao-ipa-cau.py <thư mục có hai tệp lexicon> <tệp danh sách từ, mỗi dòng một từ>
Kết quả là bản nháp: [CẦN GIÁO VIÊN TIẾNG ANH DUYỆT]."""
import json, re, sys
D, DS = sys.argv[1], sys.argv[2]
CAN = {l.strip() for l in open(DS, encoding='utf8') if l.strip()}
def doc(f):
    o = {}
    for l in open(f, encoding='utf8'):
        w, _, p = l.rstrip('\n').partition(' ')
        if w not in o: o[w] = p.split()
    return o
GB, US = doc(D + '/lexicon-gb-en.txt'), doc(D + '/lexicon-us-en.txt')
DOI = {'A': 'eɪ', 'I': 'aɪ', 'O': 'oʊ', 'Q': 'əʊ', 'W': 'aʊ', 'Y': 'ɔɪ', 'ʤ': 'dʒ', 'ʧ': 'tʃ', 'ɹ': 'r', 'ɡ': 'g', 'ᵊ': 'ə', 'ɾ': 't', 'ʔ': 't', 'ɛ': 'e', 'ᵻ': 'ɪ', 'ɐ': 'ə', 'T': 't', 'a': 'æ', 'ʲ': ''}
NA = set('eæɪɒʌʊəiuɑɔɜ') | {'eɪ', 'aɪ', 'oʊ', 'əʊ', 'aʊ', 'ɔɪ'}
DAU = {'p l', 'p r', 'p j', 'b l', 'b r', 'b j', 't r', 't w', 't j', 'd r', 'd w', 'd j', 'k l', 'k r', 'k w', 'k j', 'g l', 'g r', 'g w', 'f l', 'f r', 'f j', 'v j', 'θ r', 'θ w', 'ʃ r', 's l', 's w', 's p', 's t', 's k', 's m', 's n', 'm j', 'n j', 'h j', 's p l', 's p r', 's t r', 's k r', 's k w', 's p j', 's t j', 's k j'}
def ipa(ps, us):
    t = []
    for p in ps:
        if p in 'ˈˌ': t.append(p); continue
        q = DOI.get(p, p)
        if q == 'ː':
            if t: t[-1] += 'ː'
            continue
        if q: t.append(q)
    laNA = lambda x: x.rstrip('ː') in NA
    if us:   # Anh – Mỹ: ghi dấu dài như từ điển học sinh
        nhan = False
        for i, x in enumerate(t):
            if x in 'ˈˌ': nhan = True; continue
            if laNA(x):
                if x in ('u', 'ɑ', 'ɔ', 'ɜ') or (x == 'i' and (nhan or sum(map(laNA, t)) == 1)): t[i] = x + 'ː'
                nhan = False
    if sum(map(laNA, t)) == 1: t = [x for x in t if x not in 'ˈˌ']
    r = []   # dời dấu trọng âm từ trước nguyên âm về đầu âm tiết
    for x in t:
        if x in 'ˈˌ':
            k = len(r)
            while k > 0 and not laNA(r[k - 1]) and r[k - 1] not in 'ˈˌ' and (len(r) - k == 0 or ' '.join(r[k - 1:]) in DAU): k -= 1
            if len(r) > k and r[k] == 'ŋ': k += 1
            r.insert(k, x)
        else: r.append(x)
    x = ''.join(r)
    if not us: x = x.replace('eː', 'eə').replace('əː', 'ɜː').replace('enɪ', 'eni').replace('evrɪ', 'evri')
    i = x.find('ˈ')
    return x if i < 0 else x[:i + 1] + x[i + 1:].replace('ˌ', '')   # đã có trọng âm chính thì bỏ trọng âm phụ phía sau, như từ điển học sinh
TAY = {'a': 'ə', 'an': 'ən', 'the': 'ðə', 'to': 'tə', 'and': 'ənd', 'of': 'əv', 'minh': 'mɪn', 'b2': 'biː tuː', 'x': 'eks', 'b': 'biː', "i'm": 'aɪm',
  # từ có nhiều cách đọc: chọn theo nghĩa dùng trong các câu của mục Luyện nói (close, record là động từ)
  'close': ['kləʊz', 'kloʊz'], 'record': ['rɪˈkɔːd', 'rɪˈkɔːrd'], 'student': ['ˈstjuːdnt', 'ˈstuːdnt'], 'button': 'ˈbʌtn', 'ninety': 'ˈnaɪnti', 'everyone': 'ˈevriwʌn', 'our': ['ˈaʊə', 'ˈaʊər'], 'on': ['ɒn', 'ɑːn'],
  'finish': 'ˈfɪnɪʃ', 'finished': 'ˈfɪnɪʃt', 'mistake': 'mɪˈsteɪk', 'mistakes': 'mɪˈsteɪks', 'explaining': 'ɪkˈspleɪnɪŋ', "women's": 'ˈwɪmɪnz', "that's": 'ðæts', "what's": ['wɒts', 'wʌts'], 'happened': 'ˈhæpənd',
  'congratulations': ['kənˌgrætʃʊˈleɪʃənz', 'kənˌgrætʃəˈleɪʃənz'], 'interrupting': 'ˌɪntəˈrʌptɪŋ', 'materials': ['məˈtɪəriəlz', 'məˈtɪriəlz'], 'minutes': 'ˈmɪnɪts'}
def duoi(p, k):   # thêm đuôi -s, -'s, -ed theo đúng quy tắc phát âm
    c = p[-1]
    if k == 's': return p + ('ɪz' if c in 'szʃʒ' else 's' if c in 'ptkfθ' else 'z')
    return p + ('ɪd' if c in 'td' else 't' if c in 'pkfsʃθ' else 'd')
out, thieu = {}, []
for w in sorted(CAN):
    if w in TAY: out[w] = TAY[w]; continue
    if '-' in w and w not in GB:   # từ ghép có gạch nối: ghép phiên âm từng phần
        P = w.split('-'); g = [ipa(GB[x], 0) if x in GB else '' for x in P] if all(x in GB for x in P) else None; u = [ipa(US[x], 1) if x in US else '' for x in P] if all(x in US for x in P) else None
        if g and u: g, u = ' '.join(g), ' '.join(u); out[w] = g if g == u else [g, u]; continue
    if w not in GB or w not in US:
        m = re.match(r"(.+?)(?:('s|s'|s)|(d|ed))$", w); b = m and next((x for x in (m[1], m[1] + 'e') if x in GB and x in US), None)
        if b: k = 's' if m[2] else 'd'; g, u = duoi(ipa(GB[b], 0), k), duoi(ipa(US[b], 1), k); out[w] = g if g == u else [g, u]; continue
    if w not in GB or w not in US: thieu.append(w); continue
    g, u = ipa(GB[w], 0), ipa(US[w], 1); out[w] = g if g == u else [g, u]
if thieu: print('Chưa có trong từ điển (câu chứa từ này sẽ không hiện IPA):', ', '.join(thieu))
open('js/data/ipa-cau.js', 'w', encoding='utf8').write('/* Phiên âm IPA của các từ trong mục Luyện nói. Chuỗi: Anh – Anh và Anh – Mỹ giống nhau; mảng: [Anh – Anh, Anh – Mỹ].\n   SINH TỰ ĐỘNG bằng tools/tao-ipa-cau.py từ từ điển Misaki / Kokoro (Apache-2.0) — không sửa tay. [CẦN GIÁO VIÊN TIẾNG ANH DUYỆT] */\nwindow.IPA_CAU = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), 'từ')
