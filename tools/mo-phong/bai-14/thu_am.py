# (Chạy trên máy dựng: cần giọng Piper ở /tmp/voices.) Thu lời đọc tiếng Anh–Anh cho Bài 14; câu tiếng Việt KHÔNG thu bằng máy.
# Thu lời đọc tiếng Anh–Anh bằng Piper en_GB-cori-medium (dữ liệu LibriVox, miền công cộng),
# sửa phiên âm từng từ cho khớp phiên âm trên màn hình, nghe lại bằng Whisper small (sherpa-onnx).
import json, wave, re, sys, os, subprocess
from difflib import SequenceMatcher
import numpy as np
sys.path.insert(0, '/tmp/voices')
from piper_tts import PiperVoice, SynthesisConfig
from asr import asr as asr_whisper
V = PiperVoice.load('/tmp/voices/vits-piper-en_GB-cori-medium/en_GB-cori-medium.onnx')
# espeak đọc centromere thành /ˈsɛntrəʊmə/; sửa thành /ˈsen.trə.mɪə/ như trên màn hình
FIX = [('ʃˈaft', 'ʃˈɑːft')]
def phon(text):
    out = []
    for sent in V.phonemize(text):
        s = ''.join(sent)
        for a, b in FIX: s = s.replace(a, b)
        out.append(list(s))
    return out
def synth(text, path, ls, ns, nw):
    cfg = SynthesisConfig(length_scale=ls, noise_scale=ns, noise_w_scale=nw)
    chunks = []
    for ph in phon(text):
        ids = V.phonemes_to_ids(ph)
        a = V.phoneme_ids_to_audio(ids, cfg)
        chunks.append(np.asarray(a, dtype=np.float32)); chunks.append(np.zeros(int(22050 * 0.25), np.float32))
    a = np.concatenate(chunks)
    pcm = (np.clip(a, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050); w.writeframes(pcm.tobytes())
def norm(s): return re.sub(r"[^\w\s']", ' ', s.lower().replace('-', ' ').replace('1.7', 'one point seven')).split()
def score(a, b): return SequenceMatcher(None, norm(a), norm(b)).ratio()
TRY = [(1.35, 0.4, 0.5), (1.4, 0.3, 0.4), (1.2, 0.2, 0.3), (1.3, 0.6, 0.7), (1.5, 0.4, 0.5), (1.1, 0.25, 0.3), (1.1, 0.5, 0.6), (1.0, 0.4, 0.5), (1.2, 0.4, 0.5), (1.05, 0.3, 0.4), (1.3, 0.5, 0.6), (1.15, 0.667, 0.8), (0.95, 0.5, 0.5), (1.25, 0.35, 0.45)]
L = json.load(open('loi.json')); only = set(sys.argv[1:])
rep = json.load(open('am/bao_cao.json')) if os.path.exists('am/bao_cao.json') else {}
for row in L:
    k, text = row[0], row[-1]
    if len(row) == 3 and row[1] != 'en': continue
    if only and k not in only: continue
    best = None
    for i, (ls, ns, nw) in enumerate(TRY):
        p = f'am/{k}.{i}.wav'; synth(text, p, ls, ns, nw)
        heard = asr_whisper(p, 'en'); s = score(text, heard)
        if not best or s > best[0]: best = (s, i, heard, ls)
        if s >= 0.99: break
    s, i, heard, ls = best
    os.replace(f'am/{k}.{i}.wav', f'am/{k}.wav')
    for f in os.listdir('am'):
        if re.match(re.escape(k) + r'\.\d+\.wav$', f): os.remove('am/' + f)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'am/{k}.wav', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', '-ac', '1', '-ar', '22050', '-c:a', 'libmp3lame', '-b:a', '32k', f'am/{k}.mp3'], check=True)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'am/{k}.mp3'], capture_output=True, text=True).stdout)
    rep[k] = {'lang': 'en-GB', 'text': text, 'heard': heard, 'khop': round(s, 2), 'lan': i, 'toc': ls, 'giay': round(dur, 2)}
    print(f'{k:14s} {s:.2f} try{i} {dur:.1f}s | {heard}', flush=True)
json.dump(rep, open('am/bao_cao.json', 'w'), ensure_ascii=False, indent=1)
