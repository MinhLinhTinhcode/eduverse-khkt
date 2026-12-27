# Lưu ý: script này chạy trên máy dựng (đường dẫn /tmp/voices, /tmp/gen là chỗ để giọng Piper và mô hình nhận dạng). Trang không cần chạy lại nó; MP3 đã nằm ở am/.
# Thu thuyết minh bằng Piper (vais1000 CC BY 4.0 cho tiếng Việt, LJSpeech public domain cho tiếng Anh),
# kiểm tra từng câu bằng nhận dạng giọng nói Whisper small (sherpa-onnx), câu chưa rõ thì thu lại với thông số khác.
import json, wave, re, unicodedata, subprocess, sys, os
from difflib import SequenceMatcher
sys.path.insert(0, '/tmp/voices')
from piper_tts import PiperVoice, SynthesisConfig
from asr import asr as asr_whisper
from asr_vi import asr_vi
def asr(p, lang): return asr_vi(p) if lang == 'vi' else asr_whisper(p, lang)

V = {'vi': PiperVoice.load('/tmp/voices/vits-piper-vi_VN-vais1000-medium/vi_VN-vais1000-medium.onnx'),
     'en': PiperVoice.load('/tmp/voices/vits-piper-en_US-ljspeech-medium/en_US-ljspeech-medium.onnx')}
NUM = {'không độ': '0 độ', 'chín mươi độ': '90 độ', 'một trăm tám mươi độ': '180 độ', 'hai trăm bảy mươi độ': '270 độ'}
def norm(s, tones=True):
    s = s.lower().replace('-', ' ')
    for k, v in NUM.items(): s = s.replace(k, v)
    s = re.sub(r"[^\w\s']", ' ', s)
    if not tones:
        s = ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').replace('đ', 'd')
    return s.split()
def score(a, b, tones=True):
    return SequenceMatcher(None, norm(a, tones), norm(b, tones)).ratio()
TRY = {'vi': [(1.25, 0.5, 0.6), (1.2, 0.333, 0.4), (1.3, 0.4, 0.5), (1.15, 0.6, 0.7), (1.35, 0.3, 0.4), (1.25, 0.2, 0.3), (1.4, 0.5, 0.6), (1.1, 0.4, 0.4), (1.3, 0.7, 0.8), (1.2, 0.5, 0.2), (1.22, 0.45, 0.55), (1.28, 0.55, 0.65), (1.18, 0.25, 0.35), (1.33, 0.6, 0.3), (1.26, 0.35, 0.7), (1.24, 0.65, 0.45)],
       'en': [(1.1, 0.5, 0.6), (1.0, 0.4, 0.5), (1.2, 0.4, 0.5), (1.05, 0.3, 0.4), (1.3, 0.5, 0.6), (1.15, 0.667, 0.8), (1.4, 0.4, 0.5), (0.95, 0.5, 0.5)]}
os.makedirs('/tmp/gen/am', exist_ok=True)
L = json.load(open('/tmp/gen/loi.json'))
only = set(sys.argv[1:])
rep = json.load(open('/tmp/gen/am/bao_cao.json')) if os.path.exists('/tmp/gen/am/bao_cao.json') else {}
for k, lang, text in L:
    if only and k not in only: continue
    best = None
    for i, (ls, ns, nw) in enumerate(TRY[lang]):
        p = f'/tmp/gen/am/{k}.{i}.wav'
        with wave.open(p, 'wb') as w:
            V[lang].synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=ls, noise_scale=ns, noise_w_scale=nw, sentence_silence=0.25))
        heard = asr(p, lang)
        s1, s0 = score(text, heard, True), score(text, heard, False)
        cand = (s1 + s0 / 2, s1, s0, i, heard, ls)
        if not best or cand > best: best = cand
        if s1 >= 0.95: break
    tot, s1, s0, i, heard, ls = best
    os.replace(f'/tmp/gen/am/{k}.{i}.wav', f'/tmp/gen/am/{k}.wav')
    for f in os.listdir('/tmp/gen/am'):
        if re.match(re.escape(k) + r'\.\d+\.wav$', f): os.remove('/tmp/gen/am/' + f)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'/tmp/gen/am/{k}.wav', '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=120,apad=pad_dur=0.25',
                    '-ac', '1', '-ar', '22050', '-c:a', 'libmp3lame', '-b:a', '24k', f'/tmp/gen/am/{k}.mp3'], check=True)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'/tmp/gen/am/{k}.mp3'], capture_output=True, text=True).stdout)
    rep[k] = {'lang': lang, 'text': text, 'heard': heard, 'khop': round(s1, 2), 'khopKhongDau': round(s0, 2), 'lan': i + 1, 'toc': ls, 'giay': round(dur, 2)}
    print(f'{k:14} {s1:.2f} {s0:.2f} try{i+1} {dur:4.1f}s | {heard}', flush=True)
json.dump(rep, open('/tmp/gen/am/bao_cao.json', 'w'), ensure_ascii=False, indent=1)
