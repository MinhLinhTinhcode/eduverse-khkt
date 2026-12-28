"""Phần dùng chung của thu_vi.py và thu_am.py: mở bộ giọng, đọc theo nhịp, nghe lại, đo nhịp.

Mô hình giọng và mô hình nghe KHÔNG nằm trong repo (rất nặng). Cách tải và đặt: GIONG_DOC.md.
Thư mục mặc định /tmp/voices, đổi bằng biến môi trường EDUVERSE_GIONG.
"""
import os
import re
import subprocess
import unicodedata
import wave

import numpy as np
import sherpa_onnx as s

GOC = os.environ.get('EDUVERSE_GIONG', '/tmp/voices') + '/'
KOKORO = GOC + 'kokoro-multi-lang-v1_0/'
SUPERTONIC = GOC + 'sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
WHISPER = GOC + 'sherpa-onnx-whisper-small/'
ZIPFORMER = GOC + 'sherpa-onnx-zipformer-vi-int8-2025-04-20/'

# ---------------------------------------------------------------- mở giọng


def mo_giong_viet():
    """Supertonic 3: 10 giọng, sid 0–4 là nữ F1–F5, sid 5–9 là nam M1–M5."""
    m = s.OfflineTtsSupertonicModelConfig(*[SUPERTONIC + f for f in (
        'duration_predictor.int8.onnx', 'text_encoder.int8.onnx', 'vector_estimator.int8.onnx',
        'vocoder.int8.onnx', 'tts.json', 'unicode_indexer.bin', 'voice.bin')])
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=m, num_threads=2), max_num_sentences=1))


def mo_giong_anh(tu_dien):
    """Kokoro-82M, dùng từ điển phát âm Anh – Anh truyền vào."""
    m = s.OfflineTtsKokoroModelConfig(model=KOKORO + 'model.onnx', voices=KOKORO + 'voices.bin', tokens=KOKORO + 'tokens.txt',
                                      data_dir=KOKORO + 'espeak-ng-data', lexicon=tu_dien, lang='en-gb')
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=m, num_threads=2), max_num_sentences=1))


def doc_viet(tts, chu, sid, toc_do=1.0, buoc=16):
    """Đọc một đoạn tiếng Việt, trả về (mảng âm thanh, tần số lấy mẫu)."""
    g = s.GenerationConfig()
    g.sid, g.speed, g.num_steps, g.extra = sid, toc_do, buoc, {'lang': 'vi'}
    a = tts.generate(chu, g)
    return np.array(a.samples, dtype=np.float32), a.sample_rate


def ghi_wav(x, sr, tep):
    with wave.open(tep, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


# ---------------------------------------------------------------- nhịp đọc
# Trong loi.json, cột "lời đọc" có thể mang dấu nhịp (phụ đề thì không):
#   [nhanh] [thuong] [cham] [ratcham]  đổi tốc độ từ chỗ đó trở đi
#   |  nghỉ ngắn    ||  nghỉ dài, đặt trước điều bất ngờ
NHIP = {'nhanh': 1.10, 'thuong': 1.0, 'cham': 0.90, 'ratcham': 0.78}   # nhân với tốc độ chung của giọng
NGHI = {'|': 0.16, '||': 0.4}                        # giây


def tach_nhip(chu):
    """'[nhanh]Câu một. || [cham]Câu hai.' -> [('Câu một.', 1.10, 0.45), ('Câu hai.', 0.90, 0)]"""
    ket, he_so = [], 1.0
    for manh in re.split(r'(\[(?:nhanh|thuong|cham|ratcham)\]|\|\|?)', chu):
        manh = manh.strip()
        if not manh:
            continue
        if manh[0] == '[':
            he_so = NHIP[manh[1:-1]]
        elif manh in NGHI:
            if ket:
                ket[-1] = (*ket[-1][:2], NGHI[manh])
        else:
            ket.append((manh, he_so, 0.12))
    if ket:
        ket[-1] = (*ket[-1][:2], 0)
    return ket


def bo_nhip(chu):
    """Lời sạch, không còn dấu nhịp."""
    return re.sub(r'\s+', ' ', re.sub(r'\[(?:nhanh|thuong|cham|ratcham)\]|\|', ' ', chu)).strip()


def cat_lang(x, sr, nguong=0.008):
    """Bỏ khoảng lặng ở hai đầu, chừa 30 ms để không cụt âm."""
    co = np.where(np.abs(x) > nguong)[0]
    if not len(co):
        return x[:0]
    le = int(0.03 * sr)
    y = x[max(0, co[0] - le):co[-1] + le].copy()
    n = min(int(0.012 * sr), len(y) // 2)      # vuốt 12 ms ở hai đầu để không có tiếng "tách"
    y[:n] *= np.linspace(0, 1, n)
    y[-n:] *= np.linspace(1, 0, n)
    return y


def doc_co_nhip(tts, chu, sid, toc_do, buoc=16):
    """Đọc từng mảnh theo nhịp riêng rồi ghép lại với khoảng nghỉ đã ghi."""
    ra, sr = [], 24000
    for manh, he_so, nghi in tach_nhip(chu):
        x, sr = doc_viet(tts, manh, sid, toc_do * he_so, buoc)
        ra += [cat_lang(x, sr), np.zeros(int(nghi * sr), np.float32)]
    return np.concatenate(ra), sr


def xuat_mp3(wav, mp3, kbps=40, am=False):
    """Cân độ to về -18 LUFS. am=True: thêm chút tiếng trầm cho ấm, không đổi cao độ hay tốc độ."""
    loc = ('highpass=f=60,bass=g=2.5:f=170:w=0.8,treble=g=-1:f=7500,acompressor=threshold=-20dB:ratio=2:attack=15:release=180,' if am else '')
    loc += 'loudnorm=I=-18:TP=-2,adelay=40,apad=pad_dur=0.12'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', loc, '-ac', '1', '-ar', '24000',
                    '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', mp3], check=True)


# ---------------------------------------------------------------- đo


def so_am_tiet(chu):
    """Tiếng Việt viết rời từng âm tiết nên số âm tiết bằng số chữ (đếm trên lời đã viết theo cách đọc)."""
    return len(re.findall(r'\w+', bo_nhip(chu)))


def do_nhip(x, sr, chu):
    """Âm tiết/giây: (tính cả chỗ nghỉ, chỉ tính lúc đang đọc)."""
    khung = int(0.02 * sr)
    to = np.array([np.sqrt(np.mean(x[i:i + khung] ** 2)) for i in range(0, len(x) - khung, khung)])
    lang, dem = 0, 0
    for co in list(to > 0.012) + [True]:       # cộng những quãng lặng dài từ 0,15 giây
        if co:
            lang += dem if dem * 0.02 >= 0.15 else 0
            dem = 0
        else:
            dem += 1
    dai, n = len(x) / sr, so_am_tiet(chu)
    return n / dai, n / (dai - lang * 0.02)


# ---------------------------------------------------------------- nghe lại bằng máy
_NGHE = {}


def _doc_wav(tep):
    w = wave.open(tep)
    return w.getframerate(), np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def nghe_viet(tep):
    if 'vi' not in _NGHE:
        _NGHE['vi'] = s.OfflineRecognizer.from_transducer(
            encoder=ZIPFORMER + 'encoder-epoch-12-avg-8.int8.onnx', decoder=ZIPFORMER + 'decoder-epoch-12-avg-8.onnx',
            joiner=ZIPFORMER + 'joiner-epoch-12-avg-8.int8.onnx', tokens=ZIPFORMER + 'tokens.txt',
            num_threads=2, decoding_method='modified_beam_search')
    d = _NGHE['vi'].create_stream()
    d.accept_waveform(*_doc_wav(tep))
    _NGHE['vi'].decode_stream(d)
    return d.result.text.strip().lower()


def nghe_anh(tep):
    if 'en' not in _NGHE:
        _NGHE['en'] = s.OfflineRecognizer.from_whisper(encoder=WHISPER + 'small-encoder.int8.onnx', decoder=WHISPER + 'small-decoder.int8.onnx',
                                                       tokens=WHISPER + 'small-tokens.txt', language='en', task='transcribe', num_threads=2)
    d = _NGHE['en'].create_stream()
    d.set_option('max_tokens_per_second', '40')
    d.accept_waveform(*_doc_wav(tep))
    _NGHE['en'].decode_stream(d)
    return d.result.text.strip()


def rut_gon(chu):
    """Đưa hai câu về cùng dạng để so: bỏ dấu, bỏ dấu câu, gộp các phụ âm giọng Bắc đọc giống nhau (tr/ch, s/x, d/gi/r)."""
    t = unicodedata.normalize('NFD', chu.lower().replace('đ', 'd'))
    t = re.sub(r'[^a-z0-9]', '', t)
    for a, b in (('tr', 'ch'), ('gi', 'd'), ('r', 'd'), ('x', 's'), ('y', 'i')):
        t = t.replace(a, b)
    return t
