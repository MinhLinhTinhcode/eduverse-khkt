# Cài bộ giọng để thu lời đọc

Các mô hình nặng khoảng 1 GB nên **không** nằm trong repo. Chỉ cần khi thu lại lời; chạy trang và `npm test` thì không cần.

```bash
pip install sherpa-onnx numpy        # đã chạy với sherpa-onnx 2.0.4; cần thêm ffmpeg
mkdir -p /tmp/voices && cd /tmp/voices
B=https://github.com/k2-fsa/sherpa-onnx/releases/download
for f in tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11 tts-models/kokoro-multi-lang-v1_0 \
         asr-models/sherpa-onnx-whisper-small asr-models/sherpa-onnx-zipformer-vi-int8-2025-04-20; do
  curl -LO $B/$f.tar.bz2 && tar xf $(basename $f).tar.bz2
done
```

Để ở thư mục khác thì đặt biến môi trường `EDUVERSE_GIONG`. Nên giữ một bản sao của Supertonic 3, vì hãng làm ra nó đã ngừng phát triển.

| Tệp | Việc |
|---|---|
| `giong.py` | mở giọng, đọc theo nhịp, nghe lại, đo âm tiết/giây |
| `cach_doc.py` | bảng cách đọc từ mượn và kí hiệu |
| `giong_viet.json` | giọng tiếng Việt và tốc độ đang chọn |
| `thu_vi.py`, `thu_am.py` | thu tiếng Việt, tiếng Anh |
| `mau_giong.py` | làm bốn mẫu nghe thử |
| `loi_moi.json` | lời dẫn mới có dấu nhịp (bản sao để đối chiếu; bản dùng thật ở `bai-*/loi.json`) |

**Dấu nhịp** trong lời đọc: `[nhanh]` `[thuong]` `[cham]` `[ratcham]` đổi tốc độ; `|` nghỉ ngắn; `||` nghỉ trước điều bất ngờ. Phụ đề không có các dấu này.
