# Thu lời đọc tiếng Việt: python3 tools/mo-phong/thu_vi.py <thư mục|tat-ca> [khoá…]   (cần /tmp/voices như thu_am.py)
# Giọng: Supertonic 3, giọng nữ trầm (F3, sid 2), do người dùng chọn 28/12/2026. Từ mượn viết lại theo cách đọc trong tệp mẫu của giáo viên; phụ đề giữ nguyên chính tả.
import json, os, re, subprocess, sys, unicodedata
from difflib import SequenceMatcher as SM
sys.path.insert(0, '/tmp/voices')
from giong4 import vi, gen_vi, save
from asr_vi import asr_vi
G = os.path.dirname(os.path.abspath(__file__))
DOC = [(r'RNA polymerase', 'a rờ en a pô li mê ra'), (r'mRNA', 'em a rờ en a'), (r'tRNA', 'tê a rờ en a'), (r'RNA', 'a rờ en a'), (r'DNA', 'đê en a'), (r'CaCO₃', 'can xi các bô nát'), (r'CO₂|carbon dioxide', 'các bon đai ốc xai'), (r'khí CO\\b|carbon monoxide', 'khí xê ô'), (r'khí khí', 'khí'), (r'[–-]COOH|COOH', 'xê, ô, ô, hát'), (r'[–-]OH', 'ô hát'),
 (r'ethylic alcohol', 'ê thi lích eo cô hon'), (r'acetic acid', 'a xê tích a xít'), (r'ethylene', 'ê thi lin'), (r'acid', 'a xít'), (r'oxygen', 'ô xi gen'), (r'oxide', 'ốc xai'), (r'hydrocarbon', 'hi đrô các bon'), (r'methane', 'mê tan'), (r'calcium carbonate', 'can xi các bô nát'), (r'carbon', 'các bon'), (r'chromatid', 'crô ma tít'), (r'histone', 'hít tôn'), (r'cellulose', 'xen lu lốt'), (r'glucose', 'glu cốt'), (r'iodine', 'ai ô đin'), (r'enzyme', 'en zim'), (r'keratin', 'kê ra tin'), (r'polypeptide', 'pô li pép tít'), (r'protein', 'prô tê in'), (r'ribosome', 'ri bô xôm'), (r'nucleotide', 'nu clê ô tít'), (r'codon', 'cô đon'), (r'amino', 'a mi nô'), (r'gene', 'gen'), (r'diesel', 'đi ê zen'), (r'tua-bin', 'tua bin'), (r'đuy-ra', 'đuy ra')]
def noi(t):
    for a, b in DOC: t = re.sub(a, lambda m: b[0].upper() + b[1:] if m[0][0].isupper() and m.start() == 0 else b, t, flags=0 if a.isupper() or 'RNA' in a or 'CO' in a or 'OH' in a else re.I)
    return t
def go(s): s = unicodedata.normalize('NFD', s.lower().replace('đ', 'd')); return re.sub(r'[^a-z0-9]', '', s).replace('gi', 'd').replace('r', 'd').replace('tr', 'ch').replace('x', 's').replace('y', 'i')
def diem(a, b): return SM(None, go(a), go(b), autojunk=False).ratio()
bs = [d for d in sorted(os.listdir(G)) if d.startswith('bai-')] + ['chung'] if sys.argv[1] == 'tat-ca' else [sys.argv[1]]
T = vi(); CAT = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
for b in bs:
    D = f'{G}/{b}/'; f = D + 'am/bao_cao_vi.json'; rep = json.load(open(f)) if os.path.exists(f) else {}
    for k, s, g, cap in json.load(open(D + 'loi.json')):
        if g != 'vi' or (len(sys.argv) > 2 and k not in sys.argv[2:]): continue
        t = noi(s or cap)
        if len(sys.argv) == 2 and rep.get(k, {}).get('doc') == t: continue
        best = None
        for sp in (1.06, 1.0, 1.1, .96):
            w = f'/tmp/_{k}.wav'; save(gen_vi(T, t, 2, sp, 16), w); h = asr_vi(w); c = diem(t, h)
            if not best or c > best[0]: best = (c, h, sp); os.replace(w, '/tmp/_tot.wav')
            if c >= .93: break
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/_tot.wav', '-af', CAT + ',loudnorm=I=-18:TP=-2,adelay=40,apad=pad_dur=0.12', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', f'{D}am/{k}.mp3'], check=True)
        rep[k] = {'doc': t, 'nghe_lai': best[1], 'khop': round(best[0], 2)}; print(b, k, round(best[0], 2), '|', best[1], flush=True)
        json.dump(rep, open(f, 'w'), ensure_ascii=False, indent=1)
print('XONG', flush=True)
