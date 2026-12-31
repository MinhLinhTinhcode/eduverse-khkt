# Thu lời đọc tiếng Anh. Tiếng Việt thu bằng thu_vi.py. Cách cài bộ giọng: GIONG_DOC.md.
# Giọng: Kokoro-82M v1.0, giọng bf_emma (Anh–Anh, sid 21).
# Từ điển phát âm TU ghi đúng phiên âm trên màn hình (kí hiệu Kokoro: I = aɪ, ʤ = dʒ, O = oʊ, Q = əʊ, W = aʊ). Nghe lại bằng Whisper small.
import json, re, sys, os, subprocess
from difflib import SequenceMatcher
from giong import GOC, KOKORO as K, ghi_wav, mo_giong_anh, nghe_anh
TU = {'dna': 'dˌiːɛnˈA', 'rna': 'ˌɑːɹɛnˈA', 'copied': 'kˈɒpɪd', 'gene': 'ʤˈiːn', 'ethylene': 'ˈɛθɪliːn', 'ethylic': 'ɛθˈɪlɪk', 'alcohol': 'ˈalkəhɒl', 'acetic': 'əsˈiːtɪk', 'acid': 'ˈasɪd', 'carbon': 'kˈɑːbən', 'hydrogen': 'hˈIdɹəʤən', 'oxygen': 'ˈɒksɪʤən',
 'hydroxyl': 'hIdɹˈɒksɪl', 'carboxyl': 'kɑːbˈɒksɪl', 'litmus': 'lˈɪtməs', 'water': 'wˈɔːtə', 'makes': 'mˈAks', 'histone': 'hˈɪstQn', 'chromatin': 'kɹˈQmətɪn', 'chromatid': 'kɹˈQmətɪd', 'chromatids': 'kɹˈQmətɪdz', 'chromosome': 'kɹˈQməsQm', 'centromere': 'sˈɛntɹəmɪə', 'fibre': 'fˈIbə', 'helix': 'hˈiːlɪks', 'coils': 'kˈYlz', 'coiled': 'kˈYld', 'strands': 'stɹˈandz', 'proteins': 'pɹˈQtiːnz', 'wraps': 'ɹˈaps', 'turns': 'tˈɜːnz', 'packs': 'pˈaks', 'pieces': 'pˈiːsɪz', 'happens': 'hˈapənz', 'molecules': 'mˈɒlɪkjuːlz', 'substances': 'sˈʌbstənsɪz', 'bananas': 'bənˈɑːnəz',
 'flattens': 'flˈatənz', 'ones': 'wˈʌnz', 'evaporates': 'ɪvˈapəɹAts', "truck's": 'tɹˈʌks', 'dissolves': 'dɪzˈɒlvz', 'plants': 'plˈɑːnts', 'copies': 'kˈɒpɪz', 'chromosomes': 'kɹˈQməsQmz', 'gets': 'ɡˈɛts', 'passes': 'pˈɑːsɪz'}
words = {l.split(' ', 1)[0] for l in open(K + 'lexicon-gb-en.txt', encoding='utf8')}
with open(GOC + 'lex4.txt', 'w', encoding='utf8') as f:
    for l in open(K + 'lexicon-gb-en.txt', encoding='utf8'):
        if l.split(' ', 1)[0] not in TU: f.write(l)
    for w, p in TU.items(): f.write(w + ' ' + ' '.join(p) + '\n')
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), sys.argv[1]))   # chung, bai-14, bai-42 …
L = [r for r in json.load(open('loi.json')) if r[1] not in ('mau', 'cu') and r[2] == 'en']; only = set(sys.argv[2:])   # 'mau': tiếng có sẵn trong tệp mẫu của giáo viên, giữ nguyên
thieu = {w for k, s, g, c in L if g == 'en' for w in re.findall(r"[a-z0-9']+", (s or c).lower()) if w not in words and w not in TU}
if thieu: sys.exit('Chưa có phiên âm (máy sẽ bỏ qua hẳn từ này), thêm vào TU rồi chạy lại: ' + ', '.join(sorted(thieu)))
def norm(s): return ' '.join(re.sub(r'[^\w\s]', ' ', s.lower()).split())
rep = json.load(open('am/bao_cao.json')) if os.path.exists('am/bao_cao.json') else {}
tE = mo_giong_anh(GOC + 'lex4.txt')
TOC = [.72, .68, .76, .64, .8]   # khoảng 110–140 từ/phút cho học sinh A2 (trước 30/12/2026 là 0,8–1,0: có câu tới 200 từ/phút)
for k, s, g, cap in L:
    if only and k not in only: continue
    text = s or cap; best = None
    for i, sp in enumerate(TOC):
        w = f'am/{k}.{i}.wav'; a = tE.generate(text.lower(), sid=21, speed=sp); ghi_wav(a.samples, a.sample_rate, w)
        h = [nghe_anh(w)]; sc = SequenceMatcher(None, norm(cap), norm(h[0])).ratio()
        lap = [x for x, y in zip(norm(h[0]).split(), norm(h[0]).split()[1:]) if x == y]   # máy nghe thấy chữ đọc lặp
        if lap and not re.search(r'\b(\w+) \1\b', norm(cap)): sc -= 0.1
        if not best or sc > best[0]: best = (sc, i, h, sp)
        if sc >= .995: break
    sc, i, h, sp = best; CAT = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'am/{k}.{i}.wav', '-af', CAT + ',loudnorm=I=-18:TP=-2,adelay=40,apad=pad_dur=0.12', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', f'am/{k}.mp3'], check=True)
    for f in os.listdir('am'):
        if re.match(re.escape(k) + r'\.\d+\.wav$', f): os.remove('am/' + f)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'am/{k}.mp3'], capture_output=True, text=True).stdout)
    rep[k] = {'lang': g, 'text': text, 'nghe_lai': h, 'khop': round(sc, 2), 'toc': sp, 'giay': round(d, 2)}
    print(f'{k:12s} {sc:.2f} {d:.1f}s | {" || ".join(h)}', flush=True)
json.dump(rep, open('am/bao_cao.json', 'w'), ensure_ascii=False, indent=1)
print('tổng', round(sum(r['giay'] for r in rep.values())), 'giây')
