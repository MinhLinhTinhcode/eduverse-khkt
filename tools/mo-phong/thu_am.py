# (Chạy trên máy dựng: cần sherpa-onnx và hai bộ giọng ở /tmp/voices, xem /tmp/voices/giong4.py.)
# Tiếng Việt: Supertonic 3, giọng nữ đầu tiên (F1, sid 0). Tiếng Anh: Kokoro-82M v1.0, giọng bf_emma (Anh–Anh, sid 21).
# Từ điển phát âm TU ghi đúng phiên âm trên màn hình (kí hiệu Kokoro: I = aɪ, ʤ = dʒ, O = oʊ, Q = əʊ, W = aʊ). Nghe lại bằng Whisper small và zipformer tiếng Việt.
import json, re, sys, os, subprocess
from difflib import SequenceMatcher
sys.path.insert(0, '/tmp/voices')
from giong4 import en, vi, gen_vi, save, K
from asr import asr; from asr_vi import asr_vi
TU = {'dna': 'dˌiːɛnˈA', 'rna': 'ˌɑːɹɛnˈA', 'copied': 'kˈɒpɪd', 'gene': 'ʤˈiːn', 'ethylene': 'ˈɛθɪliːn', 'ethylic': 'ɛθˈɪlɪk', 'alcohol': 'ˈalkəhɒl', 'acetic': 'əsˈiːtɪk', 'acid': 'ˈasɪd', 'carbon': 'kˈɑːbən', 'hydrogen': 'hˈIdɹəʤən', 'oxygen': 'ˈɒksɪʤən',
 'hydroxyl': 'hIdɹˈɒksɪl', 'carboxyl': 'kɑːbˈɒksɪl', 'litmus': 'lˈɪtməs', 'water': 'wˈɔːtə', 'makes': 'mˈAks', 'histone': 'hˈɪstQn', 'chromatin': 'kɹˈQmətɪn', 'chromatid': 'kɹˈQmətɪd', 'chromatids': 'kɹˈQmətɪdz', 'chromosome': 'kɹˈQməsQm', 'centromere': 'sˈɛntɹəmɪə', 'fibre': 'fˈIbə', 'helix': 'hˈiːlɪks', 'coils': 'kˈYlz', 'coiled': 'kˈYld', 'strands': 'stɹˈandz', 'proteins': 'pɹˈQtiːnz', 'wraps': 'ɹˈaps', 'turns': 'tˈɜːnz', 'packs': 'pˈaks', 'pieces': 'pˈiːsɪz', 'happens': 'hˈapənz', 'molecules': 'mˈɒlɪkjuːlz', 'substances': 'sˈʌbstənsɪz', 'bananas': 'bənˈɑːnəz'}
words = {l.split(' ', 1)[0] for l in open(K + 'lexicon-gb-en.txt', encoding='utf8')}
with open('/tmp/voices/lex4.txt', 'w', encoding='utf8') as f:
    for l in open(K + 'lexicon-gb-en.txt', encoding='utf8'):
        if l.split(' ', 1)[0] not in TU: f.write(l)
    for w, p in TU.items(): f.write(w + ' ' + ' '.join(p) + '\n')
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), sys.argv[1]))   # chung, bai-14, bai-42 …
L = [r for r in json.load(open('loi.json')) if r[1] not in ('mau', 'cu')]; only = set(sys.argv[2:])   # 'mau': tiếng có sẵn trong tệp mẫu của giáo viên, giữ nguyên
thieu = {w for k, s, g, c in L if g == 'en' for w in re.findall(r"[a-z']+", (s or c).lower()) if w not in words and w not in TU}
print('từ chưa có trong từ điển phát âm:', thieu or 'không')
THAY = [('giấm', 'dấm'), ('giấy', 'dấy'), ('ethylic alcohol', 'etic alo'), ('acetic acid', 'axtic axit'), ('ethylene', 'eti'), ('oxygen', 'oxy'), ('acid', 'axit'), ('cacbon', 'carbon'), ('nhá', 'nhé'), ('bao lọ', 'ba lọ'), ('tỏa', 'toả'), ('hóa', 'hoá')]
def vin(s):
    s = norm(s)
    s = re.sub(r'\b(gi(?=[aàáảãạăắằẳẵặâấầẩẫậeèéẻẽẹêếềểễệoòóỏõọôốồổỗộơớờởỡợuùúủũụưứừửữự])|r)', 'd', s); s = re.sub(r'\btr', 'ch', s); s = re.sub(r'\bs', 'x', s); s = re.sub(r'\bquấ', 'cuố', s)   # âm đọc giống nhau thì coi là đúng
    for a, b in THAY: s = s.replace(a, b)
    return ' '.join('eti' if w.startswith(('eti', 'ety', 'ethy')) and w != 'etic' else w for w in s.split())
def norm(s): return ' '.join(re.sub(r'[^\w\s]', ' ', s.lower()).split())
rep = json.load(open('am/bao_cao.json')) if os.path.exists('am/bao_cao.json') else {}
tE, tV = en('/tmp/voices/lex4.txt'), vi()
for k, s, g, cap in L:
    if only and k not in only: continue
    text = s or cap; best = None
    if g == 'vi': text = re.sub(r'([mt]?)RNA', lambda m: {'m': 'em ', 't': 'tê ', '': ''}[m[1]] + 'a rờ en a', text); text = text.replace('ethylene', 'ethilin').replace('Ethylene', 'Ethilin')   # để giọng máy đọc sát /ˈeθ.ɪ.liːn/; phụ đề vẫn viết đúng
    for i, sp in enumerate([.9, .85, 1.0, .8, .95] if g == 'en' else [.95, .9, 1.0, .92]):
        w = f'am/{k}.{i}.wav'; save(tE.generate(text.lower() if g == 'en' else text, sid=21, speed=sp) if g == 'en' else gen_vi(tV, text, 0, sp), w)
        h = [asr_vi(w)] * 2 if g == 'vi' else [asr(w, g)]   # tiếng Việt chỉ cần zipformer (nhanh hơn Whisper nhiều lần)
        sc = SequenceMatcher(None, norm(cap), norm(h[0])).ratio() if 'COOH' in cap else SequenceMatcher(None, vin(s or cap).split(), vin(h[1]).split()).ratio() if g == 'vi' else SequenceMatcher(None, norm(cap), norm(h[0])).ratio()
        lap = [x for x, y in zip(norm(h[0]).split(), norm(h[0]).split()[1:]) if x == y]   # máy nghe thấy chữ đọc lặp
        if lap and not re.search(r'\b(\w+) \1\b', norm(cap)): sc -= 0.1
        if not best or sc > best[0]: best = (sc, i, h, sp)
        if sc >= (.93 if g == 'vi' else .995): break
    sc, i, h, sp = best; CAT = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'am/{k}.{i}.wav', '-af', CAT + ',loudnorm=I=-18:TP=-2,adelay=40,apad=pad_dur=0.12', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', f'am/{k}.mp3'], check=True)
    for f in os.listdir('am'):
        if re.match(re.escape(k) + r'\.\d+\.wav$', f): os.remove('am/' + f)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'am/{k}.mp3'], capture_output=True, text=True).stdout)
    rep[k] = {'lang': g, 'text': text, 'nghe_lai': h, 'khop': round(sc, 2), 'toc': sp, 'giay': round(d, 2)}
    print(f'{k:12s} {sc:.2f} {d:.1f}s | {" || ".join(h)}', flush=True)
json.dump(rep, open('am/bao_cao.json', 'w'), ensure_ascii=False, indent=1)
print('tổng', round(sum(r['giay'] for r in rep.values())), 'giây')
